(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const selected=new Map();
let pendingRequest="";
const safe=(v)=>String(v||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function refreshTray(store){
 const tray=$("[data-real-store-tray]",store);if(!tray)return;
 const entries=[...selected.values()];
 tray.innerHTML='<div class="ec-real-tray-copy"><span>YOUR ENQUIRY SHORTLIST</span><b>'+entries.length+' selected '+(entries.length===1?'item':'items')+'</b><small>Choose the services or options you want the business to discuss.</small></div><div class="ec-real-tray-items">'+(entries.length?entries.map(x=>'<span>'+safe(x.name)+' <button type="button" data-remove-shortlist="'+safe(x.key)+'" aria-label="Remove '+safe(x.name)+'">×</button></span>').join(''):'<span class="ec-real-tray-empty">Your shortlist is empty. Add an option to start.</span>')+'</div><div class="ec-real-tray-actions"><button type="button" data-clear-shortlist '+(!entries.length?'disabled':'')+'>Clear</button><button type="button" class="ec-real-review-request" data-review-request '+(!entries.length?'disabled':'')+'>Review enquiry ↗</button></div>';
}
function enhance(store){
 if(store.dataset.realExperienceReady==="true")return;
 store.dataset.realExperienceReady="true";
 const cards=$$(".ec10-retail-product",store);
 if(!cards.length)return;
 const toolbar=document.createElement("div");
 toolbar.className="ec-real-catalog-toolbar";
 toolbar.innerHTML='<label><span>FIND AN OPTION</span><input type="search" data-real-search placeholder="Search services, products or packages…" aria-label="Search catalogue options"></label><label><span>SORT OPTIONS</span><select data-real-sort><option value="default">Recommended</option><option value="az">Name: A to Z</option></select></label><span class="ec-real-result-count" data-real-count>'+cards.length+' options</span>';
 const trust=$(".ec10-commerce-trust-strip",store);
 (trust||store.firstElementChild).insertAdjacentElement("afterend",toolbar);
 const tray=document.createElement("section");tray.className="ec-real-enquiry-tray";tray.setAttribute("aria-live","polite");tray.setAttribute("data-real-store-tray","");
 toolbar.insertAdjacentElement("afterend",tray);
 cards.forEach((card,index)=>{
  const body=$(".ec10-retail-product-body",card);
  const title=$("h3",card)?.textContent.trim()||("Option "+(index+1));
  const action=$("button[data-preview-page]",card);
  if(action){action.dataset.addToEnquiry="";action.dataset.itemName=title;action.textContent="Add to enquiry +";action.classList.add("ec-real-add-button");}
  const compare=document.createElement("button");compare.type="button";compare.className="ec-real-compare-toggle";compare.dataset.compareItem=title;compare.setAttribute("aria-pressed","false");compare.textContent="Add to compare";
  if(body&&action)action.insertAdjacentElement("beforebegin",compare);
  card.dataset.realSearch=(title+" "+(card.textContent||"")).toLowerCase();
 });
 refreshTray(store);
}
function allStores(){["#sitePreview","#ecLiveClone"].forEach(selector=>{const root=$(selector);if(root)$(".ec10-category-customer-commerce",root).forEach(enhance);});}
function filterStore(store){
 const q=($("[data-real-search]",store)?.value||"").trim().toLowerCase();
 const sort=$("[data-real-sort]",store)?.value||"default";
 const cards=$$(".ec10-retail-product",store);
 cards.forEach(card=>card.hidden=!!q&&!card.dataset.realSearch.includes(q));
 if(sort==="az"){const grid=$(".ec10-retail-product-grid",store);if(grid)cards.slice().sort((a,b)=>$("h3",a).textContent.localeCompare($("h3",b).textContent)).forEach(card=>grid.appendChild(card));}
 const visible=cards.filter(c=>!c.hidden).length;const count=$("[data-real-count]",store);if(count)count.textContent=visible+" options";
}
function draftRequest(){
 const names=[...selected.values()].map(x=>"• "+x.name).join("\\n");
 pendingRequest="Website enquiry shortlist:\\n"+names+"\\n\\nPlease confirm current pricing, availability, inclusions and next steps.";
 const root=$("#ecLiveClone")||$("#sitePreview");
 const contact=root?.querySelector('[data-page="contact"],[data-preview-page="Contact"]');
 if(contact)contact.click();
 setTimeout(()=>fillRequest(),180);
}
function fillRequest(){
 if(!pendingRequest)return;
 const form=$("#ecLiveClone #ecLiveSampleForm")||$("#sitePreview #previewContactForm");
 if(!form){pendingRequest="";return;}
 const field=$('textarea[name="message"]',form)||$("textarea",form);if(field){field.value=(field.value?field.value+"\n\n":"")+pendingRequest;field.dispatchEvent(new Event("input",{bubbles:true}));pendingRequest="";}
 const status=form.querySelector(".ec-live-form-feedback")||$("#previewContactStatus");if(status)status.textContent="Your selected options have been added to this sample enquiry. Review the details before submitting.";
}
document.addEventListener("input",e=>{if(e.target.matches("[data-real-search]"))filterStore(e.target.closest(".ec10-category-customer-commerce"));});
document.addEventListener("change",e=>{if(e.target.matches("[data-real-sort]"))filterStore(e.target.closest(".ec10-category-customer-commerce"));});
document.addEventListener("click",e=>{
 const add=e.target.closest("[data-add-to-enquiry]");
 if(add){const store=add.closest(".ec10-category-customer-commerce"),key=add.dataset.itemName;if(!store)return;
  if(selected.has(key)){selected.delete(key);add.textContent="Add to enquiry +";add.classList.remove("is-added");}
  else{selected.set(key,{key,name:key});add.textContent="Added to enquiry ✓";add.classList.add("is-added");}
  refreshTray(store);return;
 }
 const compare=e.target.closest("[data-compare-item]");
 if(compare){const on=compare.getAttribute("aria-pressed")!=="true";compare.setAttribute("aria-pressed",String(on));compare.textContent=on?"Added to compare ✓":"Add to compare";compare.classList.toggle("is-selected",on);const card=compare.closest(".ec10-retail-product");if(card)card.classList.toggle("is-compared",on);return;}
 const remove=e.target.closest("[data-remove-shortlist]");
 if(remove){selected.delete(remove.dataset.removeShortlist);const store=remove.closest(".ec10-category-customer-commerce");if(store){$$("[data-add-to-enquiry]",store).forEach(b=>{if(b.dataset.itemName===remove.dataset.removeShortlist){b.textContent="Add to enquiry +";b.classList.remove("is-added");}});refreshTray(store);}return;}
 const clear=e.target.closest("[data-clear-shortlist]");
 if(clear){selected.clear();const store=clear.closest(".ec10-category-customer-commerce");if(store){$$("[data-add-to-enquiry]",store).forEach(b=>{b.textContent="Add to enquiry +";b.classList.remove("is-added");});refreshTray(store);}return;}
 if(e.target.closest("[data-review-request]")){draftRequest();return;}
});
const observedRoots=["#sitePreview","#ecLiveClone"].map(selector=>$(selector)).filter(Boolean);
observedRoots.forEach(root=>new MutationObserver(()=>{allStores();fillRequest();}).observe(root,{childList:true,subtree:true}));
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",allStores);else allStores();
window.addEventListener("businessos:language-change",()=>setTimeout(allStores,0));
})();