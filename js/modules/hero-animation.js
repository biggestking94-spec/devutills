(()=>{
"use strict";
const stage=document.getElementById("heroBrandStage");
const canvas=document.getElementById("heroBrandCanvas");
if(!stage||!canvas||stage.dataset.initialized)return;
stage.dataset.initialized="true";
const ctx=canvas.getContext("2d",{alpha:true});
const accent="#38BDF8";
const background="#080B14";
let width=0,height=0,dpr=1,particles=[],raf=0,startAt=0,lastAt=0,ready=false;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const random=(min,max)=>min+Math.random()*(max-min);
function makeTargets(){
 const mask=document.createElement("canvas");
 mask.width=Math.max(1,Math.round(width));
 mask.height=Math.max(1,Math.round(height));
 const m=mask.getContext("2d",{willReadFrequently:true});
 const fontFamily='"Cairo",Tahoma,"Segoe UI",sans-serif';
 m.clearRect(0,0,mask.width,mask.height);
 m.direction="ltr";m.textAlign="center";m.textBaseline="middle";
 let size=Math.min(height*.46,width*.19,150);
 m.font=`800 ${size}px ${fontFamily}`;
 while(m.measureText("DEVUTILLS").width>width*.88&&size>12){
   size*=.94;m.font=`800 ${size}px ${fontFamily}`;
 }
 m.fillStyle="#fff";
 m.shadowColor=accent;m.shadowBlur=Math.max(2,size*.035);
 m.fillText("DEVUTILLS",width/2,height/2);
 const data=m.getImageData(0,0,mask.width,mask.height).data;
 const step=Math.max(2,Math.round(size/24)),points=[];
 for(let y=0;y<mask.height;y+=step){
   for(let x=0;x<mask.width;x+=step){
     if(data[(y*mask.width+x)*4+3]>90){
       points.push({tx:x,ty:y});
     }
   }
 }
 return points;
}
function resize(){
 const rect=stage.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 width=rect.width;height=rect.height;dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 canvas.style.width="100%";canvas.style.height="100%";
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const targets=makeTargets();
 particles=targets.map((p,i)=>({
   ...p,x:random(0,width),y:random(-height*1.5,-8),
   vx:0,vy:random(90,180),delay:random(0,1.5),
   spring:random(28,43),radius:random(.8,1.65),
   color:Math.random()<.34?accent:"#E2E8F0",
   phase:random(0,Math.PI*2),settled:false
 }));
 ready=true;restart();
}
function restart(){
 if(!ready)return;
 cancelAnimationFrame(raf);
 ctx.clearRect(0,0,width,height);
 const now=performance.now();startAt=lastAt=now;
 if(reduced){
   for(const p of particles){p.x=p.tx;p.y=p.ty;p.settled=true}
   draw(0);return;
 }
 raf=requestAnimationFrame(frame);
}
function draw(time){
 ctx.clearRect(0,0,width,height);
 ctx.save();
 for(const p of particles){
   const shimmer=p.settled?Math.sin(time*1.7+p.phase)*.22:0;
   ctx.beginPath();
   ctx.fillStyle=p.color;
   ctx.globalAlpha=p.color===accent?.98:.94;
   ctx.shadowColor=p.color;
   ctx.shadowBlur=p.color===accent?11:3;
   ctx.arc(p.x+shimmer,p.y+shimmer*.5,p.radius,0,Math.PI*2);
   ctx.fill();
 }
 ctx.restore();
}
function frame(now){
 const elapsed=(now-startAt)/1000,dt=Math.min(.032,(now-lastAt)/1000);
 lastAt=now;
 let moving=false;
 for(const p of particles){
   if(elapsed<p.delay){
     p.y+=p.vy*dt;
     if(p.y>height+8){p.y=-8;p.x=random(0,width)}
     moving=true;continue;
   }
   const damping=2*Math.sqrt(p.spring)*.82;
   const ax=(p.tx-p.x)*p.spring-p.vx*damping;
   const ay=(p.ty-p.y)*p.spring-p.vy*damping;
   p.vx+=ax*dt;p.vy+=ay*dt;
   p.x+=p.vx*dt;p.y+=p.vy*dt;
   if(Math.abs(p.tx-p.x)+Math.abs(p.ty-p.y)<.55&&Math.abs(p.vx)+Math.abs(p.vy)<2){
     p.x=p.tx;p.y=p.ty;p.vx=p.vy=0;p.settled=true;
   }else moving=true;
 }
 draw(elapsed);
 if(moving)raf=requestAnimationFrame(frame);
}
stage.addEventListener("click",restart);
stage.addEventListener("keydown",e=>{
 if(e.key==="Enter"||e.key===" "){e.preventDefault();restart()}
});
let resizeTimer;
new ResizeObserver(()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(resize,100)}).observe(stage);
if(document.fonts?.ready)document.fonts.ready.then(resize);else resize();
})();