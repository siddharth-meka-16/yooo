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

const apiScript=document.createElement("script");
apiScript.src="api.js";
document.body.appendChild(apiScript);
