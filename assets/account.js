(() => {
  "use strict";
  const $ = (s, r=document) => r.querySelector(s);
  const baseKey = "businessos.apiBase";
  const orgKey = "businessos.organizationId";
  const base = () => (localStorage.getItem(baseKey) || "").replace(/\/$/, "");
  const request = async (path, options={}) => {
    if (!base()) throw new Error("Enter your hosted API URL first.");
    const response = await fetch(base()+path,{...options,credentials:"include",headers:{"Content-Type":"application/json",...(options.headers||{})}});
    if (!response.ok) { const body=await response.json().catch(()=>({})); throw new Error(body.error || "Request failed ("+response.status+")"); }
    return response.status===204 ? null : response.json();
  };
  const button=document.createElement("button");
  button.className="icon-button";button.type="button";button.id="accountButton";button.textContent="Sign in";
  $(".topbar-actions").insertBefore(button,$(".avatar"));
  const dialog=document.createElement("dialog");
  dialog.id="accountDialog";dialog.className="modal";
  dialog.innerHTML='<form id="accountForm"><div class="modal-heading"><h2>BusinessOS account</h2><button class="icon-button" type="button" id="accountClose" aria-label="Close">×</button></div><p class="muted" id="accountMessage">Connect your hosted API to use a real account.</p><label><span>API base URL</span><input name="apiBase" type="url" placeholder="https://api.yourdomain.com" required></label><label><span>Full name (registration)</span><input name="name" autocomplete="name"></label><label><span>Workspace name (registration)</span><input name="organizationName"></label><label><span>Email</span><input name="email" type="email" autocomplete="email" required></label><label><span>Password</span><input name="password" type="password" autocomplete="current-password" required></label><label id="organizationPicker" hidden><span>Active workspace</span><select name="organizationId"></select></label><div class="modal-actions"><button class="secondary-button" type="button" id="accountLogout">Sign out</button><button class="secondary-button" type="submit" value="login" name="mode">Sign in</button><button class="primary-button" type="submit" value="register" name="mode">Create workspace</button></div></form>';
  const publicOwnerRegistration=dialog.querySelector('button[name="mode"][value="register"]');
  if(publicOwnerRegistration){publicOwnerRegistration.hidden=true;publicOwnerRegistration.disabled=true;}
  dialog.querySelectorAll('input[name="name"],input[name="organizationName"]').forEach(input=>input.closest("label").hidden=true);
  document.body.append(dialog);
  const message=(text)=>{$("#accountMessage").textContent=text;};
  const showError=(error)=>message(error.message || String(error));
  async function sync(){
    if(!base())return;
    try{
      const me=await request("/api/v1/me");
      const orgs=me.organizations||[];
      let orgId=localStorage.getItem(orgKey);
      if(!orgs.some(o=>o.id===orgId))orgId=orgs[0]?.id||"";
      if(orgId)localStorage.setItem(orgKey,orgId);
      $("#organizationPicker").hidden=orgs.length<2;
      $("select[name=organizationId]").innerHTML=orgs.map(o=>'<option value="'+o.id+'">'+o.name.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))+' · '+o.role+'</option>').join("");
      $("select[name=organizationId]").value=orgId;
      button.textContent=me.user.name.split(" ")[0];
      const active=orgs.find(o=>o.id===orgId);
      if(active){
        const workspaceName=document.querySelector(".workspace-switch strong");
        const workspaceIcon=document.querySelector(".workspace-switch-icon");
        if(workspaceName)workspaceName.textContent=active.name;
        if(workspaceIcon)workspaceIcon.textContent=active.name.slice(0,1).toUpperCase();
      }
      const demoPill=document.querySelector(".demo-pill");
      if(demoPill)demoPill.hidden=true;
      const notice=document.querySelector(".notice");
      if(notice)notice.textContent="Connected workspace · "+me.user.email;
      window.dispatchEvent(new CustomEvent("businessos:authenticated",{detail:{organizationId:orgId,user:me.user}}));
      message("Signed in as "+me.user.email+". "+orgs.length+" workspace(s) available.");
    }catch(error){button.textContent="Sign in";message("Not signed in. "+error.message);}
  }
  button.addEventListener("click",()=>{dialog.showModal();$("input[name=apiBase]").value=base() || location.origin;sync();});
  $("#accountClose").addEventListener("click",()=>dialog.close());
  $("select[name=organizationId]").addEventListener("change",e=>{localStorage.setItem(orgKey,e.target.value);message("Workspace changed. Reloading workspace data…");location.reload();});
  $("#accountForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const form=new FormData(e.currentTarget), mode=e.submitter?.value||"login";
    const apiBase=String(form.get("apiBase")||"").trim().replace(/\/$/,"");
    if(!/^https?:\/\//i.test(apiBase)){message("Enter a valid HTTPS API URL.");return;}
    localStorage.setItem(baseKey,apiBase);
    const body=mode==="register"
      ? {name:String(form.get("name")||""),email:String(form.get("email")||""),password:String(form.get("password")||""),organizationName:String(form.get("organizationName")||"")}
      : {email:String(form.get("email")||""),password:String(form.get("password")||"")};
    try{
      await request("/api/v1/auth/"+mode,{method:"POST",body:JSON.stringify(body)});
      await sync();
      const me=await request("/api/v1/me");
      if(me.organizations?.[0])localStorage.setItem(orgKey,me.organizations[0].id);
      message("Account connected. Reloading…");location.reload();
    }catch(error){showError(error);}
  });
  $("#accountLogout").addEventListener("click",async()=>{
    try{await request("/api/v1/auth/logout",{method:"POST",body:"{}"});}catch(error){showError(error);return;}
    localStorage.removeItem(orgKey);button.textContent="Sign in";message("Signed out.");
  });
  sync();
})();