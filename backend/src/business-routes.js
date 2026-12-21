import { z } from "zod";

const uuid = z.string().uuid();
const customerCreate = z.object({
  name: z.string().trim().min(1).max(120),
  company: z.string().trim().max(160).default(""),
  email: z.string().trim().email().max(254).or(z.literal("")).default(""),
  phone: z.string().trim().max(40).default(""),
  status: z.enum(["active", "lead", "inactive"]).default("active"),
  notes: z.string().max(10000).default("")
}).strict();
const projectCreate = z.object({
  name: z.string().trim().min(1).max(160),
  description: z.string().max(10000).default(""),
  status: z.enum(["planned", "active", "on_hold", "completed", "archived"]).default("active"),
  startDate: z.string().date().nullable().default(null),
  dueDate: z.string().date().nullable().default(null)
}).strict().refine(v => !v.startDate || !v.dueDate || v.dueDate >= v.startDate, "dueDate must not precede startDate");
const taskCreate = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(10000).default(""),
  status: z.enum(["open", "in_progress", "blocked", "done", "cancelled"]).default("open"),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  dueDate: z.string().date().nullable().default(null),
  projectId: uuid.nullable().default(null),
  customerId: uuid.nullable().default(null),
  assignedTo: uuid.nullable().default(null)
}).strict();

function parseId(req, res, next) {
  if (!uuid.safeParse(req.params.id).success) return res.status(400).json({ error: "invalid_id" });
  next();
}
function pagination(req) {
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 50, 1), 100);
  const offset = Math.max(Number.parseInt(req.query.offset, 10) || 0, 0);
  return { limit, offset };
}
async function audit(pool, req, action, type, id) {
  await pool.query(
    "INSERT INTO audit_events (organization_id, actor_user_id, action, entity_type, entity_id) VALUES ($1,$2,$3,$4,$5)",
    [req.organizationId, req.session.userId, action, type, id]
  );
}
function validation(res, parsed) {
  if (parsed.success) return null;
  return res.status(400).json({ error: "invalid_input", details: parsed.error.flatten() });
}

export function registerBusinessRoutes(app, { pool, requireAuth, requireMembership }) {
  const guard = [requireAuth, requireMembership];

  app.get("/api/v1/organizations/:organizationId/customers", ...guard, async (req, res, next) => {
    try {
      const { limit, offset } = pagination(req);
      const q = String(req.query.q || "").trim().slice(0, 120);
      const result = await pool.query(
        "SELECT id,name,company,email,phone,status,notes,created_at,updated_at FROM customers WHERE organization_id=$1 AND ($2='' OR name ILIKE '%'||$2||'%' OR company ILIKE '%'||$2||'%' OR email ILIKE '%'||$2||'%') ORDER BY created_at DESC LIMIT $3 OFFSET $4",
        [req.organizationId, q, limit, offset]
      );
      res.json({ customers: result.rows, limit, offset });
    } catch (error) { next(error); }
  });
  app.post("/api/v1/organizations/:organizationId/customers", ...guard, async (req, res, next) => {
    const parsed = customerCreate.safeParse(req.body);
    if (validation(res, parsed)) return;
    try {
      const v = parsed.data;
      const result = await pool.query(
        "INSERT INTO customers (organization_id,name,company,email,phone,status,notes,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *",
        [req.organizationId,v.name,v.company,v.email.toLowerCase(),v.phone,v.status,v.notes,req.session.userId]
      );
      await audit(pool, req, "customer.created", "customer", result.rows[0].id);
      res.status(201).json({ customer: result.rows[0] });
    } catch (error) { next(error); }
  });
  app.patch("/api/v1/organizations/:organizationId/customers/:id", ...guard, parseId, async (req, res, next) => {
    const parsed = customerCreate.partial().strict().safeParse(req.body);
    if (validation(res, parsed)) return;
    if (!Object.keys(parsed.data).length) return res.status(400).json({ error: "empty_update" });
    try {
      const v = parsed.data;
      const result = await pool.query(
        "UPDATE customers SET name=COALESCE($3,name),company=COALESCE($4,company),email=COALESCE($5,email),phone=COALESCE($6,phone),status=COALESCE($7,status),notes=COALESCE($8,notes),updated_at=now() WHERE organization_id=$1 AND id=$2 RETURNING *",
        [req.organizationId,req.params.id,v.name,v.company,v.email?.toLowerCase(),v.phone,v.status,v.notes]
      );
      if (!result.rowCount) return res.status(404).json({ error: "customer_not_found" });
      await audit(pool, req, "customer.updated", "customer", req.params.id);
      res.json({ customer: result.rows[0] });
    } catch (error) { next(error); }
  });
  app.delete("/api/v1/organizations/:organizationId/customers/:id", ...guard, parseId, async (req, res, next) => {
    try {
      const result = await pool.query("DELETE FROM customers WHERE organization_id=$1 AND id=$2 RETURNING id", [req.organizationId,req.params.id]);
      if (!result.rowCount) return res.status(404).json({ error: "customer_not_found" });
      await audit(pool, req, "customer.deleted", "customer", req.params.id);
      res.status(204).end();
    } catch (error) { next(error); }
  });

  app.get("/api/v1/organizations/:organizationId/projects", ...guard, async (req, res, next) => {
    try {
      const { limit, offset } = pagination(req);
      const result = await pool.query("SELECT * FROM projects WHERE organization_id=$1 ORDER BY created_at DESC LIMIT $2 OFFSET $3", [req.organizationId,limit,offset]);
      res.json({ projects: result.rows, limit, offset });
    } catch (error) { next(error); }
  });
  app.post("/api/v1/organizations/:organizationId/projects", ...guard, async (req, res, next) => {
    const parsed = projectCreate.safeParse(req.body);
    if (validation(res, parsed)) return;
    try {
      const v=parsed.data;
      const result=await pool.query("INSERT INTO projects (organization_id,name,description,status,start_date,due_date,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *",[req.organizationId,v.name,v.description,v.status,v.startDate,v.dueDate,req.session.userId]);
      await audit(pool,req,"project.created","project",result.rows[0].id);
      res.status(201).json({project:result.rows[0]});
    } catch(error){next(error);}
  });
  app.patch("/api/v1/organizations/:organizationId/projects/:id", ...guard, parseId, async (req,res,next)=>{
    const parsed=projectCreate.partial().strict().safeParse(req.body);
    if(validation(res,parsed))return;
    if(!Object.keys(parsed.data).length)return res.status(400).json({error:"empty_update"});
    try{
      const v=parsed.data;
      const result=await pool.query("UPDATE projects SET name=COALESCE($3,name),description=COALESCE($4,description),status=COALESCE($5,status),start_date=COALESCE($6,start_date),due_date=COALESCE($7,due_date),updated_at=now() WHERE organization_id=$1 AND id=$2 RETURNING *",[req.organizationId,req.params.id,v.name,v.description,v.status,v.startDate,v.dueDate]);
      if(!result.rowCount)return res.status(404).json({error:"project_not_found"});
      await audit(pool,req,"project.updated","project",req.params.id);
      res.json({project:result.rows[0]});
    }catch(error){next(error);}
  });

  app.get("/api/v1/organizations/:organizationId/tasks", ...guard, async (req,res,next)=>{
    try{
      const {limit,offset}=pagination(req);
      const status=String(req.query.status||"").slice(0,20);
      const result=await pool.query("SELECT * FROM tasks WHERE organization_id=$1 AND ($2='' OR status=$2) ORDER BY due_date NULLS LAST,created_at DESC LIMIT $3 OFFSET $4",[req.organizationId,status,limit,offset]);
      res.json({tasks:result.rows,limit,offset});
    }catch(error){next(error);}
  });
  app.post("/api/v1/organizations/:organizationId/tasks", ...guard, async(req,res,next)=>{
    const parsed=taskCreate.safeParse(req.body);
    if(validation(res,parsed))return;
    try{
      const v=parsed.data;
      const result=await pool.query("INSERT INTO tasks (organization_id,title,description,status,priority,due_date,project_id,customer_id,assigned_to,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *",[req.organizationId,v.title,v.description,v.status,v.priority,v.dueDate,v.projectId,v.customerId,v.assignedTo,req.session.userId]);
      await audit(pool,req,"task.created","task",result.rows[0].id);
      res.status(201).json({task:result.rows[0]});
    }catch(error){next(error);}
  });
  app.patch("/api/v1/organizations/:organizationId/tasks/:id", ...guard, parseId, async(req,res,next)=>{
    const parsed=taskCreate.partial().strict().safeParse(req.body);
    if(validation(res,parsed))return;
    if(!Object.keys(parsed.data).length)return res.status(400).json({error:"empty_update"});
    try{
      const v=parsed.data;
      const result=await pool.query("UPDATE tasks SET title=COALESCE($3,title),description=COALESCE($4,description),status=COALESCE($5,status),priority=COALESCE($6,priority),due_date=COALESCE($7,due_date),project_id=COALESCE($8,project_id),customer_id=COALESCE($9,customer_id),assigned_to=COALESCE($10,assigned_to),updated_at=now() WHERE organization_id=$1 AND id=$2 RETURNING *",[req.organizationId,req.params.id,v.title,v.description,v.status,v.priority,v.dueDate,v.projectId,v.customerId,v.assignedTo]);
      if(!result.rowCount)return res.status(404).json({error:"task_not_found"});
      await audit(pool,req,"task.updated","task",req.params.id);
      res.json({task:result.rows[0]});
    }catch(error){next(error);}
  });
  app.delete("/api/v1/organizations/:organizationId/tasks/:id", ...guard, parseId, async(req,res,next)=>{
    try{
      const result=await pool.query("DELETE FROM tasks WHERE organization_id=$1 AND id=$2 RETURNING id",[req.organizationId,req.params.id]);
      if(!result.rowCount)return res.status(404).json({error:"task_not_found"});
      await audit(pool,req,"task.deleted","task",req.params.id);
      res.status(204).end();
    }catch(error){next(error);}
  });

  const productSchema = z.object({ sku:z.string().trim().min(1).max(80), name:z.string().trim().min(1).max(160), description:z.string().max(5000).default(""), unitPrice:z.number().nonnegative().max(999999999).default(0), quantityOnHand:z.number().int().nonnegative().max(100000000).default(0), reorderLevel:z.number().int().nonnegative().max(100000000).default(0) }).strict();
  const expenseSchema = z.object({ description:z.string().trim().min(1).max(240), category:z.string().trim().min(1).max(80).default("general"), amount:z.number().positive().max(999999999), expenseDate:z.string().date().optional(), vendor:z.string().max(160).default("") }).strict();
  const invoiceSchema = z.object({ customerId:uuid.nullable().default(null), invoiceNumber:z.string().trim().min(1).max(50), issueDate:z.string().date().optional(), dueDate:z.string().date().nullable().default(null), currency:z.string().length(3).default("INR"), subtotal:z.number().nonnegative().max(999999999), tax:z.number().nonnegative().max(999999999).default(0), notes:z.string().max(5000).default("") }).strict();
  const employeeSchema = z.object({ fullName:z.string().trim().min(1).max(140), email:z.string().trim().email().max(254), jobTitle:z.string().max(120).default(""), department:z.string().max(100).default(""), employmentStatus:z.enum(["active","on_leave","inactive"]).default("active"), startDate:z.string().date().nullable().default(null) }).strict();
  const ticketSchema = z.object({ customerId:uuid.nullable().default(null), subject:z.string().trim().min(1).max(200), description:z.string().max(10000).default(""), priority:z.enum(["low","normal","high","urgent"]).default("normal"), status:z.enum(["open","in_progress","waiting","resolved","closed"]).default("open") }).strict();
  const campaignSchema = z.object({ name:z.string().trim().min(1).max(160), channel:z.string().trim().min(1).max(40).default("other"), status:z.enum(["draft","scheduled","active","paused","completed"]).default("draft"), budget:z.number().nonnegative().max(999999999).default(0), startsAt:z.string().datetime().nullable().default(null), endsAt:z.string().datetime().nullable().default(null) }).strict().refine(v=>!v.startsAt||!v.endsAt||v.endsAt>=v.startsAt,"endsAt must not precede startsAt");
  function registerSimpleResource({path,table,key,schema,columns,searchColumn,orderBy="created_at DESC"}) {
    app.get(`/api/v1/organizations/:organizationId/${path}`, ...guard, async(req,res,next)=>{
      try {
        const {limit,offset}=pagination(req);
        const q=String(req.query.q||"").trim().slice(0,100);
        const sqlSearch=searchColumn ? ` AND ($2='' OR ${searchColumn} ILIKE '%'||$2||'%')` : "";
        const values=searchColumn?[req.organizationId,q,limit,offset]:[req.organizationId,limit,offset];
        const limitPos=searchColumn?3:2, offsetPos=searchColumn?4:3;
        const result=await pool.query(`SELECT * FROM ${table} WHERE organization_id=$1${sqlSearch} ORDER BY ${orderBy} LIMIT $${limitPos} OFFSET $${offsetPos}`,values);
        res.json({[key]:result.rows,limit,offset});
      }catch(error){next(error);}
    });
    app.post(`/api/v1/organizations/:organizationId/${path}`, ...guard, async(req,res,next)=>{
      const parsed=schema.safeParse(req.body);
      if(validation(res,parsed))return;
      try{
        const v=parsed.data;
        const names=columns.map(x=>x[0]);
        const vals=columns.map(x=>v[x[1]] ?? (["issueDate","expenseDate"].includes(x[1]) ? new Date().toISOString().slice(0,10) : null));
        const params=vals.map((_,i)=>`${i+3}`);
        const result=await pool.query(`INSERT INTO ${table} (organization_id,${names.join(",")},created_by) VALUES ($1,${params.join(",")},$2) RETURNING *`,[req.organizationId,req.session.userId,...vals]);
        await audit(pool,req,`${path}.created`,path,result.rows[0].id);
        res.status(201).json({[key.slice(0,-1)]:result.rows[0]});
      }catch(error){if(error.code==="23505")return res.status(409).json({error:"duplicate_record"});next(error);}
    });

    app.patch(`/api/v1/organizations/:organizationId/${path}/:id`, ...guard, parseId, async(req,res,next)=>{
      const parsed=schema.partial().strict().safeParse(req.body);
      if(validation(res,parsed))return;
      const entries=columns.filter(([,field])=>Object.hasOwn(parsed.data,field));
      if(!entries.length)return res.status(400).json({error:"empty_update"});
      try{
        const values=entries.map(([,field])=>parsed.data[field]);
        const set=entries.map(([column],i)=>`${column}=${i+3}`);
        if(table!=="expenses" && table!=="support_tickets" || table==="support_tickets") set.push("updated_at=now()");
        const result=await pool.query(`UPDATE ${table} SET ${set.join(",")} WHERE organization_id=$1 AND id=$2 RETURNING *`,[req.organizationId,req.params.id,...values]);
        if(!result.rowCount)return res.status(404).json({error:"record_not_found"});
        await audit(pool,req,`${path}.updated`,path,req.params.id);
        res.json({[key.slice(0,-1)]:result.rows[0]});
      }catch(error){if(error.code==="23505")return res.status(409).json({error:"duplicate_record"});next(error);}
    });
  }
  registerSimpleResource({path:"products",table:"products",key:"products",schema:productSchema,searchColumn:"name",columns:[["sku","sku"],["name","name"],["description","description"],["unit_price","unitPrice"],["quantity_on_hand","quantityOnHand"],["reorder_level","reorderLevel"]]});
  registerSimpleResource({path:"expenses",table:"expenses",key:"expenses",schema:expenseSchema,searchColumn:"description",columns:[["description","description"],["category","category"],["amount","amount"],["expense_date","expenseDate"],["vendor","vendor"]]});
  registerSimpleResource({path:"invoices",table:"invoices",key:"invoices",schema:invoiceSchema,searchColumn:"invoice_number",columns:[["customer_id","customerId"],["invoice_number","invoiceNumber"],["issue_date","issueDate"],["due_date","dueDate"],["currency","currency"],["subtotal","subtotal"],["tax","tax"],["notes","notes"]]});
  registerSimpleResource({path:"employees",table:"employees",key:"employees",schema:employeeSchema,searchColumn:"full_name",columns:[["full_name","fullName"],["email","email"],["job_title","jobTitle"],["department","department"],["employment_status","employmentStatus"],["start_date","startDate"]]});
  registerSimpleResource({path:"tickets",table:"support_tickets",key:"tickets",schema:ticketSchema,searchColumn:"subject",columns:[["customer_id","customerId"],["subject","subject"],["description","description"],["priority","priority"],["status","status"]]});
  registerSimpleResource({path:"campaigns",table:"marketing_campaigns",key:"campaigns",schema:campaignSchema,searchColumn:"name",columns:[["name","name"],["channel","channel"],["status","status"],["budget","budget"],["starts_at","startsAt"],["ends_at","endsAt"]]});

  app.post("/api/v1/organizations/:organizationId/products/:id/stock-adjustments", ...guard, parseId, async(req,res,next)=>{
    const parsed=z.object({quantityChange:z.number().int().min(-100000000).max(100000000).refine(v=>v!==0),reason:z.string().trim().min(1).max(240)}).strict().safeParse(req.body);
    if(validation(res,parsed))return;
    const client=await pool.connect();
    try{
      await client.query("BEGIN");
      const product=await client.query("SELECT quantity_on_hand FROM products WHERE id=$1 AND organization_id=$2 FOR UPDATE",[req.params.id,req.organizationId]);
      if(!product.rowCount){await client.query("ROLLBACK");return res.status(404).json({error:"product_not_found"});}
      const next=product.rows[0].quantity_on_hand+parsed.data.quantityChange;
      if(next<0){await client.query("ROLLBACK");return res.status(409).json({error:"insufficient_stock"});}
      const updated=await client.query("UPDATE products SET quantity_on_hand=$3,updated_at=now() WHERE id=$1 AND organization_id=$2 RETURNING *",[req.params.id,req.organizationId,next]);
      const movement=await client.query("INSERT INTO stock_movements (organization_id,product_id,quantity_change,reason,created_by) VALUES ($1,$2,$3,$4,$5) RETURNING *",[req.organizationId,req.params.id,parsed.data.quantityChange,parsed.data.reason,req.session.userId]);
      await client.query("INSERT INTO audit_events (organization_id,actor_user_id,action,entity_type,entity_id) VALUES ($1,$2,'stock.adjusted','product',$3)",[req.organizationId,req.session.userId,req.params.id]);
      await client.query("COMMIT");
      res.status(201).json({product:updated.rows[0],movement:movement.rows[0]});
    }catch(error){await client.query("ROLLBACK");next(error);}finally{client.release();}
  });
  app.post("/api/v1/organizations/:organizationId/invoices/:id/payments", ...guard, parseId, async(req,res,next)=>{
    const parsed=z.object({amount:z.number().positive().max(999999999),paymentDate:z.string().date().optional(),method:z.string().trim().min(1).max(40).default("other"),reference:z.string().max(120).default("")}).strict().safeParse(req.body);
    if(validation(res,parsed))return;
    const client=await pool.connect();
    try{
      await client.query("BEGIN");
      const invoice=await client.query("SELECT id,total,status FROM invoices WHERE id=$1 AND organization_id=$2 FOR UPDATE",[req.params.id,req.organizationId]);
      if(!invoice.rowCount){await client.query("ROLLBACK");return res.status(404).json({error:"invoice_not_found"});}
      if(["void","draft"].includes(invoice.rows[0].status)){await client.query("ROLLBACK");return res.status(409).json({error:"invoice_not_payable"});}
      const paid=await client.query("SELECT COALESCE(sum(amount),0) AS amount FROM invoice_payments WHERE invoice_id=$1 AND organization_id=$2",[req.params.id,req.organizationId]);
      const remaining=Number(invoice.rows[0].total)-Number(paid.rows[0].amount);
      if(parsed.data.amount>remaining){await client.query("ROLLBACK");return res.status(409).json({error:"payment_exceeds_balance",remaining});}
      const payment=await client.query("INSERT INTO invoice_payments (organization_id,invoice_id,amount,payment_date,method,reference,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *",[req.organizationId,req.params.id,parsed.data.amount,parsed.data.paymentDate||new Date().toISOString().slice(0,10),parsed.data.method,parsed.data.reference,req.session.userId]);
      const newPaid=Number(paid.rows[0].amount)+parsed.data.amount;
      const status=newPaid>=Number(invoice.rows[0].total)?"paid":"partially_paid";
      await client.query("UPDATE invoices SET status=$3,updated_at=now() WHERE id=$1 AND organization_id=$2",[req.params.id,req.organizationId,status]);
      await client.query("INSERT INTO audit_events (organization_id,actor_user_id,action,entity_type,entity_id) VALUES ($1,$2,'invoice.payment_recorded','invoice',$3)",[req.organizationId,req.session.userId,req.params.id]);
      await client.query("COMMIT");
      res.status(201).json({payment:payment.rows[0],paid:newPaid,balance:Number(invoice.rows[0].total)-newPaid,status});
    }catch(error){await client.query("ROLLBACK");next(error);}finally{client.release();}
  });
  app.get("/api/v1/organizations/:organizationId/invoices/:id/payments", ...guard, parseId, async(req,res,next)=>{
    try{
      const result=await pool.query("SELECT * FROM invoice_payments WHERE organization_id=$1 AND invoice_id=$2 ORDER BY payment_date DESC,created_at DESC",[req.organizationId,req.params.id]);
      res.json({payments:result.rows});
    }catch(error){next(error);}
  });
  app.get("/api/v1/organizations/:organizationId/reports/summary", ...guard, async(req,res,next)=>{
    try{
      const [customers,openTasks,products,lowStock,invoices,expenses,tickets]=await Promise.all([
        pool.query("SELECT count(*)::int AS count FROM customers WHERE organization_id=$1",[req.organizationId]),
        pool.query("SELECT count(*)::int AS count FROM tasks WHERE organization_id=$1 AND status NOT IN ('done','cancelled')",[req.organizationId]),
        pool.query("SELECT count(*)::int AS count FROM products WHERE organization_id=$1 AND is_active=true",[req.organizationId]),
        pool.query("SELECT count(*)::int AS count FROM products WHERE organization_id=$1 AND quantity_on_hand<=reorder_level AND is_active=true",[req.organizationId]),
        pool.query("SELECT COALESCE(sum(total),0) AS invoiced FROM invoices WHERE organization_id=$1 AND status<>'void'",[req.organizationId]),
        pool.query("SELECT COALESCE(sum(amount),0) AS expenses FROM expenses WHERE organization_id=$1 AND status<>'void'",[req.organizationId]),
        pool.query("SELECT count(*)::int AS count FROM support_tickets WHERE organization_id=$1 AND status IN ('open','in_progress','waiting')",[req.organizationId])
      ]);
      res.json({customers:customers.rows[0].count,openTasks:openTasks.rows[0].count,activeProducts:products.rows[0].count,lowStock:lowStock.rows[0].count,invoiced:Number(invoices.rows[0].invoiced),expenses:Number(expenses.rows[0].expenses),openTickets:tickets.rows[0].count});
    }catch(error){next(error);}
  });
}
