import "dotenv/config";
import argon2 from "argon2";
import pg from "pg";

const [role,emailInput,nameInput,organizationName] = process.argv.slice(2);
const email=String(emailInput||"").trim().toLowerCase();
const name=String(nameInput||"").trim();
const password=process.env.PROVISION_PASSWORD||"";
if(!["owner","admin"].includes(role)||!email.includes("@")||name.length<2||password.length<12){
  console.error("Usage: PROVISION_PASSWORD='<12+ chars>' npm run provision:identity -- <owner|admin> <email> <full-name> [organization-name]");
  process.exit(2);
}
if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL is required.");
if(role==="owner"&&String(organizationName||"").trim().length<2)throw new Error("Owner provisioning requires an organization name.");
if(role==="admin"){
  const allowed=new Set((process.env.PLATFORM_OPERATOR_EMAILS||"").split(",").map(v=>v.trim().toLowerCase()).filter(Boolean));
  if(!allowed.has(email))throw new Error("Add this exact email to PLATFORM_OPERATOR_EMAILS in the backend secret store before provisioning a Global Admin.");
}
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_SSL==="true"?{rejectUnauthorized:true}:undefined});
const client=await pool.connect();
try{
  await client.query("BEGIN");
  const hash=await argon2.hash(password,{type:argon2.argon2id});
  const user=await client.query(
    "INSERT INTO users(full_name,email_normalized,password_hash,email_verified_at) VALUES($1,$2,$3,now()) RETURNING id",
    [name,email,hash]
  );
  let organizationId=null;
  if(role==="owner"){
    const org=await client.query("INSERT INTO organizations(name,created_by) VALUES($1,$2) RETURNING id",[String(organizationName).trim(),user.rows[0].id]);
    organizationId=org.rows[0].id;
    await client.query("INSERT INTO organization_memberships(organization_id,user_id,role) VALUES($1,$2,'owner')",[organizationId,user.rows[0].id]);
    await client.query("INSERT INTO audit_events(organization_id,actor_user_id,action,entity_type) VALUES($1,$2,'identity.owner_provisioned','user')",[organizationId,user.rows[0].id]);
  }
  await client.query("COMMIT");
  console.log(JSON.stringify({success:true,role,email,organizationId},null,2));
}catch(error){
  await client.query("ROLLBACK");
  if(error.code==="23505")console.error("An account with this email already exists.");
  throw error;
}finally{client.release();await pool.end();}
