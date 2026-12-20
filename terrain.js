'use strict';
// Illustrations are schematic. Only the auction control represents a numerical model.
function drawing(canvas,w,h) {
  const c=canvas.getContext('2d');
  c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  const dot=(x,y,r,fill,stroke=null,lw=1)=>{
    c.beginPath(); c.arc(x,y,r,0,2*Math.PI); c.fillStyle=fill; c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
  };
  const path=(points,color,lw=1,fill=null)=>{
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(fill){c.fillStyle=fill;c.fill()}
    if(color){c.lineWidth=lw;c.strokeStyle=color;c.stroke()}
  };
  const box=(x,y,w,h,r,fill,stroke=null,lw=1)=>{
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
  };
  const grad=(colors,a=0,b=0,x=w,y=h)=>{
    const g=c.createLinearGradient(a,b,x,y);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
  };
  return {c,dot,path,box,grad};
}
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const gauss=(x,y)=>Math.exp(-x*x-y*y);
function plot(angle=0) {
  const surface=document.getElementById('surface');
  const {c,dot,path,grad}=drawing(surface,600,410);
  c.clearRect(0,0,600,410);
  const project=(u,v,z)=>[300+u*(209+angle)+v*(-81+angle),253+u*33+v*88-z*169];
  const height=(u,v)=>1.12*gauss((u-.21)*2.4,(v+.22)*1.94)
    +.56*gauss((u+.55)*2.9,(v-.22)*2.7)+.19*gauss((u-.83)*4,(v-.4)*2.2);
  const model=(u,v)=>project(u,v,height(u,v));
  const edge=grad(['#dbeaff','#2f62ff','#1748f4','#83bcff'],0,100,590,310);
  for(let k=0;k<=32;k++){
    const u=k/16-1;
    for(let j=0;j<=32;j++){
      const v=j/16-1;dot(...project(u,v,-.1),.93,'#abc7fc');
    }
  }
  for(const p of [[-.58,.21],[.21,-.22]]){
    const [x,y]=model(...p);
    c.setLineDash([3,4]);path([[x,y-47],[x,y]],'#5a88fd',1); c.setLineDash([]);
    dot(x,y-47,4.6,'white','#2354f4',1.9);
  }
  // Draw the mesh back to front. Each ribbon hides the lines behind its crest.
  const M=72,N=80;
  let back;
  for(let j=0;j<=M;j++){
    const v=j*2/M-1;
    const front=times(N+1,i=>model(2*i/N-1,v));
    if(back){
      path([...back,...front.slice().reverse()],null,0,'rgba(255,255,255,.93)');
      path([...back,...front.slice().reverse()],null,0,grad(['#80acff91','#9dc8ff66','#f2f9ff38'],0,30,0,345));
      front.forEach((p,i)=>{
        path([back[i],p],i%4===0?'#487bf4de':'#6294efb3',i%4===0?.84:.6)
      });
    }
    c.globalAlpha=.7+Math.sin((j/M)*Math.PI)*.3;
    path(front,edge,j%4===0?1.14:.83);c.globalAlpha=1;back=front;
  }
  for(const [u,v] of [[-.58,.21],[.21,-.22],[.78,.43],[-.12,.4]]){
    const [x,y]=model(u,v);
    if(v<.41 && u>-.3 || u<-.4) {
      dot(x,y,10,'#2b58ff35'); dot(x,y,5.4,'#1d4cfa','white',2)
    }
  }
}
function layout(){
 const hero=document.getElementById('surface');
 const w=hero.parentElement.offsetWidth,h=hero.parentElement.offsetHeight;
 const bw=Math.min(w,h*1.59);
 hero.style.width=bw+'px';hero.style.height=Math.min(h,bw*.69)+'px';
 hero.style.left=(w-bw)/2+'px';hero.style.top=(h-Math.min(h,bw*.69))/2+'px';
}
plot(); layout();
window.addEventListener('resize',layout);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(pointer:fine)').matches){
  const el=document.getElementById('surface');let tick, last=0;
  el.addEventListener('pointermove',e=>{
    const angle=Math.round((e.offsetX/el.clientWidth-.5)*39);
    if(!tick&&last!==angle){last=angle;tick=requestAnimationFrame(()=>{plot(angle);tick=null})}
  });
  el.addEventListener('pointerleave',()=>{cancelAnimationFrame(tick);tick=null;last=0;plot()});
}

const blue='#214ef3';
function auction({c,dot,path,box,grad}){
  box(0,0,540,210,0,grad(['#e1eaff','#f2f6ff','#dee9ff']));
  for(let i=0;i<24;i++)path([[i*24,0],[i*24,210]],'#bdd2fe88',.7);
  for(let i=0;i<10;i++)path([[0,i*24],[540,i*24]],'#bdd2fe88',.7);
  const curve=(x,p,t,h)=>174-h*gauss((x-p)/t,0);
  for (const [p,t,h,col,fill] of [[202,91,94,'#819cf9',['#91afffcc','#b8ceff11']],[316,74,135,blue,['#2452f6ed','#477aff1c']]]){
    const pts=times(251,i=>[20+2*i,curve(20+2*i,p,t,h)]);
    path(pts,col,2.4,grad(fill,0,50,0,180));
    for(let k=32;k<516;k+=4)path([[k,174],[k,curve(k,p,t,h)]],col+'77',.7);
  }
  path([[24,174],[516,174]],'#9eb9f4');
  for(const [x,y,col] of [[202,80,'#819cf9'],[316,39,blue]]){
    c.setLineDash([4,4]);path([[x,y],[x,174]],col,1.3);c.setLineDash([]);
    dot(x,y,6,col,'white',2.5)
  }
}
function cue({c,dot,path,box,grad}){
  box(0,0,540,210,0,grad(['#d5f4f0','#e9fcf3','#c3f0e4']));
  c.save();c.translate(272,103);c.transform(.94,.34,-.91,.46,0,0);
  for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++){
    box(i*58,j*54,53,49,4,(i+j)%3?'#ffffff9c':'#90dfc563','#8edac685');
  }
  c.lineJoin='round';c.lineCap='round';
  const route=[[-95,99],[2,99],[2,0],[49,0],[49,-82]];
  path(route,'#fff',13);path(route,'#079875',6);
  dot(-95,99,10,'#079875','#fff',4);
  c.restore();
  const pin=new Path2D('M423 44c0 21-29 41-29 41s-29-20-29-41a29 29 0 0 1 58 0z');
  c.fillStyle=grad(['#04ce98','#037a68'],365,15,415,80);c.fill(pin);
  dot(394,44,10,'#fff');
  c.shadowBlur=23;c.shadowColor='#00755b41';c.shadowOffsetY=8;
  box(84,31,151,63,21,'white');c.shadowBlur=0;c.shadowOffsetY=0;
  path([[102,85],[102,106],[127,88]],null,0,'white');
  for(const x of [127,158,189])dot(x,62,6.4,'#08ab82');
}
function briefing({c,dot,path,box,grad}){
  box(0,0,540,210,0,grad(['#ffe3c5','#fff2de','#ffe2cc']));
  for(let i=0;i<3;i++){
    c.save();c.translate(270+(i-1)*103,114+(i===2?-4:12));c.rotate((i-1)*.19);
    c.shadowColor='#99461621';c.shadowBlur=40;
    box(-87,-80,174,200,12,i===2?'#fff':'#fff9f2','#f4c69c');
    c.shadowBlur=0;
    box(-65,-56,66,8,4,'#b9753b');
    for(let j=0;j<7;j++){
      if(i===2&&[1,2].includes(j))box(-69,-38+j*16,139-(j%2)*25,14,3,'#ffce8e');
      box(-65,-33+j*16,130-(j%2)*25,4,2,i===2?'#b08e79':'#eac9b0')
    }
    c.restore();
  }
  c.fillStyle='#e9791e';c.fill(new Path2D('M121 31 Q121 64 88 66 Q121 68 121 101 Q124 68 156 66 Q124 63 121 31'));
}
function graph({dot,path,box,grad}){
  box(0,0,540,210,0,grad(['#eee9ff','#f7f2ff','#e5ddff']));
  const nodes=[[84,44],[42,139],[152,113],[192,36],[241,152],[342,85],[388,174],[463,55],[495,138],[278,14],[109,188],[245,72],[308,197],[425,103],[196,202]];
  nodes.forEach((a,i)=>nodes.slice(i+1).forEach(b=>{
    if(Math.hypot(a[0]-b[0],a[1]-b[1])<154)path([a,b],'#a586dfaa',1.3)
  }));
  nodes.forEach(([x,y],i)=>{
    const r=[2,5,4].includes(i)?15:[3,8,10,11].includes(i)?8:5;
    if(r>10)dot(x,y,r+10,'#7445da20');
    dot(x,y,r,r>10?'#703ade':'#b29ce9','white',2);
  });
}
// A schematic sequence of searches branching from the same starting point.
function sessions({c,dot,path,box,grad}){
  box(0,0,540,210,0,grad(['#d3edff','#ebf6ff','#cdeaff']));
  for(let i=0;i<22;i++)for(let j=0;j<9;j++)dot(i*26+8,j*26+2,1.1,'#85b2f17d');
  const step=(x,y,u,v,width,clr)=>{
    const m=(x+u)/2;
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(m,y,m,v,u,v);
    c.strokeStyle=clr;c.lineWidth=width;c.stroke();
  };
  const branches=[[230,54,450,20],[230,54,475,81],[230,156,475,129],[230,156,450,190]];
  for(const b of branches)step(...b,3.4,'#7fb6f7');
  step(106,105,230,156,5,'#7fb6f7');
  step(106,105,230,54,6,blue);
  step(...branches[1],6,blue);
  for(const [x,y,r,col] of [[230,156,14,'#6eaff6'],[450,20,7,'#6eaff6'],[450,190,7,'#6eaff6'],[475,129,7,'#6eaff6'],[230,54,14,blue],[475,81,11,blue]]){
    dot(x,y,r+6,'#2068ff1c');dot(x,y,r,col,'#fff',3);
  }
  c.save();c.shadowBlur=25;c.shadowColor='#2c68bc49';c.shadowOffsetY=6;
  dot(94,105,46,'white');c.restore();
  dot(89,100,16,'#e4f4ff',blue,6);
  c.lineCap='round';path([[101,112],[116,127]],blue,6.5);
}
// Two versions of the same fictional ad. The pointer illustrates a reader's choice.
function adCopy({c,dot,path,box,grad}){
  box(0,0,540,210,0,grad(['#fbdfeb','#fff3f5','#ffdfda']));
  const accent='#c94271';
  for(let i=0;i<2;i++){
    const x=40+i*235,y=40;
    c.save();
    c.shadowColor='#8e234330';c.shadowBlur=24;c.shadowOffsetY=8;
    box(x,y,215,130,13,'white');c.restore();
    box(x+13,y+14,189,55,7,grad(['#fce6ed','#ffd3cf'],x,y,x+190,y+60));
    c.save();c.translate(x+108,y+45);
    c.beginPath();c.arc(0,-12,9,Math.PI,Math.PI*2);c.strokeStyle=accent;c.lineWidth=3;c.stroke();
    box(-16,-13,32,28,4,accent);
    dot(-8,-7,2,'white');dot(8,-7,2,'white');c.restore();
    box(x+14,y+81,i?94:132,8,4,accent);
    box(x+14,y+100,i?140:82,5,3,'#d3a7b9');
    box(x+14,y+111,i?76:104,5,3,'#ebc9d6');
  }
  c.save();c.lineJoin='round';c.shadowColor='#591c3d42';c.shadowBlur=12;
  path([[436,104],[444,165],[459,151],[476,178],[489,170],[473,144],[494,142],[436,104]],'white',4,'#9f2756');
  c.restore();
}
// A recommendation gallery drawn from simple shapes, without any customer imagery.
function recommendations({c,dot,path,box,grad}){
  box(0,0,540,210,0,grad(['#d9e7ff','#eff8ff','#d8f4fb']));
  for(const [x,y,rot,sky,range,shade] of [
    [126,113,-.12,'#d1dafa','#9faff0','#6976c9'],
    [414,113,.12,'#b7eee3','#7ad5c8','#139590'],
    [270,98,0,'#ace2ff','#74b8f3','#3477d8']
  ]){
    c.save();c.translate(x,y);c.rotate(rot);
    c.shadowColor='#16437939';c.shadowOffsetY=9;c.shadowBlur=26;
    box(-102,-68,204,136,10,'white');c.shadowColor='transparent';
    box(-95,-61,190,122,6,grad([sky,'#f9fafc'],0,-59,0,61));c.clip();
    dot(-52,-25,17,'#fff3c5');
    path([[-96,19],[-57,0],[-23,15],[38,-37],[96,8],[96,64],[-96,64]],null,0,range);
    path([[-96,3],[-32,36],[10,10],[49,31],[96,4],[96,64],[-96,64]],null,0,shade);
    c.restore();
  }
}
const artists={ocean:sessions,auctions:auction,cue,briefing,phrases:graph,
  'ad-copy':adCopy,'image-recommendations':recommendations};
document.querySelectorAll('[data-art]').forEach(el=>(artists[el.dataset.art]||graph)(drawing(el,540,210)));
const bid=document.getElementById('bid');
if(bid)bid.addEventListener('input',()=>{
  document.getElementById('amount').value=bid.value;
  document.getElementById('win').value=(Number(bid.value)*25)+'%';
});

// Preserve the case being read when switching languages or opening a shared URL.
function followSection(){
  const anchor=document.getElementById(location.hash.slice(1));
  if(anchor?.classList.contains('project')){
    const detail=anchor.querySelector('details');
    if(detail)detail.open=true;
  }
  for(const a of document.querySelectorAll('.lang a')){
    const dest=a.getAttribute('href').split('#')[0];
    a.setAttribute('href',dest+(anchor?location.hash:''));
  }
}
followSection();
window.addEventListener('hashchange',followSection);
