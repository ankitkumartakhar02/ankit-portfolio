
/* ===== ShaderGradient background + Lottie animated icons =====
   Shader: WebGL fragment-shader flowing gradient (ShaderGradient style),
   colours follow the 5-palette switcher. Lottie: lottie-web player with
   palette-coloured animation data; static fallbacks stay if CDN fails. */
(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var PALETTES={
  armor:{bg:"#120605",a:"#b91c1c",b:"#d97706",c:"#7f1d1d",strength:1,bright:["#f2b544","#ff6b57","#ffd27a"],onAccent:"#2a1602"},
  sunset:{bg:"#0e0603",a:"#ea580c",b:"#e11d63",c:"#d97706",strength:1,bright:["#ffa25e","#ff7d9c","#ffc24d"],onAccent:"#2c1200"},
  nebula:{bg:"#080614",a:"#7c3aed",b:"#c026d3",c:"#0891b2",strength:1,bright:["#c4b5fd","#f0abfc","#67e8f9"],onAccent:"#ffffff"},
  midnight:{bg:"#05070c",a:"#1e3a5f",b:"#155e75",c:"#92600a",strength:.85,bright:["#e8f4ff","#7dd3fc","#f2b544"],onAccent:"#0a1420"},
  jarvis:{bg:"#030d16",a:"#0891b2",b:"#0369a1",c:"#92600a",strength:1.05,bright:["#67e8f9","#38bdf8","#f5c04e"],onAccent:"#03222e"}
};
function palette(){return PALETTES[document.documentElement.getAttribute("data-palette")]||PALETTES.armor;}
function rgb(hex){var n=parseInt(hex.slice(1),16);return[((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255];}

/* ---------- ShaderGradient (WebGL) ---------- */
var canvas=document.getElementById("shaderBg");
var gl=null;
try{gl=canvas.getContext("webgl",{alpha:false,antialias:false,depth:false,stencil:false})||canvas.getContext("experimental-webgl");}catch(e){gl=null;}
if(!gl){canvas.style.display="none";}
else{
  var vs="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var fs=[
  "precision highp float;",
  "uniform float uTime;uniform vec2 uRes;uniform vec2 uMouse;uniform float uStrength;",
  "uniform float uScroll;uniform vec3 uAmbient;",
  "uniform vec3 uBg;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;",
  "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
  "float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);",
  "return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}",
  "float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(11.3,7.9);a*=.5;}return v;}",
  "void main(){",
  "vec2 uv=gl_FragCoord.xy/uRes;vec2 p=uv;p.x*=uRes.x/uRes.y;",
  "float t=uTime*.045;",
  /* deep lab base: darker at the floor, faint cool lift at the ceiling */
  "vec3 col=mix(uBg*0.55,uBg*1.7+vec3(0.008,0.012,0.02),pow(uv.y,1.4));",
  "vec2 warp=vec2(fbm(p*1.5+t+uScroll*0.6),fbm(p*1.5+vec2(5.2,1.3)-t-uScroll*0.4));",
  "vec2 q=p+(warp-.5)*1.5+(uMouse-.5)*.20+vec2(0.,uScroll*1.15);",
  "float n1=fbm(q*1.35+vec2(t*.6,-t*.4));",
  "float n2=fbm(q*1.8+vec2(3.7,8.1)-vec2(t*.45,t*.55));",
  "float n3=fbm(q*1.15+vec2(9.2,2.8)+vec2(-t*.34,t*.45));",
  /* rich nebula clouds, additive like real light in haze */
  "col+=uA*pow(smoothstep(.34,.96,n1),2.1)*.42*uStrength;",
  "col+=uB*pow(smoothstep(.38,.97,n2),2.2)*.46*uStrength;",
  "col+=uC*pow(smoothstep(.46,.98,n3),2.4)*.30*uStrength;",
  /* per-section ambient grade washing through the haze */
  "col+=uAmbient*pow(smoothstep(.36,.96,n2),2.0)*.30;",
  "col+=uAmbient*.045*(0.4+0.6*uv.y);",
  /* warm pool low-left vs cool wash top-right */
  "col+=vec3(1.,.42,.16)*pow(smoothstep(1.25,.1,distance(uv,vec2(.08,-.08))),2.)*.09;",
  "col+=uB*pow(smoothstep(1.2,.1,distance(uv,vec2(.95,1.05))),2.)*.16;",
  /* soft diagonal god-ray bands in the haze */
  "float ray=noise(vec2((uv.x+uv.y*.55)*5.5,uTime*.016));",
  "col+=uAmbient*pow(ray,3.2)*.13*uv.y;",
  /* filmic soft shoulder so highlights roll off like a camera */
  "col=vec3(1.)-exp(-col*1.55);",
  /* vignette + fine grain */
  "float vig=smoothstep(1.28,.42,distance(uv,vec2(.5,.46)));",
  "col*=mix(.62,1.,vig);",
  "col+=(hash(gl_FragCoord.xy+fract(uTime)*371.)-.5)*.028;",
  "gl_FragColor=vec4(col,1.);}"
  ].join("\n");
  function shader(type,src){var sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
    return gl.getShaderParameter(sh,gl.COMPILE_STATUS)?sh:null;}
  var vsh=shader(gl.VERTEX_SHADER,vs),fsh=shader(gl.FRAGMENT_SHADER,fs);
  if(!vsh||!fsh){canvas.style.display="none";gl=null;}
  else{
    var prog=gl.createProgram();gl.attachShader(prog,vsh);gl.attachShader(prog,fsh);gl.linkProgram(prog);
    gl.useProgram(prog);
    var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    var loc=gl.getAttribLocation(prog,"p");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    var U={};["uTime","uRes","uMouse","uStrength","uScroll","uAmbient","uBg","uA","uB","uC"].forEach(function(n){U[n]=gl.getUniformLocation(prog,n);});
    var ambCur=[.2,.6,.9],scrollCurS=0;
    var cur=null,target=null,strengthCur=0,strengthTarget=0;
    function setTarget(){var pal=palette();
      target=[rgb(pal.bg),rgb(pal.a),rgb(pal.b),rgb(pal.c)];strengthTarget=pal.strength;
      if(!cur){cur=target.map(function(c){return c.slice();});strengthCur=strengthTarget;}}
    setTarget();
    var mouse=[.5,.72],mouseTarget=[.5,.72];
    window.addEventListener("pointermove",function(e){
      mouseTarget=[e.clientX/window.innerWidth,1-e.clientY/window.innerHeight];},{passive:true});
    function resize(){
      /* soft haze needs less resolution than the HUD; cap backing at
         2560px wide so 4K stays rich without a huge fragment load */
      var scale=Math.min(window.devicePixelRatio||1,0.75,1280/Math.max(window.innerWidth,1));
      canvas.width=Math.max(2,Math.round(window.innerWidth*scale));
      canvas.height=Math.max(2,Math.round(window.innerHeight*scale));
      gl.viewport(0,0,canvas.width,canvas.height);
      if(reduced)draw(14);
    }
    var start=performance.now(),lastDraw=0,running=false;
    function draw(t){
      for(var i=0;i<4;i++)for(var j=0;j<3;j++)cur[i][j]+=(target[i][j]-cur[i][j])*.05;
      strengthCur+=(strengthTarget-strengthCur)*.05;
      mouse[0]+=(mouseTarget[0]-mouse[0])*.03;mouse[1]+=(mouseTarget[1]-mouse[1])*.03;
      var ambT=window.__ambientTarget||ambCur;
      for(var ai=0;ai<3;ai++)ambCur[ai]+=(ambT[ai]-ambCur[ai])*.03;
      var doc=document.documentElement,maxS=doc.scrollHeight-doc.clientHeight;
      var progS=maxS>0?Math.min(1,Math.max(0,(doc.scrollTop||window.pageYOffset||0)/maxS)):0;
      scrollCurS+=(progS-scrollCurS)*.05;
      gl.uniform1f(U.uTime,t);gl.uniform2f(U.uRes,canvas.width,canvas.height);
      gl.uniform2f(U.uMouse,mouse[0],mouse[1]);gl.uniform1f(U.uStrength,strengthCur);
      gl.uniform1f(U.uScroll,scrollCurS);gl.uniform3fv(U.uAmbient,ambCur);
      gl.uniform3fv(U.uBg,cur[0]);gl.uniform3fv(U.uA,cur[1]);gl.uniform3fv(U.uB,cur[2]);gl.uniform3fv(U.uC,cur[3]);
      gl.drawArrays(gl.TRIANGLES,0,3);
      canvas.classList.add("live");
    }
    function loop(now){
      if(document.hidden){running=false;return;}
      if(now-lastDraw>=42){lastDraw=now;draw((now-start)/1000);}
      requestAnimationFrame(loop);
    }
    function kick(){
      if(reduced){ /* static frame, but let palette colours settle */
        var n=0;(function settle(){draw(14);if(++n<70)requestAnimationFrame(settle);})();
        return;
      }
      if(!running){running=true;requestAnimationFrame(loop);}
    }
    window.addEventListener("resize",resize);
    document.addEventListener("visibilitychange",function(){if(!document.hidden)kick();});
    resize();kick();
    window.__shaderPalette=setTarget;
    window.__shaderKick=kick;
  }
}

/* ---------- Lottie animated icons ---------- */
function col(hex){var c=rgb(hex);return[c[0],c[1],c[2],1];}
function kf(t,s){return{t:t,s:s,o:{x:[.42],y:[0]},i:{x:[.58],y:[1]}};}
function layer(shapes,ks){return{ddd:0,ind:0,ty:4,nm:"l",sr:1,ao:0,
  ks:Object.assign({o:{a:0,k:100},r:{a:0,k:0},p:{a:0,k:[60,60,0]},a:{a:0,k:[0,0,0]},s:{a:0,k:[100,100,100]}},ks||{}),
  shapes:shapes,ip:0,op:90,st:0,bm:0};}
function grp(items){return{ty:"gr",it:items.concat([{ty:"tr",p:{a:0,k:[0,0]},a:{a:0,k:[0,0]},s:{a:0,k:[100,100]},r:{a:0,k:0},o:{a:0,k:100}}])};}
function ellipse(w,h,x,y){return{ty:"el",p:{a:0,k:[x||0,y||0]},s:{a:0,k:[w,h]}};}
function fill(hex){return{ty:"fl",c:{a:0,k:col(hex)},o:{a:0,k:100},r:1};}
function stroke(hex,w,dash,offsetAnim){var st={ty:"st",c:{a:0,k:col(hex)},o:{a:0,k:100},w:{a:0,k:w},lc:2,lj:2};
  if(dash){st.d=[{n:"d",nm:"d",v:{a:0,k:dash[0]}},{n:"g",nm:"g",v:{a:0,k:dash[1]}},
    {n:"o",nm:"o",v:offsetAnim?{a:1,k:[kf(0,[0]),{t:90,s:[-52]}]}:{a:0,k:0}}];}
  return st;}
function path(pts,closed){var v=pts,z=pts.map(function(){return[0,0];});
  return{ty:"sh",ks:{a:0,k:{i:z,o:z,v:v,c:!!closed}}};}
function spin(from,to){return{a:1,k:[{t:0,s:[from],o:{x:[.25],y:[.1]},i:{x:[.75],y:[.9]}},{t:90,s:[to]}]};}
function pulse(lo,hi,phase){phase=phase||0;
  return{a:1,k:[kf(0,[phase?hi:lo,phase?hi:lo,100]),kf(45,[phase?lo:hi,phase?lo:hi,100]),{t:90,s:[phase?hi:lo,phase?hi:lo,100]}]};}
function animData(size,layers){layers.forEach(function(l,i){l.ind=i+1;});
  return{v:"5.7.4",fr:30,ip:0,op:90,w:size,h:size,nm:"icon",ddd:0,assets:[],layers:layers};}

function buildLottie(kind,pal){
  var c1=pal.bright[0],c2=pal.bright[1],c3=pal.bright[2];
  if(kind==="orbit"){ /* React interfaces: orbiting rings + pulsing core */
    return animData(120,[
      layer([grp([ellipse(86,86),stroke(c1,5,[30,24])])],{r:spin(0,360)}),
      layer([grp([ellipse(58,58),stroke(c2,4,[15,13])])],{r:spin(360,0)}),
      layer([grp([ellipse(15,15,43,0),fill(c3)])],{r:spin(0,360)}),
      layer([grp([ellipse(24,24),fill(c1)])],{s:pulse(82,118)})
    ]);
  }
  if(kind==="nodes"){ /* API-connected: hub, satellites, flowing data lines */
    var sats=[[-38,-38],[38,-38],[-38,38],[38,38]],layers=[];
    sats.forEach(function(s,i){
      layers.push(layer([grp([path([[0,0],s]),stroke(c2,3,[6,7],true)])]));
    });
    sats.forEach(function(s,i){
      layers.push(layer([grp([ellipse(17,17,s[0],s[1]),fill(i%2?c3:c1)])],{s:pulse(78,122,i%2)}));
    });
    layers.push(layer([grp([ellipse(27,27),fill(c1)])],{s:pulse(85,115)}));
    layers.push(layer([grp([ellipse(11,11),fill("#141412")])]));
    return animData(120,layers);
  }
  if(kind==="launch"){ /* App prototypes: rising chevrons in an arc */
    var bounce={a:1,k:[kf(0,[60,70,0]),kf(45,[60,50,0]),{t:90,s:[60,70,0]}]};
    var bounce2={a:1,k:[kf(0,[60,92,0]),kf(45,[60,74,0]),{t:90,s:[60,92,0]}]};
    return animData(120,[
      layer([grp([ellipse(92,92),stroke(c2,4,[64,225])])],{r:spin(-90,270)}),
      layer([grp([path([[-24,8],[0,-16],[24,8]]),stroke(c1,8)])],{p:bounce}),
      layer([grp([path([[-24,8],[0,-16],[24,8]]),stroke(c3,8)])],{p:bounce2,o:{a:0,k:45}})
    ]);
  }
  if(kind==="spark"){ /* Contact: rotating 4-point sparkle */
    var star={ty:"sr",sy:1,pt:{a:0,k:4},p:{a:0,k:[0,0]},r:{a:0,k:0},
      ir:{a:0,k:11},is:{a:0,k:55},or:{a:0,k:36},os:{a:0,k:45}};
    var dots=[[-40,-34],[40,-34],[-40,34],[40,34]].map(function(s,i){
      return layer([grp([ellipse(9,9,s[0],s[1]),fill(pal.onAccent)])],
        {s:pulse(40,130,i%2),o:{a:0,k:75}});
    });
    return animData(120,dots.concat([
      layer([grp([star,fill(pal.onAccent)])],{r:spin(0,90),s:pulse(84,112)})
    ]));
  }
  /* orb: J.A.R.V.I.S. button */
  return animData(60,[
    layer([grp([ellipse(46,46),stroke(c1,4,[36,36])])],{r:spin(0,360),p:{a:0,k:[30,30,0]}}),
    layer([grp([ellipse(31,31),stroke(c2,3.5,[20,28])])],{r:spin(360,0),p:{a:0,k:[30,30,0]}}),
    layer([grp([ellipse(13,13),fill(c1)])],{s:pulse(80,120),p:{a:0,k:[30,30,0]}})
  ]);
}

var lottieItems=[];
function mountLottie(item){
  var pal=palette();
  if(item.anim){try{item.anim.destroy();}catch(e){}item.anim=null;}
  item.box.innerHTML="";
  var anim=window.lottie.loadAnimation({container:item.box,renderer:"svg",
    loop:true,autoplay:!reduced,animationData:buildLottie(item.kind,pal)});
  item.anim=anim;
  anim.addEventListener("DOMLoaded",function(){
    item.el.classList.add("lottie-live");
    if(reduced)anim.goToAndStop(32,true);
  });
  anim.addEventListener("data_failed",function(){item.el.classList.remove("lottie-live");});
}
function initLottie(){
  document.querySelectorAll("[data-lottie]").forEach(function(el){
    var box=el.querySelector(".lottie-box");if(!box)return;
    var item={el:el,box:box,kind:el.getAttribute("data-lottie"),anim:null};
    lottieItems.push(item);mountLottie(item);
  });
  if(!reduced&&"IntersectionObserver" in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        var item=lottieItems.filter(function(x){return x.el===en.target;})[0];
        if(!item||!item.anim)return;
        if(en.isIntersecting)item.anim.play();else item.anim.pause();
      });
    },{rootMargin:"80px"});
    lottieItems.forEach(function(item){io.observe(item.el);});
  }
}
var tries=0;
(function waitLottie(){
  if(window.lottie){initLottie();return;}
  if(++tries>40)return; /* CDN unreachable: static fallbacks remain */
  setTimeout(waitLottie,200);
})();

/* Palette switcher drives shader + lottie colours too */
var debounce=null;
new MutationObserver(function(){
  clearTimeout(debounce);
  debounce=setTimeout(function(){
    if(window.__shaderPalette){window.__shaderPalette();window.__shaderKick();}
    if(window.lottie)lottieItems.forEach(mountLottie);
  },60);
}).observe(document.documentElement,{attributes:true,attributeFilter:["data-palette"]});
})();
