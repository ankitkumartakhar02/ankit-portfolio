
/* ===== J.A.R.V.I.S. HUD background (Iron Man inspired) =====
   Arc-reactor core + counter-rotating HUD rings, energy pulses,
   hologram particles, grid/scan sweep and corner brackets, fixed
   behind the whole site. Scrolling drives the reactor: it travels
   across the viewport, rings rotate/scale with scroll progress and
   the core glow intensifies; entering a new section fires a smooth
   shockwave + scan sweep. Mouse parallax is lerped (no jitter).
   Colours follow the palette switcher. Background only: no labels,
   no loading indicator, pointer-events none, normal cursor. */
(function(){
"use strict";
var canvas=document.getElementById("hudBg");
if(!canvas||!canvas.getContext)return;
var ctx=canvas.getContext("2d");
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var TAU=Math.PI*2;

/* HUD colours per palette (luminous, for the dark cinematic grade) */
var HUD={
  armor:{a:"#ff4d3d",b:"#f2b544",c:"#ffd27a"},
  sunset:{a:"#ff8a50",b:"#ff4d6d",c:"#ffc24d"},
  nebula:{a:"#a78bfa",b:"#e879f9",c:"#67e8f9"},
  midnight:{a:"#7dd3fc",b:"#e8f4ff",c:"#f2b544"},
  jarvis:{a:"#38bdf8",b:"#22d3ee",c:"#f5c04e"}
};
function hexRgb(hex){var n=parseInt(hex.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];}
function targetCols(){
  var pal=HUD[document.documentElement.getAttribute("data-palette")]||HUD.armor;
  return[hexRgb(pal.a),hexRgb(pal.b),hexRgb(pal.c)];
}
var cols=targetCols(),colsT=targetCols();
function rgba(i,alpha){
  var c=cols[i];
  return "rgba("+(c[0]|0)+","+(c[1]|0)+","+(c[2]|0)+","+alpha+")";
}
/* Ambient colour per section: the whole background grade shifts smoothly
   as you scroll (shared with the shader via window.__ambientTarget). */
var SECTION_AMBIENT={hero:1,about:0,projects:2,experience:1,services:0,explore:2,contact:2};
var activeSection="hero";
var ambCur=cols[1].slice(),ambT=cols[1].slice();
function setAmbient(){
  var idx=SECTION_AMBIENT[activeSection];if(idx===undefined)idx=1;
  ambT=colsT[idx].slice();
  if(activeSection==="contact")ambT=[255,138,64]; /* warm finale */
  window.__ambientTarget=[ambT[0]/255,ambT[1]/255,ambT[2]/255];
}
function rgbaAmb(alpha){
  return "rgba("+(ambCur[0]|0)+","+(ambCur[1]|0)+","+(ambCur[2]|0)+","+alpha+")";
}
setAmbient();
new MutationObserver(function(){colsT=targetCols();setAmbient();if(reduced)drawStatic();})
  .observe(document.documentElement,{attributes:true,attributeFilter:["data-palette"]});

/* ---------- state (all smoothed: nothing ever snaps or shakes) ---------- */
var W=0,H=0,mobile=false,particles=[];
var mouseTX=0,mouseTY=0,mouseX=0,mouseY=0;          /* -1..1 parallax */
var scrollTarget=0,scrollCur=0,progTarget=0,progCur=0,vel=0;
var flare=0,sweepT=9,shockwaves=[],time=0,lastNow=0,running=false;

function readScroll(){
  var d=document.documentElement,max=d.scrollHeight-d.clientHeight;
  scrollTarget=d.scrollTop||window.pageYOffset||0;
  progTarget=max>0?Math.min(1,Math.max(0,scrollTarget/max)):0;
}
window.addEventListener("scroll",function(){
  readScroll();
  if(reduced){scrollCur=scrollTarget;progCur=progTarget;drawStatic();}
},{passive:true});
window.addEventListener("pointermove",function(e){
  mouseTX=(e.clientX/window.innerWidth)*2-1;
  mouseTY=(e.clientY/window.innerHeight)*2-1;
},{passive:true});

/* Section changes: ambient grade shift + HUD sweep + shockwave + flare */
var firstSection=true;
if("IntersectionObserver" in window){
  var secIO=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting||en.target.id===activeSection)return;
      activeSection=en.target.id;
      setAmbient();
      if(reduced){ambCur=ambT.slice();drawStatic();return;}
      if(firstSection){firstSection=false;return;}
      flare=1;sweepT=0;
      shockwaves.push({r:0.30,a:0.55});
      if(shockwaves.length>3)shockwaves.shift();
    });
  },{rootMargin:"-42% 0px -50% 0px"});
  ["about","projects","experience","services","explore","contact"].forEach(function(id){
    var el=document.getElementById(id);if(el)secIO.observe(el);
  });
}

function resize(){
  /* Crisp up to 2x DPR, backing store capped at 3200px wide so a 4K
     display stays sharp without a full 7680px canvas to repaint. */
  W=window.innerWidth;H=window.innerHeight;mobile=W<640;
  var dpr=Math.min(window.devicePixelRatio||1,1.25,1600/Math.max(W,1));
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  var n=mobile?26:Math.min(55,Math.round(W*H/30000));
  particles=[];
  for(var i=0;i<n;i++){
    var far=i%5<2; /* depth layers: far = soft/slow, near = sharp/fast */
    particles.push({
      x:Math.random(),y:Math.random(),
      z:far?0.12+Math.random()*0.3:0.55+Math.random()*0.65,
      r:far?2.2+Math.random()*3.4:0.7+Math.random()*1.6,
      ph:Math.random()*TAU,sp:0.25+Math.random()*0.7
    });
  }
  readScroll();
  if(reduced){scrollCur=scrollTarget;progCur=progTarget;drawStatic();}
}
window.addEventListener("resize",resize);

/* ---------- drawing helpers ---------- */
function arc(cx,cy,r,a0,a1,style,width){
  ctx.beginPath();ctx.arc(cx,cy,r,a0,a1);
  ctx.strokeStyle=style;ctx.lineWidth=width;ctx.stroke();
}
function ring(cx,cy,r,style,width){arc(cx,cy,r,0,TAU,style,width);}
function ticks(cx,cy,r,count,len,style,width,rot,majorEvery,majorLen){
  ctx.strokeStyle=style;ctx.lineWidth=width;ctx.beginPath();
  for(var i=0;i<count;i++){
    var a=rot+(i/count)*TAU,l=(majorEvery&&i%majorEvery===0)?majorLen:len;
    ctx.moveTo(cx+Math.cos(a)*(r-l),cy+Math.sin(a)*(r-l));
    ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);
  }
  ctx.stroke();
}
function segments(cx,cy,r,count,gapFrac,style,width,rot){
  var step=TAU/count;
  ctx.strokeStyle=style;ctx.lineWidth=width;ctx.lineCap="butt";
  for(var i=0;i<count;i++){
    var a0=rot+i*step;
    ctx.beginPath();ctx.arc(cx,cy,r,a0,a0+step*(1-gapFrac));ctx.stroke();
  }
}
function diamond(x,y,s,style){
  ctx.beginPath();
  ctx.moveTo(x,y-s);ctx.lineTo(x+s,y);ctx.lineTo(x,y+s);ctx.lineTo(x-s,y);
  ctx.closePath();ctx.fillStyle=style;ctx.fill();
}

/* deterministic decorative data-arcs: [radiusFrac, start, length, colour, width] */
var DATA_ARCS=[
  [0.93,0.4,0.9,0,3],[0.93,2.6,0.5,2,3],[0.93,4.4,1.2,1,2],
  [0.82,1.4,0.7,1,5],[0.82,3.9,0.45,0,5],[0.82,5.5,0.8,2,4],
  [0.70,0.1,0.55,2,3],[0.70,2.2,1.0,0,3],[0.70,4.9,0.6,1,3],
  [0.58,1.0,0.8,0,6],[0.58,3.4,0.5,1,6],[0.58,5.2,0.7,2,5],
  [0.44,0.7,0.6,1,3],[0.44,3.0,0.9,0,3],[0.44,5.0,0.5,2,3]
];

/* ===== Real Iron Man photos: cinematic scroll journey =====
   The user's own high-res suit photos crossfade as you scroll:
   hero suit on black (blends into the dark HUD) -> flying over
   clouds -> red repulsor finale. Lerped scroll progress drives
   opacity, drift, banking and zoom, so motion is butter-smooth
   and never shakes. HUD rings/particles render above the photos. */
var phHero=document.querySelector(".ph-hero"),
    phFly=document.querySelector(".ph-fly"),
    phRed=document.querySelector(".ph-red"),
    phGrade=document.querySelector(".ph-grade");
function sstep(a,b,x){
  var t=Math.min(1,Math.max(0,(x-a)/(b-a)));
  return t*t*t*(t*(t*6-15)+10); /* quintic smootherstep: zero slope at both ends */
}
function setPh(el,opacity,transform){
  if(!el)return;
  var o=Math.round(opacity*1000)/1000;
  if(el._phO!==o){el._phO=o;el.style.opacity=o;
    el.style.visibility=o>0.002?"visible":"hidden";}
  if(el._phT!==transform){el._phT=transform;el.style.transform=transform;}
}
function updatePhotos(prog){
  if(!phHero)return;
  var flyIn=sstep(0.14,0.42,prog);          /* hero -> flying */
  var redIn=sstep(0.50,0.78,prog);          /* flying -> red finale */
  var oHero=(1-flyIn)*0.98;
  var oFly=flyIn*(1-redIn)*0.94;
  var oRed=redIn*0.95;
  var bob=reduced?0:Math.sin(time*0.55)*7;  /* gentle hover */
  var px=mouseX*-16,py=mouseY*-10;          /* lerped mouse parallax */
  var hs=mobile?1.06:1.18,hx=mobile?0:W*0.04,hy=0; /* full-bleed: photo covers viewport edge-to-edge, no rectangle */
  setPh(phHero,oHero,
    "translate3d("+(px+hx-prog*24)+"px,"+(hy+py+bob-prog*18)+"px,0)"+
    " scale("+(hs+prog*0.08)+") rotate("+(Math.sin(prog*5.2)*1.1)+"deg)");
  setPh(phFly,oFly,
    "translate3d("+(px*1.3-(prog-0.36)*80)+"px,"+(py+bob*1.25-prog*36)+"px,0)"+
    " scale("+(1.10+prog*0.05)+") rotate("+(-1.6+prog*2.2)+"deg)");
  setPh(phRed,oRed,
    "translate3d("+(px+(1-prog)*34)+"px,"+(H*0.03+py+bob*0.8)+"px,0)"+
    " scale("+(1.14-Math.max(0,prog-0.72)*0.16)+") rotate("+((1-prog)*1.6)+"deg)");
  /* stronger grade over the bright sky / red frames: text stays readable */
  if(phGrade)phGrade.style.opacity=(0.34+0.40*Math.max(oFly,oRed*0.75)).toFixed(3);
}

function draw(){
  var A=mobile?0.5:0.62;                          /* overall HUD strength */
  var prog=progCur,boost=Math.min(1,Math.abs(vel)*0.012);
  var glow=0.55+0.5*prog+flare*0.8+boost*0.35;  /* core intensifies on scroll */
  ctx.clearRect(0,0,W,H);
  updatePhotos(prog);   /* real photo crossfade/parallax */

  /* --- hologram grid, drifting with scroll + parallax --- */
  var gap=mobile?56:76;
  var gox=((mouseX*-8)%gap+gap)%gap;
  var goy=((-scrollCur*0.06+mouseY*-8)%gap+gap)%gap;
  ctx.strokeStyle=rgba(0,0.032*A);ctx.lineWidth=1;ctx.beginPath();
  var x,y;
  for(x=gox-gap;x<W+gap;x+=gap){ctx.moveTo(x,0);ctx.lineTo(x,H);}
  for(y=goy-gap;y<H+gap;y+=gap){ctx.moveTo(0,y);ctx.lineTo(W,y);}
  ctx.stroke();
  ctx.fillStyle=rgba(0,0.16*A);
  for(x=gox-gap;x<W+gap;x+=gap)for(y=goy-gap;y<H+gap;y+=gap){
    ctx.fillRect(x-1,y-1,2,2);
  }

  /* --- scan sweep: slow ambient pass + fast section-change pass --- */
  var sweepY=null,sweepA=0;
  if(sweepT<1.15){sweepY=(sweepT/1.15)*H;sweepA=0.30*(1-sweepT/1.15);}
  else if(!reduced){
    var cyc=(time%9)/9;sweepY=cyc*H;sweepA=0.07*Math.sin(cyc*Math.PI);
  }
  if(sweepY!==null&&sweepA>0.004){
    var sg=ctx.createLinearGradient(0,sweepY-90,0,sweepY+90);
    sg.addColorStop(0,rgba(1,0));sg.addColorStop(0.5,rgba(1,sweepA*A));
    sg.addColorStop(1,rgba(1,0));
    ctx.fillStyle=sg;ctx.fillRect(0,sweepY-90,W,180);
    ctx.fillStyle=rgba(1,sweepA*1.5*A);ctx.fillRect(0,sweepY,W,1.5);
  }

  /* --- reactor placement: travels smoothly as you scroll --- */
  var ampX=mobile?0.07:0.25;
  var cx=W*(0.5+ampX*Math.cos(prog*Math.PI*2.35))+mouseX*-20;
  var cy=H*(0.46+0.11*Math.sin(prog*Math.PI*3.1+0.6))+mouseY*-14;
  var R=Math.min(W,H)*(mobile?0.66:0.54)*(1+0.09*Math.sin(prog*Math.PI*4)+flare*0.03);
  var rotA=time*0.055+prog*Math.PI*2.2;         /* scroll spins the rings */
  var rotB=-time*0.038-prog*Math.PI*3.1;
  var rotC=time*0.09+prog*Math.PI*4.4;
  var pulse=0.5+0.5*Math.sin(time*2.1);

  /* --- far particles: large, soft, slow (depth layer 1) --- */
  ctx.save();ctx.globalCompositeOperation="lighter";
  for(var i=0;i<particles.length;i++){
    var p=particles[i];
    if(p.z>=0.55)continue;
    var px=p.x*W+Math.sin(time*p.sp*0.5+p.ph)*10+mouseX*-12*p.z;
    var py=((p.y*H-scrollCur*0.035*p.z-time*4*p.z)%H+H)%H+mouseY*-8*p.z;
    var tw=0.35+0.65*Math.abs(Math.sin(time*p.sp+p.ph));
    var fg=ctx.createRadialGradient(px,py,0,px,py,p.r*3.2);
    fg.addColorStop(0,rgba(i%5===0?2:(i%3===0?1:0),(0.10+0.16*tw)*A));
    fg.addColorStop(1,rgba(0,0));
    ctx.fillStyle=fg;
    ctx.beginPath();ctx.arc(px,py,p.r*3.2,0,TAU);ctx.fill();
  }
  ctx.restore();

  /* --- volumetric glow + light rays around the reactor --- */
  ctx.save();ctx.globalCompositeOperation="lighter";
  var gr=ctx.createRadialGradient(cx,cy,0,cx,cy,R*1.9);
  gr.addColorStop(0,rgbaAmb(0.20*glow*A));
  gr.addColorStop(0.32,rgba(1,0.13*glow*A));
  gr.addColorStop(0.65,rgba(0,0.055*glow*A));
  gr.addColorStop(1,rgba(0,0));
  ctx.fillStyle=gr;
  ctx.beginPath();ctx.arc(cx,cy,R*1.9,0,TAU);ctx.fill();
  /* rotating god-ray wedges, one shared radial falloff */
  var rayG=ctx.createRadialGradient(0,0,R*0.18,0,0,R*1.85);
  rayG.addColorStop(0,rgbaAmb(0.13*glow*A));
  rayG.addColorStop(0.55,rgbaAmb(0.045*glow*A));
  rayG.addColorStop(1,rgbaAmb(0));
  ctx.translate(cx,cy);
  var rays=mobile?8:12;
  for(var ri=0;ri<rays;ri++){
    var ra2=time*0.045+prog*Math.PI*1.4+(ri/rays)*TAU;
    var rw=0.055+0.035*Math.sin(time*0.7+ri*2.3);
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.arc(0,0,R*1.85,ra2-rw,ra2+rw);
    ctx.closePath();ctx.fillStyle=rayG;ctx.fill();
  }
  ctx.restore();
  /* warm counter-light low in the frame (warm/cool contrast) */
  ctx.save();ctx.globalCompositeOperation="lighter";
  var warm=ctx.createRadialGradient(W*0.12,H*1.02,0,W*0.12,H*1.02,H*0.85);
  warm.addColorStop(0,"rgba(255,110,50,"+(0.065+0.035*prog)*A+")");
  warm.addColorStop(1,"rgba(255,110,50,0)");
  ctx.fillStyle=warm;ctx.fillRect(0,0,W,H);
  var cool=ctx.createRadialGradient(W*0.92,-H*0.05,0,W*0.92,-H*0.05,H*0.8);
  cool.addColorStop(0,rgba(0,0.10*A));cool.addColorStop(1,rgba(0,0));
  ctx.fillStyle=cool;ctx.fillRect(0,0,W,H);
  ctx.restore();

  /* --- outer rings: ticks, dashed, segmented (counter-rotating) --- */
  ring(cx,cy,R,rgba(0,0.28*A),1.5);
  ticks(cx,cy,R,120,9,rgba(0,0.42*A),1.4,rotA,10,20);
  ticks(cx,cy,R*0.965,60,6,rgba(1,0.30*A),1.2,rotB,5,12);
  ctx.setLineDash([26,16]);
  ring(cx,cy,R*0.885,rgba(0,0.55*A),3);
  ctx.setLineDash([4,10]);
  ring(cx,cy,R*0.845,rgba(2,0.45*A),2);
  ctx.setLineDash([]);
  segments(cx,cy,R*0.765,9,0.34,rgba(0,0.34*A),10,rotB);
  segments(cx,cy,R*0.765,9,0.86,rgba(1,0.52*A),10,rotB+0.12);
  ring(cx,cy,R*0.705,rgba(1,0.30*A),1.5);
  ticks(cx,cy,R*0.665,72,7,rgba(0,0.38*A),1.3,rotC,6,14);
  segments(cx,cy,R*0.60,5,0.42,rgba(1,0.42*A),7,rotA*1.4);
  ctx.setLineDash([14,9]);
  ring(cx,cy,R*0.545,rgba(0,0.48*A),2.5);
  ctx.setLineDash([]);
  ticks(cx,cy,R*0.50,48,6,rgba(2,0.36*A),1.2,rotB*1.6,4,11);

  /* decorative data arcs riding their own slow rotation */
  for(var d=0;d<DATA_ARCS.length;d++){
    var da=DATA_ARCS[d],dir=d%2?-1:1;
    var a0=da[1]+dir*(time*0.03+prog*Math.PI*1.6);
    arc(cx,cy,R*da[0],a0,a0+da[2],rgba(da[3],0.13*A),da[4]);
  }

  /* reticle diamonds + satellite nodes on the outer ring */
  for(var k=0;k<4;k++){
    var ra=rotA+k*Math.PI/2;
    diamond(cx+Math.cos(ra)*R,cy+Math.sin(ra)*R,7,rgba(1,0.8*A));
    diamond(cx+Math.cos(ra)*R,cy+Math.sin(ra)*R,3,"rgba(255,255,255,"+(0.9*A)+")");
  }
  for(var s2=0;s2<3;s2++){
    var sa=rotC*0.7+s2*(TAU/3),sr=R*0.665;
    var sx=cx+Math.cos(sa)*sr,sy=cy+Math.sin(sa)*sr;
    ctx.strokeStyle=rgba(0,0.16*A);ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(sx,sy);ctx.stroke();
    ctx.beginPath();ctx.arc(sx,sy,5,0,TAU);
    ctx.fillStyle=rgba(s2,0.85*A);ctx.fill();
    ring(sx,sy,10+3*pulse,rgba(s2,0.4*A),1.5);
  }

  /* --- energy pulses travelling along the rings --- */
  var pulseRings=[
    {r:0.885,dir:1,sp:0.55,c:1},{r:0.60,dir:-1,sp:0.8,c:2},
    {r:0.50,dir:1,sp:1.1,c:0}
  ];
  for(var pr=0;pr<pulseRings.length;pr++){
    var P=pulseRings[pr];
    for(var q=0;q<2;q++){
      var head=P.dir*(time*P.sp*(1+boost*1.6)+prog*Math.PI*3)+q*Math.PI+pr*1.7;
      for(var t2=0;t2<14;t2++){
        var ta=head-P.dir*t2*0.045;
        ctx.beginPath();
        ctx.arc(cx+Math.cos(ta)*R*P.r,cy+Math.sin(ta)*R*P.r,
                3.4*(1-t2/16),0,TAU);
        ctx.fillStyle=rgba(P.c,(0.75*(1-t2/14))*A*(0.6+0.4*glow));
        ctx.fill();
      }
    }
  }

  /* --- section-change shockwaves --- */
  for(var w=shockwaves.length-1;w>=0;w--){
    var sw=shockwaves[w];
    ring(cx,cy,R*sw.r,rgba(1,sw.a*A),2.5);
    ring(cx,cy,R*sw.r*0.92,rgba(0,sw.a*0.6*A),1.5);
  }

  /* --- arc-reactor core --- */
  var coreR=R*0.30;
  segments(cx,cy,coreR,10,0.30,rgba(0,(0.55+0.25*pulse)*A),R*0.055,rotB*0.8);
  ring(cx,cy,coreR*0.86,rgba(1,0.65*A),2.5);
  ctx.setLineDash([7,7]);
  ring(cx,cy,coreR*0.74,rgba(0,0.55*A),2);
  ctx.setLineDash([]);
  ctx.strokeStyle=rgba(0,0.35*A);ctx.lineWidth=2;ctx.beginPath();
  for(var sp2=0;sp2<10;sp2++){
    var spa=rotB*0.8+sp2*(TAU/10)+0.31;
    ctx.moveTo(cx+Math.cos(spa)*coreR*0.42,cy+Math.sin(spa)*coreR*0.42);
    ctx.lineTo(cx+Math.cos(spa)*coreR*0.98,cy+Math.sin(spa)*coreR*0.98);
  }
  ctx.stroke();
  var cg=ctx.createRadialGradient(cx,cy,0,cx,cy,coreR*0.78);
  cg.addColorStop(0,"rgba(255,255,255,"+(0.55*A)+")");
  cg.addColorStop(0.38,rgba(1,(0.55+0.30*pulse)*glow*A));
  cg.addColorStop(0.75,rgba(0,0.28*glow*A));
  cg.addColorStop(1,rgba(0,0));
  ctx.fillStyle=cg;
  ctx.beginPath();ctx.arc(cx,cy,coreR*0.78,0,TAU);ctx.fill();
  ring(cx,cy,coreR*0.46,rgba(1,(0.7+0.3*pulse)*A),3);
  ctx.beginPath();ctx.arc(cx,cy,coreR*0.15*(1+0.10*pulse+flare*0.25),0,TAU);
  ctx.fillStyle="rgba(255,255,255,"+(0.82*A)+")";ctx.fill();
  ring(cx,cy,coreR*0.20*(1+0.10*pulse),rgba(1,0.9*A),2);


  /* --- near particles: small, sharp, faster (depth layer 2) --- */
  ctx.save();ctx.globalCompositeOperation="lighter";
  for(var ni=0;ni<particles.length;ni++){
    var np=particles[ni];
    if(np.z<0.55)continue;
    var nx=np.x*W+Math.sin(time*np.sp+np.ph)*16+mouseX*-34*np.z;
    var ny=((np.y*H-scrollCur*0.09*np.z-time*13*np.z)%H+H)%H+mouseY*-24*np.z;
    var ntw=0.35+0.65*Math.abs(Math.sin(time*np.sp*1.7+np.ph));
    ctx.beginPath();ctx.arc(nx,ny,np.r*np.z+0.4,0,TAU);
    ctx.fillStyle=rgba(ni%5===0?2:(ni%3===0?1:0),(0.14+0.42*ntw*np.z)*A);
    ctx.fill();
    if(ni%11===0){ /* occasional sparkle cross */
      ctx.strokeStyle=rgba(1,0.35*ntw*A);ctx.lineWidth=1;
      var sr2=5+4*ntw;
      ctx.beginPath();
      ctx.moveTo(nx-sr2,ny);ctx.lineTo(nx+sr2,ny);
      ctx.moveTo(nx,ny-sr2);ctx.lineTo(nx,ny+sr2);ctx.stroke();
    }
    if(ni%9===0)diamond(nx,ny,4.5*np.z,rgba(0,0.22*ntw*A));
  }
  ctx.restore();

  /* --- corner HUD brackets --- */
  var inset=mobile?12:22,bl=mobile?30:48;
  ctx.strokeStyle=rgba(0,0.55*A);ctx.lineWidth=2.5;ctx.lineCap="square";
  var corners=[[inset,inset,1,1],[W-inset,inset,-1,1],
               [inset,H-inset,1,-1],[W-inset,H-inset,-1,-1]];
  for(var ci=0;ci<4;ci++){
    var c=corners[ci];
    ctx.beginPath();
    ctx.moveTo(c[0]+c[2]*bl,c[1]);ctx.lineTo(c[0],c[1]);
    ctx.lineTo(c[0],c[1]+c[3]*bl);ctx.stroke();
    diamond(c[0]+c[2]*14,c[1]+c[3]*14,3.5,rgba(1,0.7*A));
  }

  /* --- side scroll gauge (desktop): ticks fill with progress --- */
  if(!mobile){
    var gx=W-30,gy0=H*0.20,gy1=H*0.80,steps=28;
    ctx.strokeStyle=rgba(0,0.22*A);ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(gx,gy0);ctx.lineTo(gx,gy1);ctx.stroke();
    for(var gi=0;gi<=steps;gi++){
      var gy=gy0+(gy1-gy0)*(gi/steps),on=gi/steps<=prog;
      ctx.strokeStyle=rgba(on?1:0,(on?0.85:0.25)*A);
      ctx.lineWidth=on?2.5:1.5;
      ctx.beginPath();
      ctx.moveTo(gx-(gi%7===0?13:8),gy);ctx.lineTo(gx,gy);ctx.stroke();
    }
    diamond(gx,gy0+(gy1-gy0)*prog,6,rgba(1,0.95*A));
    var lx=30;
    ctx.strokeStyle=rgba(0,0.16*A);ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(lx,gy0);ctx.lineTo(lx,gy1);ctx.stroke();
    for(var li=0;li<=steps;li++){
      var ly=gy0+(gy1-gy0)*(li/steps);
      ctx.strokeStyle=rgba(0,0.22*A);ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx+(li%7===0?13:8),ly);ctx.stroke();
    }
  }
}

function drawStatic(){time=8;flare=0;sweepT=9;draw();}

function frame(now){
  if(document.hidden){running=false;return;}
  var dt=Math.min(50,now-(lastNow||now));lastNow=now;
  time+=dt/1000;
  /* buttery smoothing toward targets — the anti-shake core */
  var prevScroll=scrollCur;
  var kScroll=1-Math.exp(-dt/190),kProg=1-Math.exp(-dt/260);
  scrollCur+=(scrollTarget-scrollCur)*kScroll;
  progCur+=(progTarget-progCur)*kProg;
  if(Math.abs(scrollTarget-scrollCur)<0.05)scrollCur=scrollTarget;
  if(Math.abs(progTarget-progCur)<0.0004)progCur=progTarget;
  vel+=(((scrollCur-prevScroll)/Math.max(dt,1)*16.7)-vel)*0.08;
  mouseX+=(mouseTX-mouseX)*(1-Math.exp(-dt/240));
  mouseY+=(mouseTY-mouseY)*(1-Math.exp(-dt/240));
  for(var i=0;i<3;i++)for(var j=0;j<3;j++)
    cols[i][j]+=(colsT[i][j]-cols[i][j])*0.06;
  for(var ai2=0;ai2<3;ai2++)ambCur[ai2]+=(ambT[ai2]-ambCur[ai2])*0.035;
  flare*=Math.pow(0.35,dt/1000);
  if(sweepT<9)sweepT+=dt/1000;
  for(var w=shockwaves.length-1;w>=0;w--){
    shockwaves[w].r+=dt*0.0011;
    shockwaves[w].a*=Math.pow(0.22,dt/1000);
    if(shockwaves[w].a<0.02||shockwaves[w].r>1.45)shockwaves.splice(w,1);
  }
  draw();
  requestAnimationFrame(frame);
}
function kick(){
  if(reduced||running)return;
  running=true;lastNow=0;requestAnimationFrame(frame);
}
document.addEventListener("visibilitychange",function(){
  if(!document.hidden)kick();
});
resize();
readScroll();scrollCur=scrollTarget;progCur=progTarget;
if(reduced)drawStatic();else kick();
})();
