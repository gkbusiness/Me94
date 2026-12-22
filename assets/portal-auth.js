(()=>{"use strict";
const root=document.querySelector("[data-portal]");if(!root)return;
const portal=root.dataset.portal,form=document.querySelector("#portalForm"),message=document.querySelector(".form-message"),toggle=document.querySelector("[data-toggle-register]");
let registering=false;
const field=n=>form.elements.namedItem(n);
const say=t=>{message.textContent=t;};
const apiBase=()=>String(field("apiBase")?.value||localStorage.getItem("businessos.apiBase")||location.origin).trim().replace(/\/$/,"");
if(field("apiBase"))field("apiBase").value=localStorage.getItem("businessos.apiBase")||location.origin;
if(toggle)toggle.addEventListener("click",()=>{
 registering=!registering;root.querySelector(".register-fields").hidden=!registering;
 if(field("name"))field("name").required=registering;
 field("password").autocomplete=registering?"new-password":"current-password";
 toggle.textContent=registering?"Back to sign in":"Create customer account";
 form.querySelector(".submit-button").firstChild.textContent=registering?"Create customer account ":"Sign in to Customer Workspace ";
 say(registering?"Your email must be verified and a business must link your customer record before workspace data is available.":"");
});
form.addEventListener("submit",async e=>{
 e.preventDefault();const api=apiBase();
 if(!/^https:\/\//i.test(api)&&!/^http:\/\/localhost(?::\d+)?$/i.test(api)){say("Enter a secure HTTPS API URL (localhost is allowed for development).");return;}
 localStorage.setItem("businessos.apiBase",api);
 const button=form.querySelector(".submit-button");button.disabled=true;say(registering?"Creating your customer account…":"Verifying access…");
 try{
  if(portal==="customer"&&registering){
   const response=await fetch(api+"/api/v1/auth/customer-register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:String(field("name").value||"").trim(),email:String(field("email").value||"").trim(),password:String(field("password").value||"")})});
   const data=await response.json().catch(()=>({}));if(!response.ok)throw Error(data.error||"Registration could not be completed.");
   say(data.message||"Check your email for a verification link.");
   if(data.developmentActionUrl){const link=document.createElement("a");link.href=data.developmentActionUrl;link.textContent="Open development verification link";link.className="mode-button";message.append(document.createElement("br"),link);}
   return;
  }
  const response=await fetch(api+"/api/v1/auth/portal-login",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({portal,email:String(field("email").value||"").trim(),password:String(field("password").value||"")})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok){const errors={invalid_credentials:"Email or password is incorrect.",owner_portal_required:"This account does not have Owner access.",staff_portal_required:"This account does not have Staff access.",platform_operator_required:"This account is not authorised as a platform administrator.",platform_operator_access_not_configured:"Admin access has not been configured by the platform operator.",customer_invitation_required:"Verify your email and ask the business to link your customer record.",email_not_verified:"Please verify your email using the link we sent you.",invalid_input:"Please check the information entered."};throw Error(errors[data.error]||data.error||"Sign in could not be completed.");}
  say("Access verified. Opening your workspace…");location.href=portal==="owner"?"app.html":portal==="admin"?"admin-control-center.html":portal==="staff"?"staff-workspace.html":"customer-workspace.html";
 }catch(error){say(error.message);}finally{button.disabled=false;}
});
})();