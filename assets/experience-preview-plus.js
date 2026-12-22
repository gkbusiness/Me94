"use strict";
(()=> {
 const $=(s,r=document)=>r.querySelector(s),pages=["Home","Services","About","Gallery","Pricing","FAQ","Reviews","Blog","Booking","Contact"];
 const looks=[["editorial","Editorial","Story-led typography and generous whitespace."],["luxury","Quiet Luxury","Restrained details and premium composition."],["minimal","Clean Minimal","Focused hierarchy and calm spacing."],["liquid","Liquid Glass","Translucent layers, soft light and glass surfaces."],["bento","Bento Grid","Modular cards and structured content."],["midnight","Midnight","A darker, high-contrast visual direction."]];
 let panel=null,tab="quality",presentation=false;
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 function quality(site){
  const checks=[["A clear page heading",!!$("h1",site)],["Images have alternative text",[...site.querySelectorAll("img")].every(i=>i.hasAttribute("alt"))],["Navigation has an accessible label",!!$("nav[aria-label]",site)],["Calls to action are available",site.querySelectorAll("button").length>0],["Expandable information is present",site.querySelectorAll("details").length>0],["Ten sample pages are available",pages.every(p=>[...document.querySelectorAll("#previewPageBar button")].some(b=>b.dataset.previewPage===p))]];
  const percent=Math.round(checks.filter(x=>x[1]).length/checks.length*100);
  return '<div class="ecpx-score"><strong>'+percent+'%</strong><span>Preview structure checklist</span></div><p class="ecpx-disclaimer">A local concept checklist only — not a live SEO, accessibility, speed or security audit.</p><ul class="ecpx-checks">'+checks.map(x=>'<li><i class="'+(x[1]?"is-ok":"")+'">'+(x[1]?"✓":"○")+'</i>'+esc(x[0])+'</li>').join("")+'</ul><div class="ecpx-meta"><span>'+site.querySelectorAll("img").length+' visual assets</span><span>'+site.querySelectorAll("button").length+' demo controls</span><span>'+site.querySelectorAll("h1,h2,h3").length+' headings</span></div>';
 }
 function markup(site){
  if(tab==="quality")return quality(site);
  if(tab==="compare")return '<p class="ecpx-intro">Compare visual directions for the same business. Choose one to apply it temporarily to the preview.</p><div class="ecpx-looks">'+looks.map(x=>'<button type="button" class="ecpx-look" data-apply-look="'+x[0]+'"><span class="ecpx-mini '+x[0]+'"><i></i><b></b><em></em><small></small></span><strong>'+x[1]+'</strong><small>'+x[2]+'</small><span class="ecpx-apply">Apply direction ↗</span></button>').join("")+'</div><p class="ecpx-disclaimer">Your selected category and original combination remain available. This is a temporary visual override.</p>';
  if(tab==="pages")return '<p class="ecpx-intro">Jump directly to any page in this category website.</p><div class="ecpx-page-map">'+pages.map((p,i)=>'<button type="button" data-jump-page="'+p+'"><span>'+String(i+1).padStart(2,"0")+'</span><b>'+p+'</b><i>↗</i></button>').join("")+'</div><p class="ecpx-disclaimer">Pages are sample concept content. External booking, contact and payment services are not connected.</p>';
  const buttons=site.querySelectorAll("button"),forms=site.querySelectorAll("form"),details=site.querySelectorAll("details");
  return '<div class="ecpx-interaction-grid"><article><b>'+[...buttons].filter(b=>b.dataset.previewPage).length+'</b><span>Page navigation controls</span></article><article><b>'+forms.length+'</b><span>Local sample forms</span></article><article><b>'+details.length+'</b><span>Expandable details</span></article><article><b>'+buttons.length+'</b><span>Interactive buttons</span></article></div><p class="ecpx-intro">Try navigation, FAQ accordions, gallery controls and sample forms directly. Form responses remain local and do not send messages or create bookings.</p><button type="button" class="ecpx-primary" data-run-check>Recheck preview controls</button><p class="ecpx-status" aria-live="polite">Controls are ready for a manual walkthrough.</p>';
 }
 function render(){
  const site=$("#sitePreview"),body=panel&&$(".ecpx-panel-body",panel);if(!site||!body)return;
  body.innerHTML=markup(site);
  body.querySelectorAll("[data-apply-look]").forEach(b=>b.addEventListener("click",()=>{
   const s=$("#sitePreview"),look=b.dataset.applyLook;s.dataset.style=look;s.dataset.layout=({editorial:"stacked",luxury:"immersive",minimal:"classic",liquid:"immersive",bento:"grid",midnight:"immersive"})[look]||"split";
   body.querySelectorAll("[data-apply-look]").forEach(x=>x.classList.toggle("is-selected",x===b));
   const note=$(".ecpx-disclaimer",body);if(note)note.textContent=look+" direction applied to this preview. Choose another direction at any time.";
  }));
  body.querySelectorAll("[data-jump-page]").forEach(b=>b.addEventListener("click",()=>[...document.querySelectorAll("#previewPageBar [data-preview-page]")].find(x=>x.dataset.previewPage===b.dataset.jumpPage)?.click()));
  const check=$("[data-run-check]",body);if(check)check.addEventListener("click",()=>{$(".ecpx-status",body).textContent="Rechecked: "+site.querySelectorAll("button").length+" buttons, "+site.querySelectorAll("img").length+" images and "+site.querySelectorAll("details").length+" expandable sections found. No external service was contacted.";});
 }
 function inject(){
  const root=$("#demoDetail"),head=$(".ec-preview-head",root),stage=$(".ec-preview-stage",root);if(!root||!$("#sitePreview")||!head||!stage||$("#ecPreviewPlusToolbar"))return;
  const toolbar=document.createElement("div");toolbar.id="ecPreviewPlusToolbar";toolbar.className="ecpx-toolbar";
  toolbar.innerHTML='<div><b>Preview workbench</b><span>Explore, compare and validate this concept</span></div><div class="ecpx-actions"><button type="button" data-tab="quality" aria-pressed="true">Quality checklist</button><button type="button" data-tab="compare" aria-pressed="false">Compare designs</button><button type="button" data-tab="pages" aria-pressed="false">Page map</button><button type="button" data-tab="interactions" aria-pressed="false">Test interactions</button><button type="button" data-presentation>Presentation mode ↗</button></div>';
  head.insertAdjacentElement("afterend",toolbar);panel=document.createElement("section");panel.id="ecPreviewPlusPanel";panel.className="ecpx-panel";panel.innerHTML='<div class="ecpx-panel-head"><div><span>BUSINESSOS / EXPERIENCE WORKBENCH</span><h3 id="ecpxPanelTitle">Preview quality checklist</h3></div><button type="button" data-refresh>Refresh</button></div><div class="ecpx-panel-body"></div>';stage.insertAdjacentElement("afterend",panel);
  toolbar.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{tab=b.dataset.tab;toolbar.querySelectorAll("[data-tab]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));$("#ecpxPanelTitle").textContent=({quality:"Preview quality checklist",compare:"Compare visual directions",pages:"Website page map",interactions:"Interaction test bench"})[tab];render();}));
  $("[data-presentation]",toolbar).addEventListener("click",()=>{presentation=!presentation;document.body.classList.toggle("ecpx-presentation",presentation);$("[data-presentation]",toolbar).textContent=presentation?"Exit presentation ×":"Presentation mode ↗";});
  $("[data-refresh]",panel).addEventListener("click",render);render();
 }
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&presentation){presentation=false;document.body.classList.remove("ecpx-presentation");const b=$("[data-presentation]");if(b)b.textContent="Presentation mode ↗";}});
 const start=()=>{inject();const root=$("#demoDetail");if(root)new MutationObserver(records=>{if(!$("#ecPreviewPlusToolbar"))inject();else if(records.some(r=>r.target.id==="sitePreview"||r.target.closest?.("#sitePreview"))&&panel&&!panel.hidden)render();}).observe(root,{childList:true,subtree:true});};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();