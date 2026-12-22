(()=>{"use strict";
const form=document.querySelector("form[data-action]");if(!form)return;
const message=form.querySelector(".form-message"),field=n=>form.elements.namedItem(n),params=new URLSearchParams(location.search);
if(field("apiBase"))field("apiBase").value=params.get("api")||localStorage.getItem("businessos.apiBase")||location.origin;
const say=t=>message.textContent=t;
const api=()=>String(field("apiBase")?.value||params.get("api")||localStorage.getItem("businessos.apiBase")||location.origin).trim().replace(/\/$/,"");
form.addEventListener("submit",async e=>{
 e.preventDefault();const base=api();
 if(!/^https:\/\//i.test(base)&&!/^http:\/\/localhost(?::\d+)?$/i.test(base)){say("Enter a secure HTTPS API URL.");return;}
 localStorage.setItem("businessos.apiBase",base);
 const action=form.dataset.action,button=form.querySelector("button");button.disabled=true;say("Please wait…");
 try{
  let path,body;
  if(action==="verify"){path="/api/v1/auth/verify-email";body={token:params.get("token")||""};}
  else if(action==="forgot"){path="/api/v1/auth/forgot-password";body={email:String(field("email").value||"").trim()};}
  else if(action==="reset"){
   if(String(field("password").value)!==String(field("confirm").value)){say("Passwords do not match.");return;}
   path="/api/v1/auth/reset-password";body={token:params.get("token")||"",password:String(field("password").value||"")};
  }else{
   if(String(field("password").value)!==String(field("confirm").value)){say("Passwords do not match.");return;}
   path="/api/v1/auth/staff-activate";body={token:params.get("token")||"",name:String(field("name").value||"").trim(),password:String(field("password").value||"")};
  }
  const response=await fetch(base+path,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const data=await response.json().catch(()=>({}));if(!response.ok)throw Error(data.error||"This request could not be completed.");
  say(data.message||(action==="verify"?"Email verified. You can now sign in after your business links your customer record.":action==="reset"?"Password updated. You can now sign in.":action==="staff-activate"?"Invitation accepted. Opening your Staff Workspace…":"If an active account exists, reset instructions will be sent."));
  if(data.developmentActionUrl){const link=document.createElement("a");link.href=data.developmentActionUrl;link.textContent="Open development email link";link.className="mode-button";message.append(document.createElement("br"),link);}
  if(action==="staff-activate")location.href="staff-workspace.html";
  if(action==="reset")setTimeout(()=>location.href="sign-in.html",1800);
 }catch(error){say(error.message);}finally{button.disabled=false;}
});
})();