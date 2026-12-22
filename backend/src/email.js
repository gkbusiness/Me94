import { createHash, randomBytes } from "node:crypto";

export const hashAuthToken = token => createHash("sha256").update(token).digest("hex");
export const createAuthToken = () => randomBytes(32).toString("base64url");

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[char]));

export async function sendBusinessOSEmail({to,subject,text,actionUrl,actionLabel}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    if (process.env.NODE_ENV === "production") {
      const error = new Error("Email delivery is not configured.");
      error.code = "EMAIL_DELIVERY_NOT_CONFIGURED";
      throw error;
    }
    return { delivered:false, previewUrl:actionUrl || null };
  }
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#17251c">
    <h1 style="font-size:24px">BusinessOS</h1>
    <p style="line-height:1.7">${escapeHtml(text)}</p>
    <p><a href="${escapeHtml(actionUrl)}" style="display:inline-block;padding:13px 18px;background:#236b43;color:#fff;text-decoration:none;border-radius:8px">${escapeHtml(actionLabel)}</a></p>
    <p style="font-size:12px;color:#68766d">If you did not request this, you can ignore this email.</p>
  </div>`;
  let response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method:"POST",
      headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"},
      body:JSON.stringify({from,to:[to],subject,text:text+"\\n\\n"+actionUrl,html})
    });
  } catch {
    const error = new Error("Email delivery failed.");
    error.code = "EMAIL_DELIVERY_FAILED";
    throw error;
  }
  if (!response.ok) {
    const error = new Error("Email delivery failed.");
    error.code = "EMAIL_DELIVERY_FAILED";
    throw error;
  }
  return { delivered:true };
}

export async function issueAuthToken(pool,{userId,purpose,minutes=30}) {
  const token = createAuthToken();
  const tokenHash = hashAuthToken(token);
  await pool.query("UPDATE auth_action_tokens SET consumed_at=now() WHERE user_id=$1 AND purpose=$2 AND consumed_at IS NULL",[userId,purpose]);
  await pool.query(
    "INSERT INTO auth_action_tokens(user_id,purpose,token_hash,expires_at) VALUES($1,$2,$3,now()+($4 * interval '1 minute'))",
    [userId,purpose,tokenHash,minutes]
  );
  return token;
}

export function publicActionUrl(page,token) {
  const base = (process.env.PUBLIC_APP_URL || process.env.APP_ORIGIN || "").replace(/\/$/,"");
  const api = process.env.PUBLIC_API_URL || process.env.APP_ORIGIN || "";
  return base + "/" + page + "?token=" + encodeURIComponent(token) + "&api=" + encodeURIComponent(api);
}
