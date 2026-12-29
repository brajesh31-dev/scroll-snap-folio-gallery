import {plates,nearest,step} from "./model.mjs";
const $=id=>document.getElementById(id);
const rail=$("rail"),items=[...rail.querySelectorAll(".plate")];
let selected=0,applied=0,history=[];
const preset=new URL(location.href).searchParams.get("study");
const presetIndex=plates.findIndex(p=>p.id===preset);
if(presetIndex>=0)applied=presetIndex;
function measured(){
  const left=rail.getBoundingClientRect().left,offset=rail.scrollLeft;
  return items.map(e=>e.getBoundingClientRect().left-left+offset);
}
function sync(){
  const q=nearest(measured(),rail.scrollLeft);
  selected=q.index;
  $("selected").textContent=(selected+1)+" / "+plates[selected].name;
  $("position").textContent=rail.scrollLeft.toFixed(1)+" px";
  $("target").textContent=q.target.toFixed(1)+" px";
  $("distance").textContent=q.distance.toFixed(1)+" px";
  $("bookmark").textContent=(applied+1)+" / "+plates[applied].name;
  $("progress").value=selected+1;
  $("progress").textContent=(selected+1)+" / "+plates.length;
  $("prev").disabled=selected===0;
  $("next").disabled=selected===plates.length-1;
  $("undo").disabled=history.length===0;
  const status=selected===applied?"Bookmarked plate":"Draft plate";
  if($("draft-status").textContent!==status)$("draft-status").textContent=status;
  items.forEach((e,i)=>{
    if(i===selected&&!e.hasAttribute("aria-current"))e.setAttribute("aria-current","true");
    else if(i!==selected&&e.hasAttribute("aria-current"))e.removeAttribute("aria-current");
  });
}
function visit(index,instant=false){
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  rail.scrollTo({left:measured()[index],behavior:instant||reduce?"instant":"smooth"});
}
rail.addEventListener("scroll",sync,{passive:true});
const observer=new ResizeObserver(sync);observer.observe(rail);
$("prev").addEventListener("click",()=>visit(step(selected,-1)));
$("next").addEventListener("click",()=>visit(step(selected,1)));
$("save").addEventListener("click",()=>{
  sync();if(selected!==applied){history.push(applied);applied=selected}
  sync();
});
$("restore").addEventListener("click",()=>visit(applied));
$("undo").addEventListener("click",()=>{
  if(history.length){applied=history.pop();visit(applied)}
  sync();
});
$("reset").addEventListener("click",()=>{applied=0;history=[];visit(0);sync()});
visit(applied,true);sync();
