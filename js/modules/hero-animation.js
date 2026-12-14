(() => {
  const rain = document.getElementById("heroMatrix");
  const figure = document.getElementById("heroFigure");
  if (!rain || !figure) return;
  const rainCtx = rain.getContext("2d", { alpha: true });
  const figureCtx = figure.getContext("2d", { alpha: true });
  const host = rain.parentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const W = 720, H = 520, FONT = 13;
  let width = 1, height = 1, dpr = 1, drops = [], particles = [], raf = 0, startAt = 0, last = 0;

  // Build a solid silhouette mask first. Every visible part of the person and desk
  // is then reconstructed from binary-digit particles sampled from this mask.
  function makeMask() {
    const mask = document.createElement("canvas");
    mask.width = W; mask.height = H;
    const c = mask.getContext("2d");
    c.fillStyle = "#fff"; c.strokeStyle = "#fff";
    c.lineCap = "round"; c.lineJoin = "round";
    function stroke(path, size) { c.lineWidth = size; c.stroke(path); }
    // Chair back, seat, central post and five-star base.
    let p = new Path2D("M226 190 Q185 174 172 218 L163 310 Q160 341 194 350 L253 350");
    stroke(p, 18);
    p = new Path2D("M179 236 Q150 252 158 295 L166 326 M205 350 L205 397 M205 397 L164 425 M205 397 L245 425 M205 397 L205 438");
    stroke(p, 13);
    p = new Path2D("M163 425 Q149 435 160 443 L181 431 M245 425 Q260 435 249 443 L228 431 M193 439 H218");
    stroke(p, 10);
    // Head, hair and neck.
    c.beginPath(); c.ellipse(359,118,51,63,-.06,0,Math.PI*2); c.fill();
    p = new Path2D("M308 111 Q302 62 349 51 Q395 43 414 91 L411 113 Q387 83 363 87 Q334 91 314 130 Z");
    c.fill(p);
    p = new Path2D("M335 171 L329 201 M387 171 L396 201"); stroke(p,17);
    // Seated upper body / hoodie.
    p = new Path2D("M289 195 Q310 178 331 183 L363 201 L397 183 Q427 186 444 213 L466 311 L439 351 L275 351 L267 250 Q267 215 289 195 Z");
    c.fill(p);
    // Bent legs and shoes: seated posture.
    p = new Path2D("M291 326 Q326 319 366 330 Q390 348 379 379 L365 414 L292 414 Q279 390 289 362 Z");
    c.fill(p);
    p = new Path2D("M376 329 Q408 318 437 331 Q459 348 447 379 L429 414 L373 414 Q365 387 376 359 Z");
    c.fill(p);
    p = new Path2D("M292 408 Q329 403 366 411 L368 432 L278 432 Q268 423 292 408 Z M382 408 Q410 402 435 411 L460 428 Q464 439 447 440 L374 431 Z");
    c.fill(p);
    // Arms reaching forward to the keyboard.
    p = new Path2D("M291 215 Q267 222 255 253 L235 311 Q231 329 249 335 Q264 338 273 320 L305 270");
    stroke(p,25);
    p = new Path2D("M421 213 Q445 219 455 246 L477 302 Q480 320 463 327 Q448 330 439 312 L411 267");
    stroke(p,25);
    // Table top and legs.
    p = new Path2D("M108 354 L615 354 L597 378 L127 378 Z"); c.fill(p);
    p = new Path2D("M145 377 L137 480 M579 377 L588 480"); stroke(p,13);
    // Laptop screen and base in foreground, unmistakable rectangular silhouette.
    p = new Path2D("M430 255 L550 255 L568 348 L414 348 Z"); c.fill(p);
    p = new Path2D("M402 350 L580 350 Q588 350 581 360 L397 360 Q390 356 402 350 Z"); c.fill(p);
    // Small mug on the desk.
    p = new Path2D("M184 315 L217 315 L214 351 L188 351 Z M216 324 Q235 319 230 338 Q226 348 214 344"); stroke(p,8);
    return c.getImageData(0,0,W,H).data;
  }

  function buildParticles() {
    const data = makeMask(), next = [];
    // Sample on a tight grid to create a readable, dense binary portrait.
    for (let y=38; y<H-25; y+=5) for (let x=100; x<W-75; x+=5) {
      if (data[(y*W+x)*4+3] > 80) {
        next.push({x,y,seed:Math.random(),digit:Math.random()>.5?"1":"0",phase:Math.random()*Math.PI*2});
      }
    }
    particles=next;
  }

  function resize() {
    const rect=host.getBoundingClientRect();
    width=Math.max(1,rect.width); height=Math.max(1,rect.height);
    dpr=Math.min(window.devicePixelRatio||1,1.5);
    for(const canvas of [rain,figure]){
      const w=canvas===rain?width:Math.min(width,720);
      const h=canvas===rain?height:w*H/W;
      canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
      canvas.style.width=canvas===rain?"100%":w+"px";
      canvas.style.height=canvas===rain?"100%":h+"px";
    }
    rainCtx.setTransform(dpr,0,0,dpr,0,0);
    figureCtx.setTransform(dpr,0,0,dpr,0,0);
    drops=Array.from({length:Math.ceil(width/ FONT)},(_,i)=>({x:i*FONT,y:-Math.random()*height/FONT,speed:.55+Math.random()*1.1,trail:8+Math.random()*12}));
    buildParticles();
    rainCtx.clearRect(0,0,width,height);
    drawFigure(1,performance.now());
  }

  function drawRain() {
    rainCtx.fillStyle="rgba(4,20,17,.15)";
    rainCtx.fillRect(0,0,width,height);
    rainCtx.font='12px "IBM Plex Mono",monospace';
    for(const d of drops){
      const digit=Math.random()>.5?"1":"0";
      rainCtx.fillStyle="rgba(49,220,190,"+(.2+Math.random()*.55)+")";
      rainCtx.fillText(digit,d.x,d.y*FONT);
      if(Math.random()>.97){
        rainCtx.fillStyle="rgba(200,255,242,.9)";
        rainCtx.fillText(digit,d.x,d.y*FONT-d.trail*FONT);
      }
      d.y+=d.speed;
      if(d.y*FONT>height+d.trail*FONT){d.y=-Math.random()*18;d.speed=.55+Math.random()*1.1;}
    }
  }

  function drawFigure(progress,time) {
    const rect=figure.getBoundingClientRect();
    const scale=rect.width/W;
    figureCtx.clearRect(0,0,W,H);
    figureCtx.save();
    figureCtx.font='bold 10px "IBM Plex Mono",monospace';
    figureCtx.textAlign="center";
    for(const p of particles){
      // Digits fly down from above and lock into the silhouette during the intro.
      const delay=p.seed*.48;
      const t=Math.max(0,Math.min(1,(progress-delay)/.58));
      const eased=1-Math.pow(1-t,3);
      const fromY=-35-(p.seed*260);
      const y=fromY+(p.y-fromY)*eased;
      const x=p.x+Math.sin(time*.0015+p.phase)*(1-eased)*15;
      const shimmer=.68+.32*Math.sin(time*.002+p.phase);
      figureCtx.globalAlpha=(.28+.72*eased)*shimmer;
      figureCtx.fillStyle=p.seed>.9?"#c5fff0":(p.seed>.45?"#45e0c2":"#16b89f");
      figureCtx.fillText(p.digit,x,y);
    }
    figureCtx.restore();
  }

  function frame(time) {
    if(!startAt) startAt=time;
    const progress=reduced?1:Math.min(1,(time-startAt)/1750);
    if(time-last>38){drawRain();drawFigure(progress,time);last=time;}
    if(!reduced) raf=requestAnimationFrame(frame);
  }
  resize();
  if(reduced){drawFigure(1,0);}
  else raf=requestAnimationFrame(frame);
  window.addEventListener("resize",resize,{passive:true});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden)cancelAnimationFrame(raf);
    else if(!reduced)raf=requestAnimationFrame(frame);
  });
})();
