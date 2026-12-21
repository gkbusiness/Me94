import { createHmac, timingSafeEqual } from "node:crypto";
import express from "express";
import { z } from "zod";

const uuid=z.string().uuid();
const categories=["restaurant","decor","salon","retail","coaching","photo","property","agency","local","events"];
const createSchema=z.object({
  businessCategory:z.enum(categories),
  businessName:z.string().trim().min(2).max(160),
  contactPhone:z.string().trim().max(40).default(""),
  customerNotes:z.string().trim().max(3000).default(""),
  configuration:z.object({
    style:z.string().max(40).default("editorial"),
    layout:z.string().max(40).default("split"),
    accent:z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#527b58"),
    font:z.enum(["modern","editorial","compact"]).default("modern"),
    heroTitle:z.string().max(100).default(""),
    aboutText:z.string().max(500).default("")
  }).strict(),
  selectedFeatures:z.array(z.string().trim().min(1).max(100)).max(50)
}).strict();
const operatorUpdate=z.object({
  status:z.enum(["reviewing","quote_sent","approved","in_progress","customer_review","completed","cancelled"]).optional(),
  quoteAmount:z.number().positive().max(100000000).nullable().optional(),
  note:z.string().trim().max(1000).default("")
}).strict().refine(v=>v.status!==undefined||v.quoteAmount!==undefined,"No update provided");
const checkoutSchema=z.object({}).strict();
const verifySchema=z.object({
  razorpayOrderId:z.string().min(8).max(80),
  razorpayPaymentId:z.string().min(8).max(80),
  razorpaySignature:z.string().regex(/^[a-f0-9]{64}$/i)
}).strict();

function safeEqualHex(expected,actual){
  if(!/^[a-f0-9]{64}$/i.test(actual||""))return false;
  const a=Buffer.from(expected,"hex"),b=Buffer.from(actual,"hex");
  return a.length===b.length&&timingSafeEqual(a,b);
}
function platformOperator(pool){
  return async(req,res,next)=>{
    if(req.session.portal!=="admin")return res.status(403).json({error:"admin_portal_required"});
    const allowlist=new Set((process.env.PLATFORM_OPERATOR_EMAILS||"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean));
    if(!allowlist.size)return res.status(503).json({error:"platform_operator_access_not_configured"});
    try{
      const result=await pool.query("SELECT email_normalized FROM users WHERE id=$1 AND is_active=true",[req.session.userId]);
      const email=result.rows[0]?.email_normalized||"";
      if(!allowlist.has(email))return res.status(403).json({error:"platform_operator_required"});
      req.platformOperatorEmail=email;
      next();
    }catch(error){next(error);}
  };
}
function addEvent(pool,{orderId,organizationId,actorUserId,eventType,note=""}){
  return pool.query("INSERT INTO website_order_events(order_id,organization_id,actor_user_id,event_type,note) VALUES($1,$2,$3,$4,$5)",[orderId,organizationId,actorUserId,eventType,note]);
}
async function markCaptured(pool,{razorpayOrderId,razorpayPaymentId,amount,currency}){
  const client=await pool.connect();
  try{
    await client.query("BEGIN");
    const attempt=await client.query("SELECT * FROM website_order_payment_attempts WHERE razorpay_order_id=$1 FOR UPDATE",[razorpayOrderId]);
    if(!attempt.rowCount){await client.query("ROLLBACK");return false;}
    const a=attempt.rows[0];
    if(Number(a.amount_paise)!==Number(amount)||a.currency!==currency){await client.query("ROLLBACK");return false;}
    const order=await client.query("SELECT * FROM website_orders WHERE id=$1 FOR UPDATE",[a.order_id]);
    if(!order.rowCount){await client.query("ROLLBACK");return false;}
    await client.query("UPDATE website_order_payment_attempts SET status='captured',razorpay_payment_id=$2,updated_at=now() WHERE id=$1",[a.id,razorpayPaymentId]);
    await client.query("UPDATE website_orders SET payment_status='paid',razorpay_payment_id=$2,updated_at=now() WHERE id=$1",[a.order_id,razorpayPaymentId]);
    await client.query("INSERT INTO website_order_events(order_id,organization_id,actor_user_id,event_type,note) VALUES($1,$2,NULL,'payment.captured','Payment confirmed by verified provider response.')",[a.order_id,order.rows[0].organization_id]);
    await client.query("INSERT INTO audit_events(organization_id,actor_user_id,action,entity_type,entity_id,metadata) VALUES($1,NULL,'website_order.payment_captured','website_order',$2,$3)",[order.rows[0].organization_id,a.order_id,JSON.stringify({provider:"razorpay",paymentId:razorpayPaymentId})]);
    await client.query("COMMIT");
    return true;
  }catch(error){await client.query("ROLLBACK");throw error;}finally{client.release();}
}

export function registerRazorpayWebhook(app,{pool}){
  app.post("/api/v1/payments/razorpay/webhook",express.raw({type:"application/json",limit:"256kb"}),async(req,res,next)=>{
    // This route is mounted with express.raw before the global JSON parser.
    const raw=req.body;
    const secret=process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature=req.get("x-razorpay-signature")||"";
    const eventId=req.get("x-razorpay-event-id")||"";
    if(!Buffer.isBuffer(raw)||!secret||!eventId)return res.status(400).json({error:"invalid_webhook"});
    const expected=createHmac("sha256",secret).update(raw).digest("hex");
    if(!safeEqualHex(expected,signature))return res.status(400).json({error:"invalid_webhook_signature"});
    let payload;
    try{payload=JSON.parse(raw.toString("utf8"));}catch{return res.status(400).json({error:"invalid_webhook_payload"});}
    const type=String(payload.event||"");
    const payment=payload.payload?.payment?.entity;
    const orderEntity=payload.payload?.order?.entity;
    const razorpayOrderId=payment?.order_id||orderEntity?.id;
    if(!["order.paid","payment.captured","payment.failed"].includes(type)||!razorpayOrderId)return res.status(200).json({received:true,ignored:true});
    const client=await pool.connect();
    try{
      await client.query("BEGIN");
      const attempt=await client.query("SELECT * FROM website_order_payment_attempts WHERE razorpay_order_id=$1 FOR UPDATE",[razorpayOrderId]);
      if(!attempt.rowCount){await client.query("ROLLBACK");return res.json({received:true,unmatched:true});}
      const inserted=await client.query("INSERT INTO payment_webhook_events(provider_event_id,provider,event_type) VALUES($1,'razorpay',$2) ON CONFLICT DO NOTHING RETURNING provider_event_id",[eventId,type]);
      if(!inserted.rowCount){await client.query("COMMIT");return res.json({received:true,duplicate:true});}
      const a=attempt.rows[0];
      if(type==="payment.failed"){
        await client.query("UPDATE website_order_payment_attempts SET status='failed',razorpay_payment_id=$2,updated_at=now() WHERE id=$1",[a.id,payment?.id||null]);
        await client.query("UPDATE website_orders SET payment_status='failed',updated_at=now() WHERE id=$1 AND razorpay_order_id=$2 AND payment_status<>'paid'",[a.order_id,razorpayOrderId]);
      }else{
        if(payment?.status!=="captured"||Number(payment.amount)!==Number(a.amount_paise)||payment.currency!==a.currency){await client.query("ROLLBACK");return res.status(400).json({error:"payment_mismatch"});}
        const order=await client.query("SELECT organization_id FROM website_orders WHERE id=$1 FOR UPDATE",[a.order_id]);
        if(!order.rowCount){await client.query("COMMIT");return res.json({received:true,unmatched:true});}
        await client.query("UPDATE website_order_payment_attempts SET status='captured',razorpay_payment_id=$2,updated_at=now() WHERE id=$1",[a.id,payment.id]);
        await client.query("UPDATE website_orders SET payment_status='paid',razorpay_payment_id=$2,updated_at=now() WHERE id=$1",[a.order_id,payment.id]);
        await client.query("INSERT INTO website_order_events(order_id,organization_id,event_type,note) VALUES($1,$2,'payment.captured','Payment confirmed by verified provider webhook.')",[a.order_id,order.rows[0].organization_id]);
      }
      await client.query("COMMIT");
      res.json({received:true});
    }catch(error){await client.query("ROLLBACK");next(error);}finally{client.release();}
  });
}

export function registerWebsiteOrderRoutes(app,{pool,requireAuth,requireMembership}){
  const operatorOnly=platformOperator(pool);
  const memberGuard=[requireAuth,requireMembership];
  app.post("/api/v1/organizations/:organizationId/website-orders",...memberGuard,async(req,res,next)=>{
    const parsed=createSchema.safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"invalid_input",details:parsed.error.flatten()});
    try{
      const v=parsed.data;
      const result=await pool.query(
        "INSERT INTO website_orders(organization_id,created_by,business_category,business_name,contact_phone,customer_notes,configuration,selected_features) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id,order_number,business_category,business_name,status,payment_status,created_at",
        [req.organizationId,req.session.userId,v.businessCategory,v.businessName,v.contactPhone,v.customerNotes,JSON.stringify(v.configuration),JSON.stringify(v.selectedFeatures)]
      );
      const order=result.rows[0];
      await addEvent(pool,{orderId:order.id,organizationId:req.organizationId,actorUserId:req.session.userId,eventType:"order.submitted",note:"Website request submitted by customer."});
      await pool.query("INSERT INTO audit_events(organization_id,actor_user_id,action,entity_type,entity_id) VALUES($1,$2,'website_order.created','website_order',$3)",[req.organizationId,req.session.userId,order.id]);
      res.status(201).json({order});
    }catch(error){next(error);}
  });
  app.get("/api/v1/organizations/:organizationId/website-orders",...memberGuard,async(req,res,next)=>{
    try{
      const owner=req.organizationRole==="owner"||req.organizationRole==="admin";
      const result=await pool.query(
        "SELECT id,order_number,business_category,business_name,status,quote_amount,currency,payment_status,created_at,updated_at FROM website_orders WHERE organization_id=$1 AND ($2::boolean=true OR created_by=$3) ORDER BY created_at DESC LIMIT 100",
        [req.organizationId,owner,req.session.userId]
      );
      res.json({orders:result.rows});
    }catch(error){next(error);}
  });
  app.get("/api/v1/organizations/:organizationId/website-orders/:id",...memberGuard,async(req,res,next)=>{
    if(!uuid.safeParse(req.params.id).success)return res.status(400).json({error:"invalid_id"});
    try{
      const owner=req.organizationRole==="owner"||req.organizationRole==="admin";
      const result=await pool.query(
        "SELECT id,order_number,business_category,business_name,contact_phone,customer_notes,configuration,selected_features,status,quote_amount,currency,payment_status,created_at,updated_at FROM website_orders WHERE id=$1 AND organization_id=$2 AND ($3::boolean=true OR created_by=$4)",
        [req.params.id,req.organizationId,owner,req.session.userId]
      );
      if(!result.rowCount)return res.status(404).json({error:"order_not_found"});
      const events=await pool.query("SELECT event_type,note,created_at FROM website_order_events WHERE order_id=$1 AND organization_id=$2 ORDER BY created_at ASC",[req.params.id,req.organizationId]);
      res.json({order:result.rows[0],events:events.rows});
    }catch(error){next(error);}
  });
  app.patch("/api/v1/organizations/:organizationId/website-orders/:id/customer",...memberGuard,async(req,res,next)=>{
    if(!uuid.safeParse(req.params.id).success)return res.status(400).json({error:"invalid_id"});
    if(!["owner","admin"].includes(req.organizationRole))return res.status(403).json({error:"owner_permission_required"});
    const parsed=z.object({customerId:uuid.nullable()}).strict().safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"invalid_input"});
    try{
      if(parsed.data.customerId){
        const customer=await pool.query("SELECT id FROM customers WHERE id=$1 AND organization_id=$2",[parsed.data.customerId,req.organizationId]);
        if(!customer.rowCount)return res.status(404).json({error:"customer_not_found"});
      }
      const updated=await pool.query("UPDATE website_orders SET customer_id=$3,updated_at=now() WHERE id=$1 AND organization_id=$2 RETURNING id,order_number,customer_id",[req.params.id,req.organizationId,parsed.data.customerId]);
      if(!updated.rowCount)return res.status(404).json({error:"order_not_found"});
      await pool.query("INSERT INTO audit_events(organization_id,actor_user_id,action,entity_type,entity_id,metadata) VALUES($1,$2,'website_order.customer_linked','website_order',$3,$4)",[req.organizationId,req.session.userId,req.params.id,JSON.stringify({customerId:parsed.data.customerId})]);
      res.json({order:updated.rows[0]});
    }catch(error){next(error);}
  });
  app.get("/api/v1/platform/website-orders",requireAuth,operatorOnly,async(req,res,next)=>{
    try{
      const result=await pool.query("SELECT w.id,w.order_number,w.business_category,w.business_name,w.status,w.quote_amount,w.currency,w.payment_status,w.created_at,o.name AS organization_name,u.full_name AS customer_name,u.email_normalized AS customer_email FROM website_orders w JOIN organizations o ON o.id=w.organization_id JOIN users u ON u.id=w.created_by ORDER BY w.created_at DESC LIMIT 250");
      res.json({orders:result.rows});
    }catch(error){next(error);}
  });
  app.patch("/api/v1/platform/website-orders/:id",requireAuth,operatorOnly,async(req,res,next)=>{
    if(!uuid.safeParse(req.params.id).success)return res.status(400).json({error:"invalid_id"});
    const parsed=operatorUpdate.safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"invalid_input",details:parsed.error.flatten()});
    const client=await pool.connect();
    try{
      await client.query("BEGIN");
      const current=await client.query("SELECT * FROM website_orders WHERE id=$1 FOR UPDATE",[req.params.id]);
      if(!current.rowCount){await client.query("ROLLBACK");return res.status(404).json({error:"order_not_found"});}
      const old=current.rows[0],v=parsed.data;
      if(v.quoteAmount!==undefined&&["pending","paid"].includes(old.payment_status)&&Number(v.quoteAmount)!==Number(old.quote_amount)){await client.query("ROLLBACK");return res.status(409).json({error:"quotation_locked_during_or_after_payment"});}
      const nextStatus=v.status||(v.quoteAmount!==undefined?"quote_sent":old.status);
      const quote=v.quoteAmount===undefined?old.quote_amount:v.quoteAmount;
      await client.query("UPDATE website_orders SET status=$2,quote_amount=$3,updated_at=now() WHERE id=$1",[old.id,nextStatus,quote]);
      const note=v.note||(v.quoteAmount!==undefined?"Quotation updated.":"Order status updated.");
      await client.query("INSERT INTO website_order_events(order_id,organization_id,actor_user_id,event_type,note) VALUES($1,$2,$3,$4,$5)",[old.id,old.organization_id,req.session.userId,"status."+nextStatus,note]);
      await client.query("INSERT INTO audit_events(organization_id,actor_user_id,action,entity_type,entity_id) VALUES($1,$2,'website_order.updated','website_order',$3)",[old.organization_id,req.session.userId,old.id]);
      await client.query("COMMIT");
      res.json({success:true});
    }catch(error){await client.query("ROLLBACK");next(error);}finally{client.release();}
  });
  app.post("/api/v1/organizations/:organizationId/website-orders/:id/checkout",...memberGuard,async(req,res,next)=>{
    if(!uuid.safeParse(req.params.id).success)return res.status(400).json({error:"invalid_id"});
    if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET||!process.env.RAZORPAY_WEBHOOK_SECRET)return res.status(503).json({error:"online_payment_not_configured"});
    try{
      const owner=req.organizationRole==="owner"||req.organizationRole==="admin";
      const found=await pool.query("SELECT * FROM website_orders WHERE id=$1 AND organization_id=$2 AND ($3::boolean=true OR created_by=$4)",[req.params.id,req.organizationId,owner,req.session.userId]);
      if(!found.rowCount)return res.status(404).json({error:"order_not_found"});
      const order=found.rows[0];
      if(!["quote_sent","approved"].includes(order.status)||!order.quote_amount)return res.status(409).json({error:"quotation_not_ready"});
      if(order.payment_status==="paid")return res.status(409).json({error:"already_paid"});
      const amountPaise=Math.round(Number(order.quote_amount)*100);
      if(!Number.isSafeInteger(amountPaise)||amountPaise<=0)return res.status(409).json({error:"invalid_quotation_amount"});
      const auth=Buffer.from(process.env.RAZORPAY_KEY_ID+":"+process.env.RAZORPAY_KEY_SECRET).toString("base64");
      const response=await fetch("https://api.razorpay.com/v1/orders",{method:"POST",headers:{Authorization:"Basic "+auth,"Content-Type":"application/json"},body:JSON.stringify({amount:amountPaise,currency:order.currency,receipt:order.order_number,notes:{businessos_order_id:order.id}})});
      const provider=await response.json().catch(()=>({}));
      if(!response.ok||!provider.id)return res.status(502).json({error:"payment_provider_unavailable"});
      await pool.query("INSERT INTO website_order_payment_attempts(order_id,razorpay_order_id,amount_paise,currency) VALUES($1,$2,$3,$4)",[order.id,provider.id,amountPaise,order.currency]);
      await pool.query("UPDATE website_orders SET payment_status='pending',razorpay_order_id=$2,updated_at=now() WHERE id=$1",[order.id,provider.id]);
      await addEvent(pool,{orderId:order.id,organizationId:req.organizationId,actorUserId:req.session.userId,eventType:"payment.initiated",note:"Secure payment session created for the confirmed quotation."});
      res.status(201).json({keyId:process.env.RAZORPAY_KEY_ID,razorpayOrderId:provider.id,amount:amountPaise,currency:order.currency,businessName:order.business_name,orderNumber:order.order_number});
    }catch(error){next(error);}
  });
  app.post("/api/v1/organizations/:organizationId/website-orders/:id/verify-payment",...memberGuard,async(req,res,next)=>{
    if(!uuid.safeParse(req.params.id).success)return res.status(400).json({error:"invalid_id"});
    const parsed=verifySchema.safeParse(req.body);
    if(!parsed.success)return res.status(400).json({error:"invalid_input"});
    if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET||!process.env.RAZORPAY_WEBHOOK_SECRET)return res.status(503).json({error:"online_payment_not_configured"});
    try{
      const owner=req.organizationRole==="owner"||req.organizationRole==="admin";
      const found=await pool.query("SELECT w.*,p.amount_paise,p.currency AS payment_currency FROM website_orders w JOIN website_order_payment_attempts p ON p.order_id=w.id AND p.razorpay_order_id=$3 WHERE w.id=$1 AND w.organization_id=$2 AND ($4::boolean=true OR w.created_by=$5)",[req.params.id,req.organizationId,parsed.data.razorpayOrderId,owner,req.session.userId]);
      if(!found.rowCount)return res.status(404).json({error:"payment_attempt_not_found"});
      const order=found.rows[0];
      const expected=createHmac("sha256",process.env.RAZORPAY_KEY_SECRET).update(parsed.data.razorpayOrderId+"|"+parsed.data.razorpayPaymentId).digest("hex");
      if(!safeEqualHex(expected,parsed.data.razorpaySignature))return res.status(400).json({error:"invalid_payment_signature"});
      const auth=Buffer.from(process.env.RAZORPAY_KEY_ID+":"+process.env.RAZORPAY_KEY_SECRET).toString("base64");
      const response=await fetch("https://api.razorpay.com/v1/payments/"+encodeURIComponent(parsed.data.razorpayPaymentId),{headers:{Authorization:"Basic "+auth}});
      const payment=await response.json().catch(()=>({}));
      if(!response.ok||payment.order_id!==parsed.data.razorpayOrderId||payment.status!=="captured"||Number(payment.amount)!==Number(order.amount_paise)||payment.currency!==order.payment_currency)return res.status(409).json({error:"payment_not_captured_or_mismatched"});
      const saved=await markCaptured(pool,{razorpayOrderId:parsed.data.razorpayOrderId,razorpayPaymentId:parsed.data.razorpayPaymentId,amount:payment.amount,currency:payment.currency});
      if(!saved)return res.status(409).json({error:"payment_confirmation_failed"});
      res.json({paymentStatus:"paid"});
    }catch(error){next(error);}
  });
}
