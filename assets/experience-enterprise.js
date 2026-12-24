/* BusinessOS Experience Center — accessible motion and navigation controller */
(()=>{"use strict";
const doc=document,body=doc.body,reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const header=doc.querySelector(".ec-header");
if(header&&!doc.querySelector(".ecx-scroll-progress")){const bar=doc.createElement("span");bar.className="ecx-scroll-progress";bar.setAttribute("aria-hidden","true");header.prepend(bar);}
const actions=doc.querySelector(".ec-header-actions");
if(actions&&!doc.getElementById("ecMotionToggle")){
 const toggle=doc.createElement("button");toggle.type="button";toggle.id="ecMotionToggle";toggle.className="ecx-motion-toggle";toggle.setAttribute("aria-pressed","false");toggle.textContent="Motion: on";
 toggle.addEventListener("click",()=>{const off=body.classList.toggle("ec-motion-off");toggle.setAttribute("aria-pressed",String(off));toggle.textContent=off?"Motion: off":"Motion: on";});
 actions.prepend(toggle);
}
const revealSelector=".ec-hero,.ec-proof-strip,.ec-section-head,.ec-category-heading,.ec-category-card,.ec-card,.ec-style-card,.ec-detail-top,.ec-photo-library,.ec-lab-intro,.ec-lab-card,.ec-decision-head,.ec-decision-item,.ec-decision-panel,.ec-support-card,.ec-combo,.ec-footer-inner";
let observer=null;
if(!reduce&&"IntersectionObserver"in window){
 observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("ecx-visible");observer.unobserve(entry.target);}}),{threshold:.08,rootMargin:"0px 0px -35px 0px"});
}
function reveal(root=doc){
 root.querySelectorAll(revealSelector).forEach((el,index)=>{
  if(el.classList.contains("ecx-reveal"))return;
  el.classList.add("ecx-reveal");
  el.style.setProperty("--ecx-delay",Math.min(index%6,5)*55+"ms");
  if(reduce||!observer)el.classList.add("ecx-visible");else observer.observe(el);
 });
}
reveal();
/* Mobile category repair: remove the desktop marquee wrappers on narrow screens.
   This keeps the original category buttons and click handlers, but makes them
   direct grid children so mobile layout cannot depend on display:contents. */
function repairMobileCategoryGrid(){
 const grid=doc.getElementById("businessCategoryGrid");
 if(!grid||body.dataset.ecView==="combinations"||body.dataset.ecView==="preview")return;
 if(!window.matchMedia||!window.matchMedia("(max-width:680px)").matches)return;
 /* Select only the first real category set; the second desktop set is a
    decorative marquee duplicate and must never be the mobile source. */
 let cards=[...grid.querySelectorAll(".ec-category-card")].filter(card=>!card.closest(".ec-category-set[aria-hidden='true']"));
 if(!cards.length){
  const set=grid.querySelector(".ec-category-set");
  if(set)cards=[...set.querySelectorAll(".ec-category-card")];
 }
 if(cards.length&&cards.some(card=>card.parentElement!==grid))grid.replaceChildren(...cards);
 grid.hidden=false;
 grid.removeAttribute("hidden");
 grid.classList.add("ec-category-mobile-grid");
 const force=(node,styles)=>Object.entries(styles).forEach(([key,value])=>node.style.setProperty(key,value,"important"));
 force(grid,{display:"grid","grid-template-columns":"repeat(2,minmax(0,1fr))",gap:"9px",width:"100%",height:"auto","min-height":"1px",overflow:"visible",position:"relative",visibility:"visible",opacity:"1",transform:"none",margin:"14px 0 22px",padding:"0"});
 /* Reveal the catalog branch too, in case a previous flow state left it hidden. */
 const catalog=doc.getElementById("catalog");
 if(catalog&&body.dataset.ecView!=="combinations"&&body.dataset.ecView!=="preview"){
  catalog.hidden=false;catalog.removeAttribute("hidden");
  const heading=catalog.querySelector(".ec-category-heading");
  if(heading){heading.hidden=false;heading.removeAttribute("hidden");force(heading,{display:"flex",visibility:"visible",opacity:"1",height:"auto","max-height":"none",overflow:"visible",color:"#183b2a"});}
  force(catalog,{display:"block",visibility:"visible",opacity:"1",height:"auto","max-height":"none",overflow:"visible",position:"relative",transform:"none"});
 }
 grid.querySelectorAll(".ec-category-card").forEach(card=>{
  if(observer)observer.unobserve(card);
  card.classList.add("ec-reveal","ec-revealed","ecx-reveal","ecx-visible");
  force(card,{display:"flex", "flex-direction":"column",opacity:"1",visibility:"visible",transform:"none",position:"relative",width:"100%","max-width":"100%","min-width":"0","min-height":"140px",height:"auto","flex-basis":"auto",margin:"0",padding:"0","box-sizing":"border-box",background:"#ffffff",color:"#183b2a","-webkit-text-fill-color":"#183b2a",border:"1px solid #dce8df","box-shadow":"0 4px 14px rgba(24,58,34,.08)",overflow:"visible"});
  const photo=card.querySelector(".ec-category-photo");
  if(photo)force(photo,{display:"block",width:"100%",height:"78px","min-height":"78px","flex-basis":"78px",overflow:"hidden",background:"linear-gradient(135deg,#e5efe8,#d5e4da)",opacity:"1",visibility:"visible"});
  const copy=card.querySelector(".ec-category-copy");
  if(copy)force(copy,{display:"block",width:"100%",visibility:"visible",opacity:"1",padding:"9px","box-sizing":"border-box",background:"#ffffff",color:"#183b2a","-webkit-text-fill-color":"#183b2a"});
  card.querySelectorAll("b,small,i").forEach(node=>force(node,{display:"block",visibility:"visible",opacity:"1",color:node.tagName==="SMALL"?"#65766b":"#183b2a","-webkit-text-fill-color":node.tagName==="SMALL"?"#65766b":"#183b2a",fontSize:node.tagName==="B"?"11px":"9px",lineHeight:"1.4"}));
  const img=card.querySelector("img");
  if(img)force(img,{display:"block",width:"100%",height:"100%","object-fit":"cover",visibility:"visible",opacity:"1"});
 });
}

repairMobileCategoryGrid();
window.addEventListener("resize",repairMobileCategoryGrid,{passive:true});
/* Re-apply after the core renderer, language updates, or late DOM mutations. */
const categoryGridNode=doc.getElementById("businessCategoryGrid");
if(categoryGridNode&&"MutationObserver"in window){
 let categoryRepairQueued=false;
 new MutationObserver(()=>{
  if(categoryRepairQueued)return;
  categoryRepairQueued=true;
  requestAnimationFrame(()=>{categoryRepairQueued=false;repairMobileCategoryGrid();});
 }).observe(categoryGridNode,{childList:true,subtree:true});
}
window.addEventListener("load",repairMobileCategoryGrid,{once:true});
["businessCategoryGrid","demoGrid","styleGrid","ecLabGrid"].forEach(id=>{
 const node=doc.getElementById(id);if(node&&"MutationObserver"in window)new MutationObserver(()=>reveal(node)).observe(node,{childList:true,subtree:true});
});
const sections=[...doc.querySelectorAll("main section[id]")];
const navLinks=[...doc.querySelectorAll(".ec-nav a[href^='#']")];
let sectionObserver=null;
if("IntersectionObserver"in window&&navLinks.length){
 sectionObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){navLinks.forEach(a=>a.classList.toggle("ecx-active",a.getAttribute("href")==="#"+entry.target.id));}});
 },{rootMargin:"-25% 0px -65% 0px",threshold:0});
 sections.forEach(s=>sectionObserver.observe(s));
}
let ticking=false;
function updateScroll(){
 if(ticking)return;ticking=true;
 requestAnimationFrame(()=>{
  const max=Math.max(1,doc.documentElement.scrollHeight-window.innerHeight);
  doc.documentElement.style.setProperty("--ecx-progress",Math.min(100,window.scrollY/max*100).toFixed(2)+"%");
  if(header)header.classList.toggle("ecx-scrolled",window.scrollY>12);
  ticking=false;
 });
}
window.addEventListener("scroll",updateScroll,{passive:true});window.addEventListener("resize",updateScroll,{passive:true});updateScroll();
})();