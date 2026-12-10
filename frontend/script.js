const fit=()=>document.documentElement.style.setProperty("--s",Math.min(innerWidth/390,innerHeight/844));
const show=id=>document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("on",s.id===id));
document.addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b) return;
  const label=b.getAttribute("aria-label")||b.textContent.trim();
  const now=document.querySelector(".screen.on").id;
  const to={"Home":"Main","Ask":"Ask","Scan":"Scan","Ask by voice":"Ask",
    "My Crop":now==="Timeline"?"Recommend":"Timeline"}[label];
  if(to) show(to);
});
addEventListener("resize",fit); fit(); show("Main");

// Ask screen demo: replace the timers with real microphone and /api/chat calls
const $=id=>document.getElementById(id);
const wave=$("wave"), mic=$("mic");
const cards=[...$("Ask").querySelectorAll("div")];
const asked=cards.find(d=>d.textContent==="You asked").nextElementSibling;
const verdict=cards.find(d=>d.textContent==="Not today.");
const detail=verdict.nextElementSibling;
const sample=[asked.textContent,verdict.textContent,detail.textContent];
let timer;
const write=(q,v,d)=>{asked.textContent=q;verdict.textContent=v;detail.textContent=d;};
function state(name){
  clearTimeout(timer);
  wave.dataset.state=name;
  mic.textContent={idle:"Tap to speak",listening:"Tap to stop",thinking:"Please wait",speaking:"Stop"}[name];
  mic.disabled=name==="thinking";
}
function reply(answer){
  state("thinking");
  timer=setTimeout(()=>{write(...answer);state("speaking");timer=setTimeout(()=>state("idle"),4000);},1500);
}
mic.addEventListener("click",()=>{
  const now=wave.dataset.state;
  if(now==="idle") state("listening");
  else if(now==="listening") reply(sample);
  else state("idle");
});
$("typed").addEventListener("submit",e=>{
  e.preventDefault();
  const q=$("q").value.trim(); if(!q) return;
  $("q").value="";
  reply([q,"Demo reply","A real answer will appear here once the backend is connected."]);
});
