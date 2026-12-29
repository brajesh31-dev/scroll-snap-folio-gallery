export const plates=[
  {id:"fold",name:"Fold",fraction:.72},
  {id:"grain",name:"Grain",fraction:.56},
  {id:"panel",name:"Panel",fraction:.84},
  {id:"edge",name:"Edge",fraction:.65}
];
export const gap=12;
export function offsets(width){
  if(!Number.isFinite(width)||width<=0)throw new RangeError("Positive scrollport width");
  let x=0;
  return plates.map(p=>{
    const current=x;x+=width*p.fraction+gap;return current;
  });
}
export function nearest(targets,left){
  if(!targets.length||!Number.isFinite(left)||targets.some(x=>!Number.isFinite(x)))
    throw new RangeError("Finite measured targets");
  let index=0;
  for(let i=1;i<targets.length;i++){
    if(Math.abs(targets[i]-left)<Math.abs(targets[index]-left))index=i;
  }
  return {index,target:targets[index],distance:Math.abs(targets[index]-left)};
}
export function step(index,direction){
  return Math.max(0,Math.min(plates.length-1,index+direction));
}
