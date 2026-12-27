import './styles.css';
const $=id=>document.getElementById(id),cv=$('cv'),ctx=cv.getContext('2d');
const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let img=sample(),art,tiles=[],amount=0,goal=0,mx=-999,my=-999,raf=0,timer;

function sample(){
  const c=make(600,750),g=c.getContext('2d');
  const oval=(x,y,a,b,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
  const bg=g.createLinearGradient(0,0,600,750);bg.addColorStop(0,'#2b6cff');bg.addColorStop(1,'#a02c9c');g.fillStyle=bg;g.fillRect(0,0,600,750);
  oval(300,330,230,270,'#3a1c14');oval(300,760,260,200,'#ff5c8a');oval(300,520,70,100,'#d89270');
  const s=g.createRadialGradient(260,280,30,300,340,230);s.addColorStop(0,'#ffe0c2');s.addColorStop(1,'#c67c5c');oval(300,345,160,205,s);
  oval(300,180,170,80,'#3a1c14');
  for(const x of[235,365]){oval(x,315,34,17,'#fff');oval(x,316,15,15,'#2a1208');oval(x,285,45,8,'#4a2216')}
  oval(300,400,20,10,'#b56a4e');oval(300,465,55,18,'#b8324f');oval(300,462,42,5,'#fff');
  return c;
}

function render(){
  const H=Math.min(1400,Math.round(900*img.height/img.width)),w=Math.min(900,Math.round(H*img.width/img.height));cv.width=w;cv.height=H;art=make(w,H);const a=art.getContext('2d');
   const size=+$('size').value,phrase=($('text').value.trim()||'codescribe')+' ';
  a.font=`800 ${size}px "Bricolage Grotesque",sans-serif`;a.textBaseline='top';a.fillStyle='#fff';
  const step=a.measureText(phrase).width,line=phrase.repeat(Math.ceil(w/step)+2);
  for(let y=0,i=0;y<H;y+=size*.95,i++)a.fillText(line,-((i*step*.37)%step),y);
   const p=make(w,H),g=p.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,w,H);
  const d=g.getImageData(0,0,w,H),px=d.data,hist=Array(256).fill(0);let total=0;
  const lum=i=>Math.round(.299*px[i]+.587*px[i+1]+.114*px[i+2]);
  for(let i=0;i<px.length;i+=4)if(px[i+3]){hist[lum(i)]++;total++}
  const edge=from=>{let n=0,v=from;while(v>=0&&v<=255&&n<total*.02){n+=hist[v];v+=from?-1:1}return v};
  const lo=edge(0),span=Math.max(40,edge(255)-lo);
  for(let i=0;i<px.length;i+=4){
    const t=Math.min(1,Math.max(0,(lum(i)-lo)/span));
    if($('mode').value==='color'){const L=lum(i),v=30+t*255,k=Math.min(3,v/Math.max(L,1));for(let j=0;j<3;j++)px[i+j]=v+(px[i+j]-L)*1.3*k}
    else px[i]=px[i+1]=px[i+2]=t*255;
  }
  g.putImageData(d,0,0);
   a.globalCompositeOperation='source-in';a.drawImage(p,0,0);
   tiles=[];const tw=size*2,th=size*.95*2;
  for(let y=0;y<H;y+=th)for(let x=0;x<w;x+=tw)
    tiles.push({x,y,w:Math.min(tw,w-x),h:Math.min(th,H-y),dx:(Math.random()-.5)*w*.8,dy:(Math.random()-.5)*H*.8});
  draw();
}

function draw(){
  raf=0;
  amount=matchMedia('(prefers-reduced-motion:reduce)').matches?goal:amount+(goal-amount)*.09;
  if(Math.abs(goal-amount)<.002)amount=goal;
  ctx.fillStyle='#000';ctx.fillRect(0,0,cv.width,cv.height);
  if(!amount&&mx<-900)ctx.drawImage(art,0,0);
  else for(const t of tiles){
    let x=t.x+t.dx*amount,y=t.y+t.dy*amount;
    const ax=x-mx,ay=y-my,dist=Math.hypot(ax,ay);
    if(dist<90){const f=(90-dist)*.5/(dist||1);x+=ax*f;y+=ay*f}
    ctx.drawImage(art,t.x,t.y,t.w,t.h,x,y,t.w,t.h);
  }
  if(amount!==goal)kick();
}
function kick(){if(!raf)raf=requestAnimationFrame(draw)}

function load(f){
  if(!f)return;
  const i=new Image(),u=URL.createObjectURL(f);
  i.onload=()=>{img=i;render();URL.revokeObjectURL(u);$('msg').textContent='Done. Move over the portrait to push the letters.'};
  i.onerror=()=>{$('msg').textContent='That file could not be opened. Try a JPG, PNG or WEBP.'};
  i.src=u;
}
$('file').onchange=e=>load(e.target.files[0]);
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();load(e.dataTransfer.files[0])});
for(const id of['text','size','mode'])$(id).addEventListener('input',()=>{$('sizev').textContent=$('size').value;clearTimeout(timer);timer=setTimeout(()=>{timer=0;render()},150)});
cv.onpointermove=cv.onpointerdown=e=>{const r=cv.getBoundingClientRect(),k=cv.width/r.width;mx=(e.clientX-r.left)*k;my=(e.clientY-r.top)*k;kick()};
cv.onpointerleave=cv.onpointercancel=()=>{mx=my=-999;kick()};
$('scatter').onclick=e=>{goal=goal?0:1;e.target.textContent=goal?'Rebuild':'Scatter';e.target.setAttribute('aria-pressed',!!goal);kick()};

(async()=>{
  const dl=(await window.claude?.use?.('downloads'))??{save:async({filename,data})=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }};
  $('save').hidden=false;
  $('save').onclick=()=>{
    const c=make(cv.width,cv.height),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.drawImage(art,0,0);
    c.toBlob(async b=>{try{await dl.save({filename:'codescribe-portrait.png',data:b});$('msg').textContent='Picture saved.'}catch{$('msg').textContent='The picture was not saved. Press Save picture to try again.'}});
  };
})();
render();
document.fonts.load('800 12px "Bricolage Grotesque"').then(render,()=>{});
