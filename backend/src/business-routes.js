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
}
