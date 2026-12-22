import { randomBytes } from "node:crypto";
import argon2 from "argon2";
import { z } from "zod";
import { createAuthToken, hashAuthToken, issueAuthToken, publicActionUrl, sendBusinessOSEmail } from "./email.js";

const emailSchema = z.string().trim().email().max(254);
const customerRegisterSchema = z.object({
  name:z.string().trim().min(2).max(100),
  email:emailSchema,
  password:z.string().min(12).max(128)
}).strict();
const resetSchema = z.object({token:z.string().min(32).max(200),password:z.string().min(12).max(128)}).strict();
const staffInviteSchema = z.object({
  email:emailSchema,
  permissions:z.array(z.enum(["tasks.read","tasks.update_status"])).max(2).default(["tasks.read"])
}).strict();
const staffAcceptSchema = z.object({
  token:z.string().min(32).max(200),
  name:z.string().trim().min(2).max(100),
  password:z.string().min(12).max(128)
}).strict();
const statusSchema = z.object({status:z.enum(["open","in_progress","blocked","done","cancelled"])}).strict();

function portalOnly(portal) {
  return (req,res,next) => req.session.portal === portal ? next() : res.status(403).json({error:"portal_access_required"});
}
function tokenError(error,next,res) {
  if (error?.code === "EMAIL_DELIVERY_NOT_CONFIGURED") return res.status(503).json({error:"email_delivery_not_configured"});
  if (error?.code === "EMAIL_DELIVERY_FAILED") return res.status(502).json({error:"email_delivery_failed"});
  next(error);
}

export function registerIdentityRoutes(app,{pool,requireAuth,requireMembership,limitAuth}) {
  app.post("/api/v1/auth/customer-register",limitAuth,async(req,res,next)=>{
    const parsed=customerRegisterSchema.safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"invalid_input"});
    if(process.env.NODE_ENV==="production"&&(!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM))return res.status(503).json({error:"email_delivery_not_configured"});
    const {name,email,password}=parsed.data;
    const normalized=email.toLowerCase();
    const passwordHash=await argon2.hash(password,{type:argon2.argon2id});
    const client=await pool.connect();
    let userId;
    let createdUser=false;
    try {
      await client.query("BEGIN");
      const inserted=await client.query(
        "INSERT INTO users(full_name,email_normalized,password_hash) VALUES($1,$2,$3) ON CONFLICT(email_normalized) DO NOTHING RETURNING id",
        [name,normalized,passwordHash]
      );
      if(!inserted.rowCount){
        const existing=await client.query("SELECT id,email_verified_at FROM users WHERE email_normalized=$1 FOR UPDATE",[normalized]);
        if(existing.rowCount&&!existing.rows[0].email_verified_at){
          userId=existing.rows[0].id;
          const retryToken=createAuthToken();
          await client.query("UPDATE auth_action_tokens SET consumed_at=now() WHERE user_id=$1 AND purpose='verify_email' AND consumed_at IS NULL",[userId]);
          await client.query(
            "INSERT INTO auth_action_tokens(user_id,purpose,token_hash,expires_at) VALUES($1,'verify_email',$2,now()+interval '30 minutes')",
            [userId,hashAuthToken(retryToken)]
          );
          const retryUrl=publicActionUrl("verify-email.html",retryToken);
          const delivery=await sendBusinessOSEmail({
            to:normalized,subject:"Verify your BusinessOS email",
            text:"Confirm your email address to finish setting up your BusinessOS customer account.",
            actionUrl:retryUrl,actionLabel:"Verify email"
          });
          await client.query("COMMIT");
          return res.status(202).json({
            message:"If this address can be registered, a verification email will be sent.",
            ...(delivery.previewUrl?{developmentActionUrl:delivery.previewUrl}:{})
          });
        }
        await client.query("ROLLBACK");
        return res.status(202).json({message:"If this address can be registered, a verification email will be sent."});
      }
      userId=inserted.rows[0].id;
      createdUser=true;
      const token=createAuthToken();
      await client.query(
        "INSERT INTO auth_action_tokens(user_id,purpose,token_hash,expires_at) VALUES($1,'verify_email',$2,now()+interval '30 minutes')",
        [userId,hashAuthToken(token)]
      );
      const actionUrl=publicActionUrl("verify-email.html",token);
      const delivery=await sendBusinessOSEmail({
        to:normalized,subject:"Verify your BusinessOS email",
        text:"Confirm your email address to finish setting up your BusinessOS customer account.",
        actionUrl,actionLabel:"Verify email"
      });
      await client.query("COMMIT");
      res.status(202).json({
        message:"If this address can be registered, a verification email will be sent.",
        ...(delivery.previewUrl?{developmentActionUrl:delivery.previewUrl}:{})
      });
    } catch(error) {
      await client.query("ROLLBACK");
      if(createdUser&&userId)await pool.query("DELETE FROM users WHERE id=$1 AND email_verified_at IS NULL",[userId]).catch(()=>{});
      if(error?.code==="EMAIL_DELIVERY_FAILED")return res.status(202).json({message:"If this address can be registered, a verification email will be sent."});
      tokenError(error,next,res);
    } finally {client.release();}
  });

  app.post("/api/v1/auth/verify-email",limitAuth,async(req,res,next)=>{
    const parsed=z.object({token:z.string().min(32).max(200)}).strict().safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"invalid_input"});
    const client=await pool.connect();
    try {
      await client.query("BEGIN");
      const token=await client.query(
        "SELECT user_id FROM auth_action_tokens WHERE token_hash=$1 AND purpose='verify_email' AND consumed_at IS NULL AND expires_at>now() FOR UPDATE",
        [hashAuthToken(parsed.data.token)]
      );
      if(!token.rowCount){await client.query("ROLLBACK");return res.status(400).json({error:"verification_link_invalid_or_expired"});}
      await client.query("UPDATE users SET email_verified_at=COALESCE(email_verified_at,now()),updated_at=now() WHERE id=$1",[token.rows[0].user_id]);
      await client.query("UPDATE auth_action_tokens SET consumed_at=now() WHERE token_hash=$1",[hashAuthToken(parsed.data.token)]);
      await client.query("COMMIT");
      res.json({success:true});
    } catch(error){await client.query("ROLLBACK");next(error);} finally{client.release();}
  });

  app.post("/api/v1/auth/forgot-password",limitAuth,async(req,res,next)=>{
    const parsed=z.object({email:emailSchema}).strict().safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"invalid_input"});
    if(process.env.NODE_ENV==="production"&&(!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM))return res.status(503).json({error:"email_delivery_not_configured"});
    try {
      const found=await pool.query("SELECT id FROM users WHERE email_normalized=$1 AND is_active=true",[parsed.data.email.toLowerCase()]);
      if(found.rowCount) {
        const token=await issueAuthToken(pool,{userId:found.rows[0].id,purpose:"password_reset",minutes:30});
        const actionUrl=publicActionUrl("reset-password.html",token);
        let delivery;
        try {
          delivery=await sendBusinessOSEmail({
            to:parsed.data.email.toLowerCase(),subject:"Reset your BusinessOS password",
            text:"A password reset was requested for your BusinessOS account. This link expires in 30 minutes.",
            actionUrl,actionLabel:"Reset password"
          });
        } catch(error) {
          if(error?.code==="EMAIL_DELIVERY_FAILED")return res.status(202).json({message:"If an active account exists for this address, password reset instructions will be sent."});
          throw error;
        }
        return res.status(202).json({
          message:"If an active account exists for this address, password reset instructions will be sent.",
          ...(delivery.previewUrl?{developmentActionUrl:delivery.previewUrl}:{})
        });
      }
      res.status(202).json({message:"If an active account exists for this address, password reset instructions will be sent."});
    } catch(error){tokenError(error,next,res);}
  });

  app.post("/api/v1/auth/reset-password",limitAuth,async(req,res,next)=>{
    const parsed=resetSchema.safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"invalid_input"});
    try {
      const passwordHash=await argon2.hash(parsed.data.password,{type:argon2.argon2id});
      const client=await pool.connect();
      try {
        await client.query("BEGIN");
        const token=await client.query(
          "SELECT user_id FROM auth_action_tokens WHERE token_hash=$1 AND purpose='password_reset' AND consumed_at IS NULL AND expires_at>now() FOR UPDATE",
          [hashAuthToken(parsed.data.token)]
        );
        if(!token.rowCount){await client.query("ROLLBACK");return res.status(400).json({error:"reset_link_invalid_or_expired"});}
        const userId=token.rows[0].user_id;
        await client.query("UPDATE users SET password_hash=$2,updated_at=now() WHERE id=$1",[userId,passwordHash]);
        await client.query("UPDATE auth_action_tokens SET consumed_at=now() WHERE user_id=$1 AND purpose='password_reset' AND consumed_at IS NULL",[userId]);
        await client.query("DELETE FROM user_sessions WHERE sess->>'userId'=$1",[userId]);
        await client.query("COMMIT");
        res.json({success:true,message:"Password updated. Sign in with your new password."});
      } catch(error){await client.query("ROLLBACK");throw error;} finally{client.release();}
    } catch(error){next(error);}
  });

  app.post("/api/v1/organizations/:organizationId/staff-invitations",requireAuth,requireMembership,async(req,res,next)=>{
    const parsed=staffInviteSchema.safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"invalid_input"});
    const email=parsed.data.email.toLowerCase();
    const permissions=[...new Set(["tasks.read",...parsed.data.permissions])];
    const token=createAuthToken(),tokenHash=hashAuthToken(token);
    try {
      const existing=await pool.query("SELECT id FROM users WHERE email_normalized=$1",[email]);
      if(existing.rowCount)return res.status(409).json({error:"staff_email_already_has_account"});
      await pool.query(
        "UPDATE staff_invitations SET accepted_at=now() WHERE organization_id=$1 AND email_normalized=$2 AND accepted_at IS NULL",
        [req.organizationId,email]
      );
      const invite=await pool.query(
        "INSERT INTO staff_invitations(organization_id,email_normalized,token_hash,permissions,expires_at,created_by) VALUES($1,$2,$3,$4::jsonb,now()+interval '48 hours',$5) RETURNING expires_at",
        [req.organizationId,email,tokenHash,JSON.stringify(permissions),req.session.userId]
      );
      const actionUrl=publicActionUrl("staff-activate.html",token);
      const delivery=await sendBusinessOSEmail({
        to:email,subject:"You are invited to BusinessOS",
        text:"You have been invited to join a BusinessOS staff workspace. This invitation expires in 48 hours.",
        actionUrl,actionLabel:"Accept staff invitation"
      });
      await pool.query(
        "INSERT INTO audit_events(organization_id,actor_user_id,action,entity_type,metadata) VALUES($1,$2,'staff.invited','staff_invitation',$3::jsonb)",
        [req.organizationId,req.session.userId,JSON.stringify({email,permissions})]
      );
      res.status(201).json({
        email,expiresAt:invite.rows[0].expires_at,
        ...(delivery.previewUrl?{developmentActionUrl:delivery.previewUrl}:{})
      });
    } catch(error){
      if(error?.code==="EMAIL_DELIVERY_NOT_CONFIGURED"||error?.code==="EMAIL_DELIVERY_FAILED"){
        await pool.query("UPDATE staff_invitations SET accepted_at=now() WHERE token_hash=$1",[tokenHash]).catch(()=>{});
      }
      tokenError(error,next,res);
    }
  });

  app.post("/api/v1/auth/staff-activate",limitAuth,async(req,res,next)=>{
    const parsed=staffAcceptSchema.safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"invalid_input"});
    const client=await pool.connect();
    try {
      await client.query("BEGIN");
      const invite=await client.query(
        "SELECT * FROM staff_invitations WHERE token_hash=$1 AND accepted_at IS NULL AND expires_at>now() FOR UPDATE",
        [hashAuthToken(parsed.data.token)]
      );
      if(!invite.rowCount){await client.query("ROLLBACK");return res.status(400).json({error:"invitation_invalid_or_expired"});}
      const email=invite.rows[0].email_normalized;
      const existing=await client.query("SELECT id FROM users WHERE email_normalized=$1",[email]);
      if(existing.rowCount){await client.query("ROLLBACK");return res.status(409).json({error:"email_already_registered"});}
      const passwordHash=await argon2.hash(parsed.data.password,{type:argon2.argon2id});
      const user=await client.query(
        "INSERT INTO users(full_name,email_normalized,password_hash,email_verified_at) VALUES($1,$2,$3,now()) RETURNING id,full_name,email_normalized",
        [parsed.data.name,email,passwordHash]
      );
      await client.query(
        "INSERT INTO organization_memberships(organization_id,user_id,role,staff_permissions) VALUES($1,$2,'member',$3::jsonb)",
        [invite.rows[0].organization_id,user.rows[0].id,JSON.stringify(invite.rows[0].permissions)]
      );
      await client.query("UPDATE staff_invitations SET accepted_at=now() WHERE id=$1",[invite.rows[0].id]);
      await client.query(
        "INSERT INTO audit_events(organization_id,actor_user_id,action,entity_type,metadata) VALUES($1,$2,'staff.invitation_accepted','staff_membership',$3::jsonb)",
        [invite.rows[0].organization_id,user.rows[0].id,JSON.stringify({email})]
      );
      await client.query("COMMIT");
      req.session.regenerate(error=>{
        if(error)return next(error);
        req.session.userId=user.rows[0].id;
        req.session.portal="staff";
        req.session.organizationId=invite.rows[0].organization_id;
        req.session.save(saveError=>{
          if(saveError)return next(saveError);
          res.status(201).json({success:true,portal:"staff"});
        });
      });
    } catch(error){
      await client.query("ROLLBACK");
      if(error.code==="23505")return res.status(409).json({error:"email_already_registered"});
      next(error);
    } finally{client.release();}
  });

  app.get("/api/v1/staff/portal",requireAuth,portalOnly("staff"),async(req,res,next)=>{
    try {
      const membership=await pool.query(
        "SELECT m.staff_permissions,o.name AS organization_name FROM organization_memberships m JOIN organizations o ON o.id=m.organization_id JOIN users u ON u.id=m.user_id AND u.is_active=true WHERE m.organization_id=$1 AND m.user_id=$2 AND m.role='member'",
        [req.session.organizationId,req.session.userId]
      );
      if(!membership.rowCount)return res.status(403).json({error:"staff_membership_required"});
      const permissions=membership.rows[0].staff_permissions||[];
      const tasks=permissions.includes("tasks.read")?await pool.query(
        "SELECT id,title,status,priority,due_date FROM tasks WHERE organization_id=$1 AND assigned_to=$2 ORDER BY due_date NULLS LAST,created_at DESC LIMIT 100",
        [req.session.organizationId,req.session.userId]
      ): {rows:[]};
      res.json({organizationName:membership.rows[0].organization_name,permissions,tasks:tasks.rows});
    } catch(error){next(error);}
  });

  app.patch("/api/v1/staff/tasks/:taskId/status",requireAuth,portalOnly("staff"),async(req,res,next)=>{
    const parsed=statusSchema.safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"invalid_input"});
    try {
      const membership=await pool.query(
        "SELECT m.staff_permissions FROM organization_memberships m JOIN users u ON u.id=m.user_id AND u.is_active=true WHERE m.organization_id=$1 AND m.user_id=$2 AND m.role='member'",
        [req.session.organizationId,req.session.userId]
      );
      if(!membership.rowCount||!membership.rows[0].staff_permissions.includes("tasks.update_status"))
        return res.status(403).json({error:"staff_permission_required"});
      const task=await pool.query(
        "UPDATE tasks SET status=$3,updated_at=now() WHERE id=$1 AND organization_id=$2 AND assigned_to=$4 RETURNING id,status",
        [req.params.taskId,req.session.organizationId,parsed.data.status,req.session.userId]
      );
      if(!task.rowCount)return res.status(404).json({error:"assigned_task_not_found"});
      await pool.query(
        "INSERT INTO audit_events(organization_id,actor_user_id,action,entity_type,entity_id) VALUES($1,$2,'staff.task_status_updated','task',$3)",
        [req.session.organizationId,req.session.userId,task.rows[0].id]
      );
      res.json({task:task.rows[0]});
    } catch(error){next(error);}
  });
}
