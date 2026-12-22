import { createHash, randomBytes } from "node:crypto";
import argon2 from "argon2";
import { z } from "zod";
import { publicActionUrl, sendBusinessOSEmail } from "./email.js";

const uuid=z.string().uuid();
const inviteSchema=z.object({customerId:uuid}).strict();
const activateSchema=z.object({token:z.string().min(32).max(200),name:z.string().trim().min(2).max(100),password:z.string().min(12).max(128)}).strict();
const portalLoginSchema=z.object({email:z.string().trim().email().max(254),password:z.string().min(1).max(128),portal:z.enum(["owner","admin","customer","staff"])}).strict();
const customerTicketSchema=z.object({customerId:uuid,subject:z.string().trim().min(4).max(200),description:z.string().trim().min(10).max(4000),priority:z.enum(["low","normal","high"]).default("normal")}).strict();
const hashToken=token=>createHash("sha256").update(token).digest("hex");
function portalGuard(portal,pool){return async(req,res,next)=>{if(!req.session.userId)return res.status(401).json({error:"authentication_required"});if(req.session.portal!==portal)return res.status(403).json({error:"portal_access_required"});try{const active=await pool.query("SELECT 1 FROM users WHERE id=$1 AND is_active=true",[req.session.userId]);if(!active.rowCount)return res.status(401).json({error:"authentication_required"});next();}catch(error){next(error);}};}
function platformAdminGuard(pool){return async(req,res,next)=>{
  if(!req.session.userId||req.session.portal!=="admin")return res.status(403).json({error:"admin_portal_required"});
  const allowlist=new Set((process.env.PLATFORM_OPERATOR_EMAILS||"").split(",").map(v=>v.trim().toLowerCase()).filter(Boolean));
  if(!allowlist.size)return res.status(503).json({error:"platform_operator_access_not_configured"});
  try{
    const result=await pool.query("SELECT email_normalized FROM users WHERE id=$1 AND is_active=true",[req.session.userId]);
    if(!result.rowCount||!allowlist.has(result.rows[0].email_normalized))return res.status(403).json({error:"platform_operator_required"});
    next();
  }catch(error){next(error);}
};}
function regenerate(req,res,next,userId,portal,extra={}){req.session.regenerate(error=>{if(error)return next(error);req.session.userId=userId;req.session.portal=portal;Object.assign(req.session,extra);req.session.save(saveError=>{if(saveError)return next(saveError);res.json({success:true,portal});});});}

export function registerPortalRoutes(app,{pool,requireAuth,requireMembership,limitAuth}){
  app.post("/api/v1/auth/portal-login",limitAuth,async(req,res,next)=>{
    const parsed=portalLoginSchema.safeParse(req.body);if(!parsed.success)return res.status(400).json({error:"invalid_input"});
    const {email,password,portal}=parsed.data;
    try{
      const result=await pool.query("SELECT id,full_name,email_normalized,password_hash,is_active,email_verified_at FROM users WHERE email_normalized=$1",[email.toLowerCase()]);
      const user=result.rows[0];
      if(!user||!user.is_active||!await argon2.verify(user.password_hash,password))return res.status(401).json({error:"invalid_credentials"});
      if(!user.email_verified_at)return res.status(403).json({error:"email_not_verified"});
      let context={};
      if(portal==="owner"){
        const memberships=await pool.query("SELECT organization_id FROM organization_memberships WHERE user_id=$1 AND role='owner' ORDER BY created_at LIMIT 1",[user.id]);
        if(!memberships.rowCount)return res.status(403).json({error:"owner_portal_required"});
        context.organizationId=memberships.rows[0].organization_id;
      }else if(portal==="admin"){
        const allowed=new Set((process.env.PLATFORM_OPERATOR_EMAILS||"").split(",").map(v=>v.trim().toLowerCase()).filter(Boolean));
        if(!allowed.size)return res.status(503).json({error:"platform_operator_access_not_configured"});
        if(!allowed.has(user.email_normalized))return res.status(403).json({error:"platform_operator_required"});
      }else if(portal==="customer"){
        const linked=await pool.query("SELECT id FROM customers WHERE portal_user_id=$1 LIMIT 1",[user.id]);
        if(!linked.rowCount)return res.status(403).json({error:"customer_invitation_required"});
      }else{
        const membership=await pool.query("SELECT organization_id,staff_permissions FROM organization_memberships WHERE user_id=$1 AND role='member' ORDER BY created_at LIMIT 1",[user.id]);
        if(!membership.rowCount)return res.status(403).json({error:"staff_portal_required"});
        context.organizationId=membership.rows[0].organization_id;
      }
      req.session.regenerate(error=>{if(error)return next(error);req.session.userId=user.id;req.session.portal=portal;if(context.organizationId)req.session.organizationId=context.organizationId;req.session.save(saveError=>{if(saveError)return next(saveError);res.json({user:{id:user.id,name:user.full_name,email:user.email_normalized},portal,organizationId:context.organizationId||null});});});
    }catch(error){next(error);}
  });

  app.post("/api/v1/auth/customer-activate",limitAuth,async(req,res,next)=>{
    const parsed=activateSchema.safeParse(req.body);if(!parsed.success)return res.status(400).json({error:"invalid_input"});
    const {token,name,password}=parsed.data;const tokenHash=hashToken(token);const client=await pool.connect();
    try{
      await client.query("BEGIN");
      const invite=await client.query("SELECT * FROM customer_portal_invitations WHERE token_hash=$1 AND accepted_at IS NULL AND expires_at>now() FOR UPDATE",[tokenHash]);
      if(!invite.rowCount){await client.query("ROLLBACK");return res.status(400).json({error:"invitation_invalid_or_expired"});}
      const email=invite.rows[0].email_normalized;
      const existing=await client.query("SELECT id,full_name,email_normalized,email_verified_at FROM users WHERE email_normalized=$1",[email]);
      let user;
      let status=201;
      if(existing.rowCount){
        if(!existing.rows[0].email_verified_at){await client.query("ROLLBACK");return res.status(409).json({error:"email_not_verified"});}
        user=existing;
        status=200;
      }else{
        const passwordHash=await argon2.hash(password,{type:argon2.argon2id});
        user=await client.query("INSERT INTO users(full_name,email_normalized,password_hash,email_verified_at) VALUES($1,$2,$3,now()) RETURNING id,full_name,email_normalized",[name,email,passwordHash]);
      }
      const linked=await client.query("UPDATE customers SET portal_user_id=$2,updated_at=now() WHERE id=$1 AND portal_user_id IS NULL",[invite.rows[0].customer_id,user.rows[0].id]);
      if(!linked.rowCount){await client.query("ROLLBACK");return res.status(409).json({error:"customer_portal_already_active"});}
      await client.query("UPDATE customer_portal_invitations SET accepted_at=now() WHERE id=$1",[invite.rows[0].id]);
      await client.query("INSERT INTO audit_events(organization_id,actor_user_id,action,entity_type,entity_id) VALUES($1,$2,'customer.portal_activated','customer',$3)",[invite.rows[0].organization_id,user.rows[0].id,invite.rows[0].customer_id]);
      await client.query("COMMIT");
      req.session.regenerate(error=>{if(error)return next(error);req.session.userId=user.rows[0].id;req.session.portal="customer";req.session.save(saveError=>{if(saveError)return next(saveError);res.status(status).json({user:{id:user.rows[0].id,name:user.rows[0].full_name,email:user.rows[0].email_normalized},portal:"customer"});});});
    }catch(error){await client.query("ROLLBACK");if(error.code==="23505")return res.status(409).json({error:"email_already_registered"});next(error);}finally{client.release();}
  });

  app.post("/api/v1/organizations/:organizationId/customer-invitations",requireAuth,requireMembership,async(req,res,next)=>{
    const parsed=inviteSchema.safeParse(req.body);if(!parsed.success)return res.status(400).json({error:"invalid_input"});
    if(!["owner","admin"].includes(req.organizationRole))return res.status(403).json({error:"owner_permission_required"});
    try{
      const customer=await pool.query("SELECT id,name,email,portal_user_id FROM customers WHERE id=$1 AND organization_id=$2",[parsed.data.customerId,req.organizationId]);
      if(!customer.rowCount)return res.status(404).json({error:"customer_not_found"});
      const row=customer.rows[0];if(!row.email)return res.status(400).json({error:"customer_email_required"});
      if(row.portal_user_id)return res.status(409).json({error:"customer_portal_already_active"});
      const token=randomBytes(32).toString("base64url");inviteTokenHash=hashToken(token);const expiresAt=new Date(Date.now()+48*60*60*1000);
      await pool.query("UPDATE customer_portal_invitations SET accepted_at=now() WHERE customer_id=$1 AND organization_id=$2 AND accepted_at IS NULL",[row.id,req.organizationId]);
      await pool.query("INSERT INTO customer_portal_invitations(organization_id,customer_id,email_normalized,token_hash,expires_at,created_by) VALUES($1,$2,$3,$4,$5,$6)",[req.organizationId,row.id,row.email.toLowerCase(),inviteTokenHash,expiresAt,req.session.userId]);
      await pool.query("INSERT INTO audit_events(organization_id,actor_user_id,action,entity_type,entity_id) VALUES($1,$2,'customer.portal_invited','customer',$3)",[req.organizationId,req.session.userId,row.id]);
      const publicUrl=(process.env.PUBLIC_APP_URL||req.get("origin")||"").replace(/\/$/,"");
      const apiUrl=(process.env.PUBLIC_API_URL||((req.protocol||"https")+"://"+req.get("host"))).replace(/\/$/,"");
      const activationQuery=new URLSearchParams({token,api:apiUrl});
      const activationUrl=publicUrl+"/customer-activate.html?"+activationQuery.toString();
      const delivery=await sendBusinessOSEmail({
        to:row.email,subject:"Activate your BusinessOS customer workspace",
        text:"Your business has invited you to access your customer workspace. This secure link expires in 48 hours.",
        actionUrl:activationUrl,actionLabel:"Activate customer workspace"
      });
      res.status(201).json({customerName:row.name,email:row.email,expiresAt,activationUrl,delivery:delivery.delivered?"email_sent":"development_link"});
    }catch(error){
      if(inviteTokenHash&&(error?.code==="EMAIL_DELIVERY_NOT_CONFIGURED"||error?.code==="EMAIL_DELIVERY_FAILED")){
        await pool.query("UPDATE customer_portal_invitations SET accepted_at=now() WHERE token_hash=$1",[inviteTokenHash]).catch(()=>{});
        return res.status(error.code==="EMAIL_DELIVERY_NOT_CONFIGURED"?503:502).json({error:error.code==="EMAIL_DELIVERY_NOT_CONFIGURED"?"email_delivery_not_configured":"email_delivery_failed"});
      }
      next(error);
    }
  });

  app.get("/api/v1/customer/portal",requireAuth,portalGuard("customer",pool),async(req,res,next)=>{
    try{
      const rows=await pool.query("SELECT c.id,c.name,c.company,c.organization_id,o.name AS organization_name FROM customers c JOIN organizations o ON o.id=c.organization_id WHERE c.portal_user_id=$1 ORDER BY c.created_at",[req.session.userId]);
      const accounts=[];
      for(const c of rows.rows){
        const [projects,tasks,invoices,tickets,orders]=await Promise.all([
          pool.query("SELECT DISTINCT p.id,p.name,p.status,p.due_date FROM projects p JOIN tasks t ON t.project_id=p.id AND t.organization_id=p.organization_id WHERE t.customer_id=$1 AND p.organization_id=$2 ORDER BY p.created_at DESC LIMIT 50",[c.id,c.organization_id]),
          pool.query("SELECT id,title,status,priority,due_date FROM tasks WHERE customer_id=$1 AND organization_id=$2 ORDER BY created_at DESC LIMIT 100",[c.id,c.organization_id]),
          pool.query("SELECT id,invoice_number,issue_date,due_date,currency,total,status FROM invoices WHERE customer_id=$1 AND organization_id=$2 ORDER BY issue_date DESC LIMIT 50",[c.id,c.organization_id]),
          pool.query("SELECT id,subject,priority,status,created_at FROM support_tickets WHERE customer_id=$1 AND organization_id=$2 ORDER BY created_at DESC LIMIT 50",[c.id,c.organization_id]),
          pool.query("SELECT id,order_number,business_name,status,quote_amount,currency,payment_status,created_at FROM website_orders WHERE customer_id=$1 AND organization_id=$2 ORDER BY created_at DESC LIMIT 50",[c.id,c.organization_id])
        ]);
        accounts.push({customer:{id:c.id,name:c.name,company:c.company,organizationName:c.organization_name},projects:projects.rows,tasks:tasks.rows,invoices:invoices.rows,tickets:tickets.rows,orders:orders.rows});
      }
      res.json({accounts});
    }catch(error){next(error);}
  });

  app.post("/api/v1/customer/portal/tickets",requireAuth,portalGuard("customer",pool),async(req,res,next)=>{
    const parsed=customerTicketSchema.safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"invalid_input",details:parsed.error.flatten()});
    try{
      const v=parsed.data;
      const result=await pool.query(
        "INSERT INTO support_tickets(organization_id,customer_id,subject,description,priority,created_by) SELECT organization_id,id,$2,$3,$4,$5 FROM customers WHERE id=$1 AND portal_user_id=$5 RETURNING id,subject,priority,status,created_at",
        [v.customerId,v.subject,v.description,v.priority,req.session.userId]
      );
      if(!result.rowCount)return res.status(404).json({error:"customer_account_not_found"});
      const ticket=result.rows[0];
      await pool.query("INSERT INTO audit_events(organization_id,actor_user_id,action,entity_type,entity_id) SELECT organization_id,$1,'customer.support_ticket_created','support_ticket',$2 FROM customers WHERE id=$3 AND portal_user_id=$1",
        [req.session.userId,ticket.id,v.customerId]);
      res.status(201).json({ticket});
    }catch(error){next(error);}
  });

  app.get("/api/v1/platform/overview",requireAuth,platformAdminGuard(pool),async(req,res,next)=>{
    try{
      const [users,organizations,orders,recent]=await Promise.all([
        pool.query("SELECT count(*)::int AS total,count(*) FILTER(WHERE is_active)::int AS active FROM users"),
        pool.query("SELECT count(*)::int AS total FROM organizations"),
        pool.query("SELECT count(*)::int AS total,count(*) FILTER(WHERE status NOT IN ('completed','cancelled'))::int AS open FROM website_orders"),
        pool.query("SELECT w.id,w.order_number,w.business_name,w.status,w.payment_status,w.created_at,o.name AS organization_name,u.full_name AS owner_name FROM website_orders w JOIN organizations o ON o.id=w.organization_id JOIN users u ON u.id=w.created_by ORDER BY w.created_at DESC LIMIT 12")
      ]);
      res.json({metrics:{users:users.rows[0],organizations:organizations.rows[0],orders:orders.rows[0]},recentOrders:recent.rows});
    }catch(error){next(error);}
  });
}
