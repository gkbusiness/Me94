(()=>{"use strict";
const form=document.querySelector("#orderForm"),panel=document.querySelector("#woCompassProgress");
if(!form||!panel)return;
const $=s=>document.querySelector(s);
const required=(selector)=>{const el=form.querySelector(selector);return !!el&&!!String(el.value||"").trim()&&el.checkValidity();};
function refresh(){
 const complete=[
  required('[name="businessName"]')&&required('[name="businessCategory"]'),
  required('[name="websiteGoal"]'),
  !!form.querySelector('[name="websitePlan"]:checked'),
  required('[name="customerName"]')&&required('[name="customerEmail"]')
 ];
 const count=complete.filter(Boolean).length,percent=Math.round(count/4*100);
 $("#woCompletionPercent").textContent=percent+"%";
 $("#woCompassProgressFill").style.width=percent+"%";
 panel.setAttribute("aria-valuenow",String(percent));
 complete.forEach((done,i)=>{
  const item=document.querySelector('[data-compass-step="'+i+'"]');
  if(item){item.classList.toggle("is-complete",done);item.classList.toggle("is-current",Number(document.querySelector("#stepLabel")?.textContent.match(/\d+/)?.[0]||1)-1===i);item.querySelector("i").textContent=done?"✓":"○";}
  const status=$("#woCompassStatus"+i);
  if(status)status.textContent=done?"Required details complete":["Business name and category","Website purpose and structure","Capabilities and package selection","Contact details and final review"][i];
 });
 const pages=form.querySelectorAll('[name="pages"]:checked').length;
 const features=form.querySelectorAll('[name="features"]:checked').length;
 const extras=form.querySelectorAll('[name="pricingExtras"]:checked').length;
 $("#woCompassCounts").textContent=pages+" pages · "+(features+extras)+" capabilities selected";
 const hints=["Start with your business name and category.","Choose the main goal your website should achieve.","Review the package and select only the features you need.","Add contact details and check the brief before sending."];
 $("#woCompassHint").textContent=complete.every(Boolean)?"Core details are filled. Review the complete brief before sending.":hints[complete.findIndex(x=>!x)];
}
form.addEventListener("input",refresh);
form.addEventListener("change",refresh);
const observer=new MutationObserver(refresh);
const label=$("#stepLabel");if(label)observer.observe(label,{childList:true,characterData:true,subtree:true});
refresh();
})();