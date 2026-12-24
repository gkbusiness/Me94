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
 const firstSet=grid.querySelector(".ec-category-set:not([aria-hidden='true'])");
 if(firstSet){
  const cards=[...firstSet.querySelectorAll(":scope > .ec-category-card")];
  if(cards.length)grid.replaceChildren(...cards);
 }
 grid.hidden=false;
 grid.style.setProperty("display","grid","important");
 grid.style.setProperty("grid-template-columns","repeat(2,minmax(0,1fr))","important");
 grid.style.setProperty("gap","9px","important");
 grid.querySelectorAll(".ec-category-card").forEach(card=>{
  if(observer)observer.unobserve(card);
  card.classList.add("ecx-reveal","ecx-visible");
  card.style.setProperty("display","flex","important");
  card.style.setProperty("opacity","1","important");
  card.style.setProperty("visibility","visible","important");
  card.style.setProperty("transform","none","important");
  card.style.setProperty("width","100%","important");
  card.style.setProperty("min-width","0","important");
  card.style.setProperty("flex-basis","auto","important");
 });
}
repairMobileCategoryGrid();
window.addEventListener("resize",repairMobileCategoryGrid,{passive:true});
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