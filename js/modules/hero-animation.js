(() => {
  const stage = document.getElementById("heroBinaryStage");
  if (!stage || stage.dataset.initialized) return;
  stage.dataset.initialized = "true";

  const SW = 552, SH = 375, GAIN = 1.7;
  const real = stage.querySelector("#heroBinaryReal");
  const settled = stage.querySelector("#heroBinarySettled");
  const live = stage.querySelector("#heroBinaryLive");
  const label = stage.querySelector("#heroBinaryLabel");
  const replay = stage.querySelector("#heroBinaryReplay");
  const sx = settled.getContext("2d"), dx = live.getContext("2d");
  const STAGES = [
    {n:"الخلفية",t:.8,d:3.4},{n:"الكرسي",t:3.6,d:1.3},
    {n:"الشخص",t:4.8,d:2.4},{n:"الطاولة",t:7,d:1.5},
    {n:"اللابتوب",t:8.4,d:1.5},{n:"الشعار",t:9.8,d:1},
    {n:"الكوب",t:10.7,d:1.3},{n:"باقي التفاصيل",t:11.9,d:2}
  ];
  const P = a => { const p = new Path2D(); a.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])); p.closePath(); return p; };
  const ZONES = [
    [5,[[384,252],[414,250],[412,278],[382,279]]],
    [4,[[374,222],[458,217],[441,290],[355,292]]],
    [4,[[262,288],[446,290],[442,303],[262,303]]],
    [6,[[108,238],[152,240],[152,262],[160,262],[162,313],[110,314]]],
    [7,[[74,42],[146,44],[146,112],[74,112]]],
    [7,[[484,68],[537,68],[537,140],[484,140]]],
    [7,[[436,136],[537,136],[537,292],[436,292]]],
    [7,[[446,278],[522,278],[522,306],[446,306]]],
    [7,[[50,172],[112,172],[112,306],[50,306]]],
    [2,[[238,120],[246,66],[285,52],[325,66],[336,110],[332,138],[350,172],[356,245],[345,292],[240,296],[170,290],[165,240],[185,185],[220,145]]],
    [1,[[152,148],[205,142],[232,190],[228,292],[158,292],[148,230]]],
    [3,[[56,292],[532,290],[532,342],[56,342]]]
  ].map(([n,a])=>[n,P(a)]);
  const qs = new Map(), zc = document.createElement("canvas").getContext("2d");
  let cols,rows,cw,ch,SPW,SPH,cells=[],ptr=0,active=[],rain=[],HEAD=[],RAIN=[],t0=0,last=0,raf=0,REV=0,revealed=false,shown=-2,lastW=0,timer=0;

  function sprite(d,r,g,b){
    const k=(d<<12)|((r>>4)<<8)|((g>>4)<<4)|(b>>4);
    let s=qs.get(k);
    if(!s){
      s=document.createElement("canvas");s.width=SPW;s.height=SPH;
      const c=s.getContext("2d");
      c.fillStyle=`rgb(${((r>>4)<<4)+8},${((g>>4)<<4)+8},${((b>>4)<<4)+8})`;
      c.font=`700 ${Math.round(SPH*.95)}px "DejaVu Sans Mono",Menlo,Consolas,monospace`;
      c.textAlign="center";c.textBaseline="middle";c.fillText(d?"1":"0",SPW/2,SPH*.54);
      qs.set(k,s);
    }
    return s;
  }

  function build(){
    const dpr=Math.min(window.devicePixelRatio||1,2),W=stage.clientWidth;
    lastW=W;
    cols=W<520?90:130;
    rows=Math.ceil(SH/(SW/cols*1.35));
    const pw=Math.round(W*dpr),ph=Math.round(W*SH/SW*dpr);
    settled.width=live.width=pw;settled.height=live.height=ph;
    cw=pw/cols;ch=ph/rows;SPW=Math.ceil(cw);SPH=Math.ceil(ch);qs.clear();
    HEAD=[sprite(0,144,232,255),sprite(1,144,232,255)];
    RAIN=[sprite(0,50,130,255),sprite(1,50,130,255)];
    const sm=document.createElement("canvas");sm.width=cols;sm.height=rows;
    const m=sm.getContext("2d",{willReadFrequently:true});
    m.imageSmoothingQuality="high";m.drawImage(real,0,0,cols,rows);
    const px=m.getImageData(0,0,cols,rows).data;
    cells=[];
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const o=(j*cols+i)*4,r=px[o],g=px[o+1],b=px[o+2];
      if((r+g+b)/3<7)continue;
      const x=(i+.5)*SW/cols,y=(j+.5)*SH/rows;
      let z=0;for(const zone of ZONES)if(zc.isPointInPath(zone[1],x,y)){z=zone[0];break;}
      const fl=.45+.75*j/rows,sp=STAGES[z].t+(.5*j/rows+.5*Math.random())*STAGES[z].d;
      cells.push({i,j,d:Math.random()<.5?0:1,r:Math.min(255,r*GAIN)|0,g:Math.min(255,g*GAIN)|0,b:Math.min(255,b*GAIN)|0,sp,fl,ln:sp+fl});
    }
    cells.sort((a,b)=>a.sp-b.sp);ptr=0;active=[];
    REV=cells.reduce((mx,c)=>Math.max(mx,c.ln),0)+.4;
    rain=Array.from({length:Math.round(cols*.4)},()=>({x:Math.random()*cols|0,y:-Math.random()*rows,v:6+Math.random()*10,l:6+(Math.random()*8|0)}));
  }
  function resetLook(){
    real.style.transition=settled.style.transition="none";
    real.style.opacity=0;settled.style.opacity=1;void stage.offsetWidth;
    real.style.transition=settled.style.transition="";
  }
  function reveal(instant){
    if(instant)real.style.transition=settled.style.transition="none";
    real.style.opacity=.9;settled.style.opacity=.55;
    if(instant){void stage.offsetWidth;real.style.transition=settled.style.transition="";}
    label.textContent="اكتملت الصورة";revealed=true;
  }
  function frame(now){
    const t=(now-t0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
    if(!revealed&&t>=REV)reveal(false);
    const rv=revealed?Math.min(1,(t-REV)/2.4):0;
    dx.clearRect(0,0,live.width,live.height);
    for(const s of rain){
      s.y+=s.v*dt;
      if(s.y-s.l>rows){s.y=-Math.random()*8;s.x=Math.random()*cols|0;s.v=6+Math.random()*10;}
      for(let k=0;k<s.l;k++){
        const yy=s.y-k;if(yy<0)continue;const r=yy|0;if(r>=rows)continue;
        dx.globalAlpha=(1-k/s.l)*(k?.3:.5)*(1-rv);
        dx.drawImage(k?RAIN[(r+s.x+(t*6|0))&1]:HEAD[(r+s.x)&1],Math.round(s.x*cw),Math.round(r*ch));
      }
    }
    dx.globalAlpha=1;
    while(ptr<cells.length&&cells[ptr].sp<=t)active.push(cells[ptr++]);
    for(let n=active.length-1;n>=0;n--){
      const c=active[n];
      if(t>=c.ln){sx.drawImage(sprite(c.d,c.r,c.g,c.b),Math.round(c.i*cw),Math.round(c.j*ch));active[n]=active[active.length-1];active.pop();continue;}
      const p=(t-c.sp)/c.fl;
      dx.drawImage(HEAD[p>.85?c.d:((t*11|0)+c.i)&1],Math.round(c.i*cw),Math.round((-3+(c.j+3)*p)*ch));
    }
    let current=-1;for(let k=0;k<STAGES.length;k++)if(t>=STAGES[k].t+.3)current=k;
    if(!revealed&&current!==shown){shown=current;label.textContent=current<0?"":"الآن: "+STAGES[current].n;}
    if(revealed&&rv>=1&&!active.length){dx.clearRect(0,0,live.width,live.height);return;}
    raf=requestAnimationFrame(frame);
  }
  function start(){
    cancelAnimationFrame(raf);build();resetLook();revealed=false;shown=-2;label.textContent="";
    sx.clearRect(0,0,settled.width,settled.height);
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      for(const c of cells)sx.drawImage(sprite(c.d,c.r,c.g,c.b),Math.round(c.i*cw),Math.round(c.j*ch));
      reveal(true);return;
    }
    t0=last=performance.now();raf=requestAnimationFrame(frame);
  }
  replay.addEventListener("click",start);
  const resizeObserver=new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(()=>{if(Math.abs(stage.clientWidth-lastW)>2)start();},250);});
  resizeObserver.observe(stage);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(raf);else if(!revealed){last=performance.now();raf=requestAnimationFrame(frame);}});
  const ready=real.complete?Promise.resolve():new Promise(resolve=>{real.onload=resolve;real.onerror=resolve;});
  ready.then(()=>real.decode?real.decode().catch(()=>{}):null).then(start);
})();