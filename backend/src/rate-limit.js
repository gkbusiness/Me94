import { createHash } from "node:crypto";

export function createPostgresAuthLimiter(pool,{limit=20,windowSeconds=60}={}) {
  let cleanupCounter=0;
  return async function postgresAuthLimiter(req,res,next) {
    try {
      const identity=String(req.ip||req.socket?.remoteAddress||"unknown");
      const keys=[identity+"|"+req.path];
      const email=String(req.body?.email||"").trim().toLowerCase();
      if(email)keys.push("email|"+req.path+"|"+email);
      for(const rawKey of keys) {
        const key=createHash("sha256").update(rawKey).digest("hex");
        const result=await pool.query(
          "INSERT INTO auth_rate_limits(key_hash,window_start,hits,expires_at) VALUES($1,date_trunc('minute',now()),1,now()+interval '2 minutes') ON CONFLICT(key_hash,window_start) DO UPDATE SET hits=auth_rate_limits.hits+1,expires_at=EXCLUDED.expires_at RETURNING hits",
          [key]
        );
        if(Number(result.rows[0].hits)>limit) {
          res.set("Retry-After",String(windowSeconds));
          return res.status(429).json({error:"too_many_requests",message:"Too many attempts. Please wait and try again."});
        }
      }
      cleanupCounter++;
      if(cleanupCounter%100===0) {
        pool.query("DELETE FROM auth_rate_limits WHERE expires_at<now()").catch(()=>{});
        pool.query("DELETE FROM auth_action_tokens WHERE expires_at<now()-interval '7 days' OR consumed_at<now()-interval '7 days'").catch(()=>{});
      }
      next();
    } catch(error){next(error);}
  };
}
