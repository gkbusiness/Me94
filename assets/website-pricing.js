(()=>{"use strict";
const root=document.querySelector("#websitePricing");if(!root)return;
const saved=(()=>{try{return JSON.parse(localStorage.getItem("me94-owner-pricing")||"{}")}catch{return {}}})();
const legacyPlans={Essential:4999,Business:9999,Growth:19999,Professional:39999,Enterprise:79999},currentPlans={Essential:1999,Business:3999,Growth:6999,Professional:11999,Enterprise:24999};
if(saved.plans&&typeof saved.plans==="object")for(const [name,oldPrice] of Object.entries(legacyPlans)){if(Number(saved.plans[name])===oldPrice)saved.plans[name]=currentPlans[name];}
const apply=(selector,key)=>{root.querySelectorAll(selector).forEach(node=>{if(saved[key]&&saved[key][node.value]!=null){node.dataset.price=String(saved[key][node.value]);const strong=node.closest("label")?.querySelector("strong");if(strong)strong.textContent=(selector.includes("domainExtension")?"₹"+Number(saved[key][node.value]).toLocaleString("en-IN")+"/yr*":"+"+("₹"+Number(saved[key][node.value]).toLocaleString("en-IN"))+(node.value.includes("maintenance")?"/mo":""));const planPrice=node.closest(".wo-plan-card")?.querySelector(":scope > strong");if(planPrice)planPrice.textContent="₹"+Number(saved[key][node.value]).toLocaleString("en-IN")+(node.value==="Enterprise"?"+":"");}})};
apply('input[name="websitePlan"]',"plans");apply('input[name="pricingExtras"]',"extras");apply('input[name="domainExtension"]',"domains");
const $=s=>root.querySelector(s),money=n=>"₹"+Number(n||0).toLocaleString("en-IN");
const safeText=(node,value)=>{if(node)node.textContent=value;};
function update(){
 const plan=root.querySelector('input[name="websitePlan"]:checked');
 const extras=[...root.querySelectorAll('input[name="pricingExtras"]:checked')];
 const domain=root.querySelector('input[name="domainExtension"]:checked');
 const base=Number(plan?.dataset.price||0);
 const extraTotal=extras.reduce((n,x)=>n+Number(x.dataset.price||0),0);
 const domainCost=Number(domain?.dataset.price||0);
 const githubPages=!!$('[name="githubPagesHosting"]')?.checked;
 const total=base+extraTotal;
 const names=extras.map(x=>x.value+" ("+money(x.dataset.price)+")");
 safeText($("#woEstimateTotal"),money(total));
 safeText($("#woEstimateBreakdown"),(plan?.value||"No package")+" · Add-ons "+money(extraTotal)+" · Domain "+money(domainCost)+"/year extra");
 const fields={"[name=\"packageEstimate\"]":base,"[name=\"pricingExtrasSummary\"]":names.join(", "),"[name=\"domainEstimate\"]":domainCost,"[name=\"totalEstimate\"]":total};
 Object.entries(fields).forEach(([selector,value])=>{const node=$(selector);if(node)node.value=String(value);});
 root.querySelectorAll(".wo-plan-card").forEach(c=>c.classList.toggle("is-selected",!!c.querySelector("input:checked")));
 safeText($("#woMetricPackage"),plan?.value||"Not selected");
 safeText($("#woMetricBase"),money(base)+" one-time");
 safeText($("#woMetricExtras"),extras.length+" selected");
 safeText($("#woMetricExtraCost"),money(extraTotal)+" additional");
 safeText($("#woMetricDomain"),domain?.value||"Not selected");
 safeText($("#woMetricDomainCost"),money(domainCost)+" / year"+(githubPages?" · optional custom domain":""));
 const name=$('[name="preferredDomain"]')?.value.trim()||"yourbrand";
 safeText($("#woDomainPreview"),githubPages?"username.github.io/project":name+(domain?.value||""));
 safeText($("#woSelectionNote"),githubPages?"GitHub Pages hosting is free for eligible static sites. "+(domain?.value?("Optional custom domain: "+domain.value+" · "+money(domainCost)+"/year. "):"")+"See the usage restrictions before choosing it.":(extras.length?extras.length+" add-on(s) selected. Domain registration and renewal remain separate.":"Choose add-ons above if your project needs more capabilities."));

}
root.addEventListener("change",update);
const domainName=$('[name="preferredDomain"]');
if(domainName)domainName.addEventListener("input",()=>{const clean=domainName.value.toLowerCase().replace(/[^a-z0-9-]/g,"").replace(/--+/g,"-").replace(/^-+|-+$/g,"").slice(0,63);if(domainName.value!==clean)domainName.value=clean;update();});
root.querySelectorAll('input[name="websitePlan"],input[name="domainExtension"],input[name="pricingExtras"]').forEach(input=>input.addEventListener("change",update));
update();
})();