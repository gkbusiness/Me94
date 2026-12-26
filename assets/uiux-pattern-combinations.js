/* Me94 UI/UX Pro Max pattern combinations — additive integration. */
(()=>{"use strict";
const DB=window.UIUXProMaxData;
if(!DB||window.__me94PatternCombos)return;
window.__me94PatternCombos=true;
const patterns=[
["Hero + Features + CTA","Hero > Value proposition > Key features > CTA > Footer"],
["Hero + Testimonials + CTA","Hero > Problem > Solution > Verified feedback area > CTA"],
["Product Demo + Features","Hero > Product preview > Feature breakdown > Comparison > CTA"],
["Minimal Single Column","Hero headline > Short description > Benefit bullets > CTA > Footer"],
["Funnel (3-Step Conversion)","Problem > Solution > Process > Next step"],
["Comparison Table + CTA","Hero > Problem > Comparison table > Pricing information > CTA"],
["Lead Magnet + Form","Benefit headline > Resource preview > Enquiry form > CTA"],
["Pricing Page + CTA","Pricing introduction > Package cards > Scope comparison > FAQ > CTA"],
["Video-First Hero","Hero visual > Key features > Benefits > CTA"],
["Scroll-Triggered Storytelling","Intro > Challenge > Approach > Outcome > CTA"],
["AI Personalization Landing","Personalised introduction > Relevant services > Tailored next steps"],
["Waitlist / Coming Soon","Introduction > Preview > Enquiry capture > Updates"],
["Comparison Table Focus","Problem statement > Comparison matrix > Feature details > CTA"],
["Pricing-Focused Landing","Value proposition > Packages > Scope comparison > FAQ > CTA"],
["App Store Style Landing","Hero > Product preview > Features > Feedback area > CTA"],
["FAQ / Documentation Landing","Search introduction > Topics > FAQ > Support CTA"],
["Immersive / Interactive Experience","Interactive introduction > Guided overview > Benefits > CTA"],
["Event / Conference Landing","Event introduction > Programme > Speakers / services > Registration enquiry"],
["Product Review / Ratings Focused","Product introduction > Rating information area > Details > CTA"],
["Community / Forum Landing","Community introduction > Topics > Member information > Join enquiry"],
["Before-After Transformation","Starting point > Transformation story > Process > Enquiry"],
["Marketplace / Directory","Search introduction > Categories > Featured listings > Enquiry"],
["Newsletter / Content First","Value proposition > Recent content > Subscription enquiry > About"],
["Webinar Registration","Topic introduction > Learning outcomes > Presenter information > Registration enquiry"],
["Enterprise Gateway","Mission > Solutions > Industries > Capabilities > Contact"],
["Portfolio Grid","Introduction > Project gallery > Approach > Contact"],
["Horizontal Scroll Journey","Introduction > Journey stages > Detail reveal > Footer"],
["Bento Grid Showcase","Hero > Feature grid > Detail cards > Specifications > CTA"],
["Interactive 3D Configurator","Configurator introduction > Options > Specifications > Enquiry"],
["AI-Driven Dynamic Landing","Prompt-style introduction > Result preview > Process > Value proposition"],
["Feature-Rich Showcase","Value proposition > Feature grid > Use cases > Proof area > CTA"],
["Hero-Centric Design","Full-width hero > Value proposition > Key benefit > CTA"],
["Trust & Authority + Conversion","Mission > Credentials area > Solution overview > CTA"],
["Real-Time / Operations Landing","Operations introduction > Service indicators > Process > CTA"],
/* Kept to the requested 34 page patterns; no extra pattern added. */
];
const looks=["editorial","luxury","minimal","corporate","bold","bento","swiss","glass","commerce","portfolio","studio","midnight"];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function palette(style,d){
 const raw=[style.primary,style.secondary,style.accent,style.css].join(" ");
 const hex=[...new Set((raw.match(/#[0-9a-f]{6}\b/ig)||[]).map(x=>x.toUpperCase()))];
 const dark=style.preferredMode==="dark"||/oled|cyberpunk|hud|retro-futurism/i.test(style.id||"");
 return {accent:hex[0]||d.accent||"#52735e",paper:dark?"#121A25":"#F7F8F5",ink:dark?"#F4F6F8":"#17211D",muted:dark?"#C2CBD5":"#66736B",line:dark?"#344253":"#E2E8E2",radius:/brutal/i.test(style.id||"")?"4px":"16px",dark};
}
const activeStyles=(DB.styles||[]).filter(s=>s.status==="active");
window.Me94UIUXPatternProvider=function(d){
 const out=[];
 activeStyles.forEach((style,si)=>{
  const p=palette(style,d);
  patterns.forEach((pattern,pi)=>{
   const look=looks[(si+pi)%looks.length];
   const profile={id:"v"+((si%44)+1),name:style.name,description:style.keywords||style.bestFor||"UI/UX Pro Max visual system",paper:p.paper,ink:p.ink,accent:p.accent,muted:p.muted,line:p.line,radius:p.radius,body:"Arial, sans-serif",display:"Georgia, serif",fontStyle:"modern",shadow:p.dark?"0 18px 38px #0006":"0 10px 26px #17211D16",imageFilter:"none",accentInk:p.dark?"#FFFFFF":"#17211D",ux:{style:style.id,pattern:pi,patternName:pattern[0],patternSections:pattern[1]}};
   const title=style.name+" · "+pattern[0];
   const key=look+"-ux-"+style.id+"-"+(pi+1);
   const v=[key,title,"UI/UX Pro Max style: "+style.name+" · Page pattern: "+pattern[0],look,"modern","editorial",profile];
   v.pattern=pi;v.uxStyle=style.id;out.push(v);
  });
 });
 return out;
};
function section(title,body,kind="standard"){return '<section class="me94-uxp-section me94-uxp-'+kind+'"><span class="me94-uxp-kicker">'+esc(kind==="hero"?"BUSINESS WEBSITE CONCEPT":"EXPLORE")+'</span><h2>'+esc(title)+'</h2>'+body+'</section>';}
function renderPattern(d,v){
 const ux=v&&v[6]&&v[6].ux;if(!ux)return;
 const site=document.getElementById("sitePreview");if(!site)return;
 const services=(d.services||[]),features=(d.features||[]);
 const cards=(items)=>'<div class="me94-uxp-grid">'+items.map((x,i)=>'<article><small>'+String(i+1).padStart(2,"0")+'</small><h3>'+esc(Array.isArray(x)?x[0]:x)+'</h3><p>'+esc(Array.isArray(x)?(x[1]||"Explore this service and ask the business for details."):"")+'</p></article>').join("")+'</div>';
 const hero='<div class="me94-uxp-hero"><span>'+esc(d.name)+'</span><h1>'+esc(d.hero||d.name)+'</h1><p>'+esc(d.intro||d.tag||"Explore services and learn more.")+'</p><a href="website-orders.html">Discuss this website ↗</a></div>';
 const serviceSection=section("Explore our services",cards(services),"services");
 const featureSection=section("How this business can help",cards(features),"features");
 const processSection=section("A clear way to get started",'<ol class="me94-uxp-steps"><li>Explore the services and information.</li><li>Choose what best matches your requirement.</li><li>Send an enquiry to discuss the details.</li></ol>',"process");
 const faqSection=section("Questions and next steps",'<details><summary>How can I get more information?</summary><p>Use the enquiry link to discuss your requirements directly with the business.</p></details><details><summary>Can the services be customised?</summary><p>Ask the business to confirm available options and scope.</p></details>',"faq");
 const cta=section("Let’s discuss what you need",'<p>Share your requirement and the business can help you understand the next step.</p><a href="website-orders.html">Make an enquiry ↗</a>',"cta");
 const pattern=ux.pattern;
 let body;
 switch(pattern){
  case 3: body=hero+section("Key benefits",'<ul><li>'+esc(services[0]?.[0]||"Clear service information")+'</li><li>'+esc(services[1]?.[0]||"Helpful guidance")+'</li><li>'+esc(services[2]?.[0]||"A clear enquiry path")+'</li></ul>',"benefits")+cta;break;
  case 5: case 12: body=hero+section("Compare the available services",'<div class="me94-uxp-table">'+services.map(s=>'<div><b>'+esc(s[0])+'</b><span>'+esc(s[1])+'</span></div>').join("")+'</div>',"comparison")+cta;break;
  case 7: case 13: body=hero+section("Packages and service scope",cards(services),"pricing")+faqSection+cta;break;
  case 15: body=hero+section("Find an answer",'<input type="search" placeholder="Search information" aria-label="Search information"><div class="me94-uxp-faq">'+faqSection+'</div>',"documentation")+cta;break;
  case 17: case 23: body=hero+serviceSection+featureSection+cta;break;
  case 25: case 26: body=hero+section("Discover the details",cards(services.concat(features)),"bento")+cta;break;
  case 31: case 32: body=hero+section("What to expect",cards(features),"trust")+serviceSection+cta;break;
  default: body=hero+serviceSection+featureSection+processSection+faqSection+cta;
 }
 const dark=profile.paper==="#121A25";const styleVars="--site-accent:"+esc(profile.accent)+";--site-ink:"+esc(profile.ink)+";--site-muted:"+esc(profile.muted)+";--site-line:"+esc(profile.line)+";--site-soft:"+esc(profile.paper)+";--site-radius:"+esc(profile.radius)+";--site-accent-ink:"+esc(profile.accentInk)+";--uipx-surface:"+(dark?"#1C2735":"#FFFFFF")+";--uipx-shadow:"+esc(profile.shadow)+";--uipx-hero-bg:"+esc(profile.paper)+";";
 site.innerHTML='<div class="ec-preview-page me94-uxp-preview me94-uxp-pattern-'+pattern+'" style="'+styleVars+'" data-me94-pattern="'+pattern+'" data-me94-uipx-style="'+esc(ux.style)+'" data-me94-pattern-name="'+esc(ux.patternName)+'">'+body+'</div>';
 site.dataset.uipxStyle=ux.style;
 site.dataset.me94Pattern=String(pattern);
 const reveal=site.querySelector("[data-uxp-reveal]");if(reveal)reveal.addEventListener("click",()=>{const copy=site.querySelector("[data-uxp-reveal-copy]");if(copy)copy.hidden=!copy.hidden;});
 const search=site.querySelector(".me94-uxp-search");if(search)search.addEventListener("input",()=>{const q=search.value.toLowerCase().trim();site.querySelectorAll(".me94-uxp-faq details,.me94-uxp-grid article,.me94-uxp-list li").forEach(item=>{item.hidden=!!q&&!item.textContent.toLowerCase().includes(q);});});
}
window.addEventListener("me94:variant-opened",e=>{const d=e.detail&&e.detail.category,v=e.detail&&e.detail.variant;if(d&&v)renderPattern(d,v);});
const css='.me94-uxp-preview{display:grid;gap:18px;padding:clamp(16px,3vw,34px);color:var(--site-ink,#17211d);font-family:var(--site-body,Arial,sans-serif);background:var(--site-soft,#f7f8f5)}.me94-uxp-section{padding:clamp(18px,3vw,32px);border:1px solid var(--site-line,#e2e8e2);border-radius:var(--site-radius,16px);background:var(--uipx-surface,#fff);box-shadow:var(--uipx-shadow,0 10px 26px #17211d12)}.me94-uxp-kicker{font-size:11px;letter-spacing:.14em;font-weight:700;color:var(--site-muted)}.me94-uxp-section h2{font-size:clamp(22px,3vw,34px);margin:10px 0 18px}.me94-uxp-hero{padding:clamp(24px,5vw,60px);border-radius:var(--site-radius,16px);background:var(--uipx-hero-bg,var(--site-soft,#f2f4f0));color:var(--site-ink);border:1px solid var(--site-line)}.me94-uxp-hero h1{font-size:clamp(30px,5vw,58px);line-height:1.05;max-width:850px}.me94-uxp-hero p{max-width:680px;line-height:1.7}.me94-uxp-preview a{display:inline-flex;margin-top:12px;padding:12px 18px;border-radius:var(--site-radius,16px);background:var(--site-accent,#52735e);color:var(--site-accent-ink,#fff);text-decoration:none;font-weight:700}.me94-uxp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.me94-uxp-grid article{padding:18px;border:1px solid var(--site-line);border-radius:var(--site-radius);background:var(--site-soft)}.me94-uxp-grid h3{margin:8px 0}.me94-uxp-grid p,.me94-uxp-steps{line-height:1.65;color:var(--site-muted)}.me94-uxp-steps li{padding:8px}.me94-uxp-table>div{display:grid;grid-template-columns:minmax(130px,1fr) 2fr;gap:12px;padding:12px;border-bottom:1px solid var(--site-line)}.me94-uxp-faq details{padding:12px;border-bottom:1px solid var(--site-line)}@media(max-width:600px){.me94-uxp-table>div{grid-template-columns:1fr}}';
document.head.insertAdjacentHTML("beforeend","<style>"+css+"</style>");
})();