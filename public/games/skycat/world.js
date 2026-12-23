// World plates, chapter cover and route. All coordinates in book space unless a plate is active.
(()=>{
'use strict';
const {clamp,blend,smooth}=SkyCore;
const {wash,light,flick,text,path,loop,compass,crescent,arrow}=SkyPen;
const W=1920,H=1080,T=2*Math.PI,ink='#33282a',brass='#bd8038',blue='#205054',red='#943a2e',paper='#fdf4df';
const round=(v)=>Math.round(v);
function branch(c,x,y,scale,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
 c.strokeStyle='#72583c';c.lineWidth=2.6;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(14,-33,34,-45);c.stroke();
 for(let i=0;i<2;i++){
  c.save();c.translate(10+8*i,-18-13*i);c.rotate(i?.55:-.86);
  c.fillStyle=i?'#7b9667':'#577a64';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-22,-15,0,-40);c.quadraticCurveTo(17,-18,0,0);
  c.fill();c.stroke();path(c,[[0,0],[0,-30]],'#ead393',1.6);c.restore()
 }
 c.restore()
}
function sparkle(c,x,y,size,col=brass){
 c.save();c.fillStyle=col;c.translate(x,y);c.scale(size,size);
 c.beginPath();c.moveTo(0,-1.6);c.quadraticCurveTo(.06,-.16,1,0);c.quadraticCurveTo(.09,.12,0,1.6);
 c.quadraticCurveTo(-.1,.08,-1,0);c.quadraticCurveTo(-.07,-.12,0,-1.6);c.fill();c.restore()
}
function diskMark(c,x,y,t){
 c.save();c.translate(x,y);c.scale(1+.05*Math.sin(t*3),1+.05*Math.sin(t*3));
 c.beginPath();c.arc(0,0,17,0,T);c.fillStyle='#27384f';c.fill();c.strokeStyle=paper;c.lineWidth=3;c.stroke();
 path(c,[[-11,-10],[-10,-21],[-2,-12],[4,-11],[11,-21],[11,-8]],'#27384f',3,'#27384f');
 for(const j of [-1,1]){sparkle(c,j*6,-3,2.8,'#f9d275')}path(c,[[-9,5],[8,5]],'#e76642',4);
 c.restore()
}
class World{
 constructor(c,v,art){
  this.c=c;this.v=v;this.art=art;this.bank=new Map();this.wait=new Map();this.targets=[];
  this.film=null;this.current='';this.coverTime=-9;this.seatMark=-1;
  this.retained=new Set([art.sio?.image]);this.scenery=false;this.pageKey='';
 }
 // Decoded plates vary from small pieces to 22 MiB pages. Keep the
 // current scene and its next camera together. Evict older, unpinned
 // images by their RGBA footprint, including late prefetch completions.
 trim(){
  let bytes=0;
  for(const im of this.bank.values())bytes+=im.width*im.height*4;
  const limit=this.scenery?80*1024*1024:0;
  for(const [name,im] of this.bank){
   if(bytes<=limit)break;
   if(this.retained.has(name))continue;
   bytes-=im.width*im.height*4;this.bank.delete(name);im.close?.()
  }
 }
 shelve(){
  this.scenery=false;this.pageKey='';this.retained=new Set([this.art.sio?.image]);
  this.pause();this.lastWindow=null;this.targets=[];this.trim()
 }
 load(name){
  if(!name||this.bank.has(name))return null;
  if(!this.wait.has(name))this.wait.set(name,SpreadView.stamp(name).then(image=>{
   this.bank.set(name,image);this.wait.delete(name);this.trim();return image
  },e=>{this.wait.delete(name);throw e
  }));
  return this.wait.get(name)
 }
 ensure(list){
  const out=list.filter(Boolean).map(x=>this.load(x)).filter(Boolean);
  return out.length?Promise.all(out):null
 }
 reserve(g){
  const a=this.art,needed=[],ahead=[];
  if(g.sheet)needed.push(a.atlas?.image);
  if(g.room){const m=a[g.room.art];needed.push(m.background,m.parts)}
  if(g.leg){
   const shot=this.lens(g);
   if(shot){
    needed.push(shot.image,shot.mask);
    const next=a.outside[g.where][a.outside[g.where].indexOf(shot)+(g.facing*g.leg.sign)];
    if(!g.sheet&&next&&Math.min(Math.abs(g.u-shot.end),Math.abs(g.u-shot.start))<3){
     ahead.push(next.image,next.mask);
    }
   }
  }
  if(g.where==='home'||g.where==='manor'){
   const s=a.outside?.[g.where]?.[0];needed.push(s?.image,s?.mask);
  }
  if(a.sio&&!g.atSky)needed.push(a.sio.image);
  if(['plant','bind','pear'].includes(g.puzzle?.id)&&a.craft)needed.push(a.craft.image);
  if(g.room?.task==='seat'&&a.seat){
   needed.push(a.seat.image,a.seat.hold);
   if(!this.film){
    const v=this.film=document.createElement('video');
    v.muted=true;v.playsInline=true;v.preload='auto';
    this.firstPicture=new Promise((ok,fail)=>{
     v.addEventListener('loadeddata',()=>{this.firstPicture=null;ok()},{once:true});
     v.addEventListener('error',()=>fail(Error('The window scene could not load.')),{once:true})
    });
    this.firstPicture.catch(()=>{});
    v.src='art/'+a.seat.movie;v.load()
   }
   if(g.puzzle&&this.firstPicture)return this.firstPicture
  }
  if(!g.puzzle||g.puzzle.id!=='seat'){this.pause();this.lastWindow=null}
  const key=needed.join('|')+'>'+ahead.join('|');
  if(!this.scenery||key!==this.pageKey){
   this.pageKey=key;this.scenery=true;
   this.retained=new Set([a.sio?.image,...needed,...ahead]);
   for(const name of this.retained){
    const im=this.bank.get(name);
    if(im){this.bank.delete(name);this.bank.set(name,im)}
   }
   this.trim();
   for(const name of ahead)this.load(name)?.catch(()=>{})
  }
  return this.ensure(needed)
 }
 pause(){if(this.film&&!this.film.paused)this.film.pause()}
 cover(canvas,t){
  if(t-this.coverTime<1/30&&t>=this.coverTime)return;
  this.coverTime=t;
  const c=canvas.getContext('2d'),v=this.v,prev=v.c;
  c.clearRect(0,0,1200,1200);c.save();c.lineJoin='round';c.lineCap='round';
  c.strokeStyle='#b9844866';c.lineWidth=1.6;c.setLineDash([2,8]);
  c.beginPath();c.moveTo(70,436);c.bezierCurveTo(80,55,388,12,719,94);c.stroke();c.setLineDash([]);
  for(const [i,[x,y,r]]of [[92,368,9],[133,268,13],[119,195,6],[219,98,11],[580,58,7],[718,94,14],[961,355,8]].entries())
    sparkle(c,x,y,r*(1+.18*Math.sin(t*2.2+i)));
  v.c=c;
  try{
   c.save();c.translate(364,136+Math.sin(t*.76)*4);c.scale(.84,.84);c.translate(-988,-191);
   const blink=clamp(1-Math.abs(t%8.6-5.4)/1.55);
   v.sky(.61*smooth(blink));v.thread(256);v.exchange({time:t,lastRing:-1,stage:'borrow',lastStepAt:-20},SkyCore.transfer(v.m,0).links);c.restore();
   const pose={pose:'Idle',scene:'walk',idle:t,gait:0,poseTime:t,facing:1};
   v.actor(pose,474,1163,1.26,1,'Idle');
   if(this.art.sio){
    const image=this.art.sio.image;
    if(this.bank.has(image))this.sio(671,1164,216,-1,'listen',t,c);
    else this.load(image)?.catch(()=>{});
   }
  }finally{v.c=prev;c.restore()}
 }
 pick(g,x,y){
  for(const h of this.targets.slice().reverse())if(x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h){
   if(typeof h.key==='function'){h.key();return}
   return h.key
  }
  if(g.sheet)return 'back';
  if(g.choices.length)return;
  if(g.puzzle)return g.puzzle.id==='seat'||g.puzzle.done?'wind':x<725?'left':x>1195?'right':'wind';
  return x<820?'left':x>1100?'right':'wind'
 }
 hit(x,y,w,h,key){this.targets.push({x,y,w,h,key})}
 sheet(id,x=0,y=0,w=W,h=H){const im=this.bank.get(id);if(im)this.c.drawImage(im,x,y,w,h)}
 part(key,id,dx=0,dy=0,angle=0,scale=1,at=null){
  const c=this.c,m=this.art[key],image=this.bank.get(m.parts);
  const [sx,sy,w,h,x,y,u,v]=m.layers[id],pin=at||[u,v];
  c.save();c.translate(pin[0]+dx,pin[1]+dy);c.rotate(angle);c.scale(scale,scale);
  c.drawImage(image,sx,sy,w,h,x-pin[0],y-pin[1],w,h);c.restore()
 }
 card(key,hide=[],changes={}){
  const c=this.c,m=this.art[key];
  c.save();c.scale(W/m.width,H/m.height);this.sheet(m.background,0,0,m.width,m.height);
  for(const id in m.layers){
   if(hide.includes(id))continue;
   if(typeof changes[id]==='function')changes[id]();
   else this.part(key,id,...(changes[id]||[]));
  }
  c.restore()
 }
 room(g){
  const c=this.c,t=g.time,k=g.room.art,d=this.art[k],changes={};
  const moving=k==='T01',flags=g.flags;
  if(moving){
   const delta=flags.clock?0:-60;
   changes['51-Hours']=[0,0,delta*Math.PI/360];changes['52-Minutes']=[0,0,delta*Math.PI/30];
   changes['74-Pendulum']=[0,0,flags.clock?.12*Math.sin(t*3.25):-.12];
   changes['69-Sheave']=[0,0,flags.clock?.08*Math.sin(t*3.25):0];
  }
  if(k==='R02'&&flags.lamps){
   changes['25-Shutter-A']=[-55,0];changes['25-Shutter-B']=[55,0];
   changes['59-Telescope']=[0,0,.16+.12*Math.sin(t*.64)];
   changes['28-Clapper']=[0,0,.09*Math.cos(t*3.2)];
  }
  if(k==='R03'&&flags.map)changes['55-Platen']=[0,6];
  if(k==='R05'&&flags.pear)changes['82-Slice']=[-85,0];
  let hidden=[];
  if(k==='G01'&&!flags.leaf)hidden.push('79-Flower');
  if(k==='R03'&&!flags.map)hidden.push('73-Plan-Stitch');
  if(k==='R01'&&flags.seat)changes['61-Stack']=[105,0];
  if(k==='G01'&&flags.leaf)hidden.push('65-Tray-packet');
  this.card(k,hidden,changes);
  const x=g.u*W;
  let y=({T01:937,G01:847,R03:914,R05:838,R01:891,R02:878})[k];
  if(k==='R02'){
   // Three equal rises on the left of the drum, the reverse on the way out.
   const w=Math.min(x,1920-x);
   for(let i=0;i<3;i++)y-=38*smooth((w-644-i*41)/34);
   if(flags.lamps)for(const [u,v]of [[388,399],[465,478],[538,378]])this.lamp(u,v,1,t)
  }
  if(k==='G01'){
   if(flags.leaf)branch(c,1352,708,.92,.04);
   const follow=Math.abs(g.u-.715)<.2;
   const packet=flags.leaf&&g.time-g.changed<3.5;
   this.sio(1562,y-15,231,g.u>.83?1:-1,packet?'retrieve':follow?'listen':'breathe',packet?t-g.changed:t);
  }
  if(k==='R05'&&g.flags.leaf)this.sio(1210,y-3,180,-1,'listen',t);
  if(k==='R01')this.sio(1278,y,193,-1,'breathe',t);
  this.v.actor(g,x,y,1.18,g.facing);
  const dest=flags[g.room.flag]&&g.room.to?.895:g.room.station;
  this.beacon(dest*W,y-208,t);
  if(Math.abs(g.u-g.room.station)<.156&&!g.flags[g.room.flag])this.hit(g.room.station*W-170,y-400,340,405,'wind');
  if(Math.abs(g.u-.9)<.1||Math.abs(g.u-.1)<.1)this.hit(x-145,y-480,290,490,'wind');
  if(g.flags.map&&k==='R03')branch(c,1015,827,.58,.4);
  this.ribbon(g.room.name)
 }
 ribbon(msg){
  const c=this.c;
  c.save();c.translate(960,1015);c.font='italic 32px Georgia';
  const w=c.measureText(msg).width+104;
  c.beginPath();c.roundRect(-w/2,-33,w,59,23);c.fillStyle='#fff5def1';c.fill();c.strokeStyle='#987047a8';c.lineWidth=1.35;c.stroke();
  sparkle(c,-w/2+23,-4,6);sparkle(c,w/2-23,-4,6);
  text(c,msg,0,-4,32,blue);c.restore()
 }
 beacon(x,y,t,r=1){
  const c=this.c,k=.9+.11*Math.cos(4.2*t);
  wash(c,x,y,43*k*r,'#ffed92',.69);sparkle(c,x,y+5*Math.sin(t*3.6),14*k*r,'#824221');
  sparkle(c,x,y+5*Math.sin(t*3.6),10*k*r,'#ffce5f')
 }
 sio(x,y,height,face,clip,t,c=this.c){
  const m=this.art.sio;if(!m||!this.bank.has(m.image))return;
  const track=m.tracks[clip]||m.tracks.listen;
  const idx=Math.floor(Math.max(0,t)*track.fps)%track.frames.length;
  const [sx,sy,w,h,u,v,drop]=track.frames[idx];
  const factor=height/m.ppm;
  c.save();c.translate(x,y);c.scale(factor*face,factor);
  c.save();c.scale(1,.13);wash(c,0,0,67,m.ink||'#492c28',.33*(1-drop*.6));c.restore();
  c.drawImage(this.bank.get(m.image),sx,sy,w,h,-u,-v,w,h);c.restore()
 }
 crossing(g){
  const c=this.c,v=this.v,t=g.time;
  const {links,tailEnd}=g.mechanism;
  c.drawImage(v.back,0,0);
  v.sky(g.skyEye);v.thread(tailEnd);v.bridge(links);v.hardware(g);v.leaf(g);v.exchange(g,links);v.cat(g);
  const target=g.returned?(g.skyBank==='east'?[1637,539]:[266,538]):g.stage==='borrow'?[540,612]:[1364,612];
  this.beacon(...target,t,1.12);
  if(g.focus!=='Map')this.hit(target[0]-146,target[1]-218,292,461,'wind');
  if(g.windingHere){
   this.hit(g.x*W-151,590,302,316,'wind');
   const f=g.stage==='borrow'?g.t:1-g.t;
   for(let i=0;i<7;i++){
    loop(c,843+39*i,880,9.4,'#744728',2.5);
    if(f*7>=i+.98)sparkle(c,843+39*i,880,9,'#bd7727')
   }
  }
  if(!g.intro&&matchMedia('(orientation:portrait)').matches)this.ribbon(g.returned?'The east and west banks':'The seven-star crossing')
 }
 lens(g){const shots=this.art.outside?.[g.where];return shots?.find(a=>g.u<=a.end+.0001)||shots?.at(-1)}
 projected(shot,u){
  const pts=shot.path;
  let lo=0,hi=pts.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(pts[m][0]<u)lo=m;else hi=m}
  const a=pts[lo],b=pts[hi],f=clamp((u-a[0])/(b[0]-a[0]));
  return [blend(a[1],b[1],f),blend(a[2],b[2],f),blend(a[3],b[3],f)]
 }
 pathScene(g){
  const shot=this.lens(g);if(!shot)return;
  const c=this.c,t=g.time,dir=g.leg.sign;
  const [px,py,angle]=this.projected(shot,g.u);
  const k=shot.zoom,offX=clamp(px-W*.5/k,0,shot.w-W/k),offY=clamp(py-H*.67/k,0,shot.h-H/k);
  const X=(x)=>(x-offX)*k,Y=(y)=>(y-offY)*k,ppm=k*shot.ppm;
  c.save();c.translate(-offX*k,-offY*k);c.scale(k,k);
  c.drawImage(this.bank.get(shot.image),0,0,shot.w,shot.h);
  if(g.flags.map){
   c.save();c.lineCap='round';c.setLineDash([12/k,14/k]);
   path(c,shot.path.map(p=>p.slice(1,3)),'#94372dc0',3.4/k);c.restore()
  }
  c.restore();
  const goal=this.projected(shot,g.u+dir*g.facing*1.84);
  if(g.companion){
   const [sx,sy]=this.projected(shot,g.guide);
   const j=g.jump,face=j?(j.from>j.to?1:-1):(g.guide>g.u?1:-1);
   // Keep both silhouettes readable when one waits by a threshold.
   const overlap=clamp(1.16-Math.min(g.guide,g.leg.length-g.guide));
   const shift=g.guide>g.leg.length/2?-1:1;
   this.sio(X(sx)+shift*ppm*.55*smooth(overlap),Y(sy)-ppm*.075*smooth(overlap),ppm*.98,face,j?'hop':'listen',j?(15+Math.round(j.t*29))/24:t)
  }
  if(g.where==='Gate'&&shot.start<=20&&shot.end>=20){
   const [x,y]=this.projected(shot,19.5);branch(c,X(x),Y(y)-6,1.07,-.57)
  }
  this.v.actor(g,X(px),Y(py),ppm/190,g.facing,g.pose,angle);
  if(shot.mask){
   const [x,y,w,h]=shot.cut;
   c.drawImage(this.bank.get(shot.mask),X(x),Y(y),w*k,h*k)
  }
  if(g.focus!=='Map'){
   this.beacon(X(px)+90*g.facing,Y(py)-178,t);
   this.hit(X(px)-175,Y(py)-287,350,398,'wind');
  }else this.beacon(X(goal[0]),Y(goal[1])-22,t,.82);
  this.ribbon(g.leg.name)
 }
 fork(g){
  const s=this.art.outside?.[g.where]?.[0];if(!s)return;
  const home=g.where==='home',v=this.v,c=this.c;
  c.save();c.translate(0,-174);this.sheet(s.image);
  const [u,y]=s.paw,x=home?u-172:u+61;
  v.actor(g,x,y,home?1.18:1.06,1,'Idle');
  if(!home||g.flags.seat)this.sio(x+(home?187:176),y-4,home?246:215,-1,'listen',g.time);
  if(s.mask)this.sheet(s.mask,...s.cut);
  c.restore();
  path(c,[[0,907],[1920,907]],'#a57d48',4);
  path(c,[[0,916],[1920,916]],'#af8c64',1.5);
  if(home){
   for(let i=0;i<11;i++)sparkle(this.c,334+i*129,224+72*Math.sin(i*4.81+g.time*.24),3+4*Math.abs(Math.sin(g.time+i)));
  }
 }
 // Registered landmarks remain on the route. Set the names in the intervening paper.
 chartLabels(g){
  const c=this.c,m=this.art,notes=m.mapNotes;
  c.font='italic 36px Georgia, "Times New Roman", serif';
  return Object.entries(notes).filter(([key])=>key!=='Pears'||g.flags.map).map(([key,[label,x,y]])=>
   ({key,label,x,y,w:Math.ceil(c.measureText(label).width)+43,h:62,point:m.atlas.points[key]}))
 }
 chartPosition(g){
  const a=this.art.atlas,k=a.points;
  if(g.atSky){
   const [left,right]=g.layout.lip,[first,last]=g.layout.lane;
   const [start,finish,t]=g.x<left?[k.Den,k.West,(g.x-first)/(left-first)]:
    g.x>right?[k.East,k.Observatory,(g.x-right)/(last-right)]:[k.West,k.East,(g.x-left)/(right-left)];
   return [blend(start[0],finish[0],t),blend(start[1],finish[1],t)]
  }
  if(!g.leg)return null;
  if(!this.chartRuns)this.chartRuns=new Map();
  if(!this.chartRuns.has(g.where)){
   const start=a.starts[g.where],end=Object.values(a.starts).find(v=>v>start)??a.route.length;
   const route=a.route.slice(start,end);
   if(end<a.route.length)route.push(a.route[end]);
   else route.push(k.Den);
   const d=[0];
   for(let i=1;i<route.length;i++)d.push(d[i-1]+Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]));
   this.chartRuns.set(g.where,{route,d})
  }
  const {route,d}=this.chartRuns.get(g.where),pos=clamp(g.u/g.leg.length)*d.at(-1);
  let i=1;while(i<d.length-1&&pos>d[i])i++;
  const t=(pos-d[i-1])/Math.max(.00001,d[i]-d[i-1]);
  return [0,1].map(j=>blend(route[i-1][j],route[i][j],t))
 }
 map(g){
  const c=this.c,v=this.v,a=this.art.atlas;
  if(!a)return;
  c.fillStyle=paper;c.fillRect(0,0,W,H);
  const current=({Survey:'Observatory',clockTower:'Clock',Seed:'Cottage',gardenCottage:'Cottage',Gate:'Footbridge',Pears:'Pears',home:'Den',
   sky:g.x>(g.layout.lip[0]+g.layout.lip[1])*.5?'Observatory':'Den'})[g.where]||'Manor';
  this.sheet(a.image);
  const k=a.points;
  c.save();c.setLineDash([5,11]);c.lineCap='round';
  path(c,g.flags.map?a.route:a.route.slice(0,a.starts.Return),g.flags.map?red:'#664b33a8',g.flags.map?5:3);c.restore();
  const {links,tailEnd}=g.mechanism;
  const unit=.375,dx=960-988*unit,dy=4;
  c.save();c.translate(dx,dy);c.scale(unit,unit);
  v.sky(g.skyEye);v.thread(tailEnd);c.restore();
  for(const q of links){
   const [u,w]=v.m.stars[q.id];
   const left=blend(k.West[0],k.East[0],q.id/7),right=blend(k.West[0],k.East[0],(q.id+1)/7);
   const x=blend(dx+u*W*unit,(left+right)/2,q.f);
   const y=blend(dy+w*H*unit,k.West[1],q.f)-Math.sin(Math.PI*q.f)*54;
   if(q.f>=.99999){
    path(c,[[left,y],[right,y]],'#594634',21);path(c,[[left+1,y],[right-1,y]],'#c69a60',16)
   }
   v.tilted('star'+q.id,v.m.stars[q.id],q.spin||0,x-u*W,y-w*H,blend(.44,.63,q.f))
  }
  const names=this.chartLabels(g);
  for(const {key,x,y,point:[px,py]}of names){
   path(c,[[x,y],[px,py]],'#fff5da',6);
   path(c,[[x,y],[px,py]],'#6e4a30',2.4);
   c.beginPath();c.arc(px,py,8,0,T);c.fillStyle=key===current?brass:paper;c.fill();c.lineWidth=3;c.strokeStyle='#613923';c.stroke()
  }
  for(const {key,label,x,y,w,h}of names){
   const selected=key===current;
   c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h/2);c.fillStyle=selected?blue:paper;c.fill();c.strokeStyle=selected?brass:'#76624e';c.lineWidth=selected?4:2.3;c.stroke();
   text(c,label,x,y-1,36,selected?paper:ink)
  }
  if(g.flags.leaf)branch(c,k.Footbridge[0]+17,k.Footbridge[1]-23,.8,.04);
  const here=this.chartPosition(g);
  if(here){
   const [x,y]=here;
   if(g.atSky){
    // Keep each star, even a travelling one, visible below Nib's pin.
    path(c,[[x-7,y-25],[x,y-12],[x+7,y-25]],paper,2,'#27384f')
   }
   diskMark(c,x,y-(g.atSky?40:0),g.time)
  }else this.beacon(...k[current],g.time,.86);
  this.ribbon(g.objective);
 }
 draw(g){
  const c=this.c;
  c.save();c.fillStyle=paper;c.fillRect(0,0,W,H);this.targets=[];
  if(g.sheet)this.map(g);
  else if(g.puzzle)this.instrument(g);
  else if(g.atSky)this.crossing(g);
  else if(g.leg)this.pathScene(g);
  else if(g.room)this.room(g);
  else this.fork(g);
  if(g.transition){
   c.fillStyle='rgba(255,248,227,'+(1-smooth(g.transition.time/g.transition.span))+')';c.fillRect(0,0,W,H)
  }
  c.restore();
 }
}
window.SkyWorld=World;
window.SkyPalette={branch,sparkle,ink,brass,blue,red,paper};
})();
