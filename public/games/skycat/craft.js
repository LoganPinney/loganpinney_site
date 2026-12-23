// Working parts from T01, G01, R03, R05 and R01. The mechanisms use the guide's units.
(()=>{
'use strict';
const {branch,sparkle,ink,red,brass,blue,paper}=SkyPalette;
const {clamp,smooth,blend}=SkyCore;
const {text,path,loop,wash,compass,arrow}=SkyPen,pi=Math.PI,tau=2*pi;
const P=SkyWorld.prototype;
function disk(c,x,y,r,fill,line=ink,w=2){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill();
 if(w){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
}
function panel(c,x,y,w,h,r=8,fill=paper,line=ink){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();c.lineWidth=2.5;c.strokeStyle=line;c.stroke()
}
function needle(c,x,y,r,radians,colour,width){
 c.save();c.translate(x,y);c.rotate(radians);
 path(c,[[0,r*.18],[-width,-r*.43],[0,-r],[width,-r*.43],[0,r*.18]],ink,2,colour);
 c.restore()
}
function dial(c,x,y,r,minutes){
 disk(c,x,y,r+8,'#be8c43');disk(c,x,y,r,paper);loop(c,x,y,.89*r,brass,2);
 for(let i=0;i<60;i++){
  const a=i*tau/60,s=Math.sin(a),t=-Math.cos(a),z=i%5?.94:.89;
  path(c,[[x+s*r*.98,y+t*r*.98],[x+s*r*z,y+t*r*z]],ink,i%5?1.4:3.2)
 }
 for(let i=1;i<=12;i++){const a=i*pi/6;text(c,String(i),x+Math.sin(a)*r*.74,y-Math.cos(a)*r*.74,r*.183,ink,'normal')}
 needle(c,x,y,r*.56,minutes*pi/360,ink,r*.055);needle(c,x,y,r*.81,minutes*pi/30,red,r*.032);disk(c,x,y,r*.068,brass)
}
function motor(c,x,y,r,a,n=24){
 c.save();c.translate(x,y);c.rotate(a);
 for(let i=0;i<n;i++){c.rotate(tau/n);panel(c,-r*.071,-r*1.1,r*.142,r*.18,3,'#b17839')}
 disk(c,0,0,r,'#d09a4e');disk(c,0,0,r*.84,'#f3ce80');disk(c,0,0,r*.66,'#76442b');
 for(let i=0;i<6;i++){c.rotate(pi/3);panel(c,-r*.065,-r*.75,r*.13,r*.77,4,'#c59350')}
 disk(c,0,0,r*.22,'#e9b95c');disk(c,0,0,r*.113,'#4e352a');c.restore()
}
function bench(c,im,centre,scale){
 c.save();c.translate(960,540);c.scale(scale,scale);c.translate(-centre[0],-centre[1]);
 c.drawImage(im,0,0);c.restore();
 const grad=c.createLinearGradient(0,0,0,1080);grad.addColorStop(.55,'#3b231600');grad.addColorStop(1,'#2d140e66');
 c.fillStyle=grad;c.fillRect(0,0,1920,1080)
}
function handpaper(c,x,y,w,h){
 c.save();c.translate(x,y);
 c.shadowColor='#2f171348';c.shadowBlur=22;c.shadowOffsetY=15;
 path(c,[[0,0],[w*.33,-6],[w-3,2],[w,h*.49],[w-6,h],[w*.7,h-4],[4,h+3],[-4,h*.6],[0,0]],'#8e633d',3,'#fdf1ce');
 c.shadowColor='transparent';c.setLineDash([2,5]);c.strokeStyle='#b78a50';c.strokeRect(18,18,w-36,h-36);c.restore()
}
function ribbon(c,x,y,w,title){
 path(c,[[x-w/2,y-29],[x+w/2,y-29],[x+w/2-14,y],[x+w/2,y+29],[x-w/2,y+29],[x-w/2+14,y],[x-w/2,y-29]],ink,2,blue);
 text(c,title,x,y,33,paper)
}
function target(w,x,y,k,r=95){w.hit(x-r,y-r,r*2,r*2,k)}
P.insert=function(k,x=0,y=0,z=1,px=0,py=0,angle=0,flip=false){
 const c=this.c,m=this.art.craft,[u,v,w,h,left,top]=m.parts[k];
 c.save();c.translate(x,y);c.rotate(angle);c.scale(flip?-z:z,z);
 c.drawImage(this.bank.get(m.image),u,v,w,h,left-px,top-py,w,h);c.restore()
};
P.instrument=function(g){
 const p=g.puzzle,c=this.c;
 if(p.id==='seat'){this.windowSeat(g);return}
 if(p.id==='clock')this.clock(g);
 if(p.id==='plant')this.garden(g);
 if(p.id==='bind')this.bind(g);
 if(p.id==='pear')this.pear(g);
 if(p.id==='lamps')this.lamps(g);
 if(p.done){
  for(let i=0;i<7;i++){
   const f=clamp((g.time-p.at-.07*i)/1.8);
   sparkle(c,960+Math.sin(i*1.62)*490*(.52+f*.8),510+Math.cos(i*1.62)*230-f*240,Math.sin(f*pi)*18,'#ffe08b')
  }
 }
};
P.clock=function(g){
 const c=this.c,p=g.puzzle,t=g.time,n=p.value,im=this.bank.get(this.art.T01.background);
 const since=t-(p.at||0),swing=p.done?.17*Math.sin(since*3.25)*smooth(since/.54):-.14;
 c.save();c.translate(609,492);c.scale(2.43,2.43);c.translate(-512,-457);
 c.drawImage(im,0,0);
 this.part('T01','51-Hours',0,0,(n-610)*pi/360);this.part('T01','52-Minutes',0,0,(n-610)*pi/30);
 this.part('T01','53-Axle');this.part('T01','74-Pendulum',0,0,swing);c.restore();
 // The pinned proof is the tower's own 610-minute exposure.
 handpaper(c,1171,175,446,502);
 dial(c,1393,389,153,610);text(c,'10  ·  10',1394,602,54,blue,'normal');
 const xx=609,yy=856;
 motor(c,xx,yy,83,n*pi/30,28);
 motor(c,xx+131,yy+47,50,-n*pi/18,16);
 panel(c,xx-105,115,210,70,30,'#fdf1d8','#866044');
 text(c,(Math.floor(n/60)%12||12)+' : '+String(n%60).padStart(2,'0'),xx,153,52,blue,'normal');
 arrow(c,xx-153,yy,-1,1.04);arrow(c,xx+242,yy,1,1.04);
 target(this,xx-183,yy,'left',106);target(this,xx+221,yy,'right',115);
 target(this,xx,yy,'wind',78);target(this,1393,390,'wind',167);
 if(p.done){
  const len=475;
  c.save();c.translate(1702,300);c.rotate(swing);
  path(c,[[0,0],[0,len]],ink,13);path(c,[[0,0],[0,len]],'#e9bb69',8);
  disk(c,0,len,58,'#d6a052');branch(c,0,len-47,.8,-.3);c.restore();
  for(let i=0;i<3;i++)loop(c,1393,389,173+((since*32+i*12)%40),'#e8b24e',2,.16,.8);
  ribbon(c,1390,783,420,'Ten past ten')
 }else{
  const right=n===610;
  disk(c,1393,786,75,right?'#c98e40':blue,paper,4);
  c.save();c.translate(1393,786);c.rotate(.11*Math.sin(t*3.5));
  path(c,[[-36,18],[-26,6],[-23,-17],[-14,-31],[0,-38],[14,-31],[23,-17],[26,6],[36,18],[-36,18]],ink,2,'#f8d580');
  disk(c,0,26,8,'#f1aa42');c.restore();
  target(this,1393,786,'wind',94);
 }
};
function torn(i,x,y,w){
 const ys=[[0,-21,15,26,-15,14,0],[0,-28,23,-29,11,16,0],[0,19,-26,27,-23,-18,0]][i];
 return ys.map((dy,j)=>[x+w*j/6,y+dy])
}
function seal(c,x,y,type,k=1){
 c.save();c.translate(x,y);c.scale(k,k);
 if(type===0){
  c.beginPath();c.moveTo(0,-44);c.bezierCurveTo(-9,-17,-42,2,-25,24);c.bezierCurveTo(2,50,51,24,0,-44);
  c.fillStyle='#699ca7';c.fill();c.strokeStyle=blue;c.lineWidth=3;c.stroke();
 }else if(type===1){
  for(let j=0;j<7;j++){
   c.rotate(tau/7);c.beginPath();c.ellipse(0,-25,11,18,0,0,tau);c.fillStyle='#b75949';c.fill();c.strokeStyle=ink;c.lineWidth=1.9;c.stroke()
  }
  disk(c,0,0,12,'#e7ac49');
 }else branch(c,-16,33,1.14,-.06);
 c.restore()
}
P.garden=function(g){
 const c=this.c,p=g.puzzle,h=p.phase,t=g.time,n=p.value;
 bench(c,this.bank.get(this.art.G01.background),[1038,679],1.51);
 this.sio(295,924,414,1,p.done?'retrieve':'listen',p.done?t-p.at:t);
 if(h===0){
  handpaper(c,454,185,1035,652);
  const y=396,mx=963,w=248;
  const line=torn(1,mx-w/2,y,w);
  path(c,[[mx-w/2,235],[mx+w/2,235],...line.slice().reverse(),[mx-w/2,235]],ink,3,'#e2a649');
  seal(c,mx,310,2,1.22);
  for(let i=0;i<3;i++){
   const x=mx+(i-1)*308,yy=557;
   const active=i===n;
   const edge=torn(i,x-w/2,yy,w);
   path(c,[...edge,[x+w/2,722],[x-w/2,722],edge[0]],active?red:ink,active?5:2.5,active?'#efbc65':'#e4be7c');
   path(c,[[x-w/2+3,720],[x,608],[x+w/2-3,720]],'#a0733c',2.4);
   seal(c,x,625,0,.64);
   if(active){sparkle(c,x,779,19);path(c,[[x-100,771],[x-29,771]],brass,3);path(c,[[x+29,771],[x+100,771]],brass,3)}
   this.hit(x-w/2,yy-50,w,305,()=>{if(p.value===i)g.act();else{p.value=i;g.note('paper');g.save(true)}});
  }
  // Compare the selected edge directly under the torn top.
  path(c,torn(n,mx-w/2,y+16,w),red,4);
 }else if(h===1){
  handpaper(c,818,147,279,272);seal(c,957,278,2,1.9);
  panel(c,447,465,1078,361,9,'#905338');panel(c,469,488,1035,314,5,'#c18a53');
  for(let i=0;i<3;i++){
   const x=641+345*i;
   panel(c,x-142,512,284,255,7,n===i?'#f5d999':'#e6ba77',n===i?red:ink);
   disk(c,x,642,99,n===i?'#fff5d5':'#f4dfb1',ink,2);
   seal(c,x,639,i,1.55);if(i===n)this.beacon(x,466,t,1.34);
   this.hit(x-152,470,304,322,()=>{if(p.value===i)g.act();else{p.value=i;g.note('tap')}});
  }
 }else{
  const s=p.done?smooth((t-p.at-.34)/1.28):0;
  const angle=(p.done?1-smooth((t-p.at-.37)/.55):1)*n*.166;
  this.insert('B16',775,370,.52,661,447,angle,true);
  const lipX=775+Math.cos(angle)*273+Math.sin(angle)*129;
  const lipY=370+Math.sin(angle)*273-Math.cos(angle)*129;
  const x=1094,y=807;
  path(c,[[906,644],[1282,644],[1243,y],[941,y],[906,644]],ink,4,'#ad5e41');
  panel(c,880,598,422,65,8,'#d78451');disk(c,1093,733,50,'#f4cf87');seal(c,x,733,2,.95);
  c.fillStyle='#613931';c.beginPath();c.ellipse(1091,605,197,22,0,0,tau);c.fill();disk(c,x,595,12,'#ecd394');
  if(p.done||n){
   for(let i=0;i<14;i++){
    const r=(t*1.35+i*.142)%1;
    const a=p.done?clamp(1-(t-p.at)*1.5):.85;
    c.save();c.globalAlpha=a;
    const q=blend(lipX,1093+Math.cos(i)*64,r),dy=blend(lipY,589,r*r);
    path(c,[[q,dy],[q+3,dy+13]],'#365d63',8);
    path(c,[[q,dy],[q+2,dy+12]],'#d3f4f0',5);c.restore()
   }
  }
  if(s<.82)this.insert('Seed',x,599,.135,384,392);
  if(s>.002){
   c.save();c.translate(x,596);c.scale(.46+.54*s,s);this.insert('Two-Leaves',0,0,.56,397,602);c.restore();
   if(s>.93)sparkle(c,x+81,326,13)
  }
  panel(c,1447,225,96,568,36,'#fff5d8');panel(c,1462,759-n*96,66,Math.max(3,n*96),16,'#71acaf',blue);
  for(let i=0;i<=5;i++){
   const y0=759-i*96;
   path(c,[[i===3?1405:1464,y0],[i===3?1581:1497,y0]],i===3?'#c68d35':ink,i===3?11:3);
   this.hit(1400,y0-46,205,92,()=>{if(!p.done){p.value=i;g.note('tap')}});
  }
  sparkle(c,1607,471,19,'#ffd376');target(this,x,678,'wind',176)
 }
};
P.bind=function(g){
 const c=this.c,p=g.puzzle,t=g.time,h=p.phase,n=p.value;
 const im=this.bank.get(this.art.R03.background);
 if(h===2){
  c.save();c.translate(931,494);c.scale(2.36,2.36);c.translate(-1443,-568);c.drawImage(im,0,0);
  const z=p.pressure*28-28;
  this.part('R03','54-Screw',0,z);
  this.part('R03','55-Platen',0,z);
  c.restore();
  motor(c,1442,531,137,p.pressure*pi*3,30);
  loop(c,1442,531,172,'#ffe295',11,-pi/2,tau*p.pressure-pi/2+.01);
  sparkle(c,1442+172*Math.sin(tau*p.pressure),531-172*Math.cos(tau*p.pressure),14);
  this.hit(420,194,1240,747,'wind');return;
 }
 bench(c,im,[1024,677],1.35);
 handpaper(c,391,157,1140,741);
 const paperX=951,y=484,k=.736;
 const shift=h===1?n*44:h===0?54:0;
 const r=h===0?n*pi*.5:0;
 c.save();c.translate(paperX,y);c.scale(k,k);
 this.insert('west',0,0,1,720,480);
 this.insert('east',275,shift,1,995,480,r);
 if(p.done)this.insert('stitch',0,0,1,720,480);
 c.restore();
 if(h!==2){
  const water=(points)=>{
   c.save();c.lineCap='round';c.lineJoin='round';
   path(c,points,'#557978',16);path(c,points,'#94bab4',13);
   c.setLineDash([8,6]);path(c,points,'#f9ebc9',2.2);c.restore()
  };
  water([[622,269],[666,269],[731,248],[809,253],[874,296],[931,309],[959,302]]);
  c.save();c.translate(paperX+275*k,y+shift);c.rotate(r);
  water([[-195,-182],[-141,-193],[-73,-207],[23,-206],[109,-221],[173,-204]]);
  c.restore();
  if(h<2){
  c.save();c.setLineDash([3,6]);
  path(c,[[819,324],[866,327],[939,346]],blue,4.5);
  c.translate(paperX+275*k,y+shift);c.rotate(r);
  path(c,[[-214,-138],[-108,-124],[57,-124],[155,-173]],blue,4.5);c.restore();
  branch(c,882,347,.93,.24)
  }
 }
 if(h<=1){
  for(const d of [-1,1]){arrow(c,957+481*d,831,d,1.42);target(this,957+481*d,763,d===1?'right':'left',118)}
  compass(c,957,819,45,true);target(this,957,819,'wind',80)
 }else{
  for(const [i,x]of [907,1024].entries()){
   disk(c,x,512,16,'#b58144');disk(c,x,512,9,'#4e2e28');
   if(i===n&&!p.done)this.beacon(x,462,t);
   target(this,x,512,()=>{if(p.value===i)g.act();else{p.value=i;g.note('tap')}},58);
  }
  c.save();c.strokeStyle=red;c.lineWidth=9;c.lineCap='round';c.beginPath();
  if(h===3){c.moveTo(635,791);c.bezierCurveTo(747,664,776,819,907+117*n,512)}
  else{c.moveTo(907,512);c.quadraticCurveTo(960,p.done?525:404,p.done?1024:907+117*n,512)}
  c.stroke();c.restore();
  if(p.done){
   c.save();c.setLineDash([13,8]);
   path(c,[[1158,633],[1110,693],[974,730],[845,718],[785,616],[764,388],[811,307]],red,6);c.restore();
   branch(c,1127,664,.92,.16);ribbon(c,960,832,422,'The pear walk')
  }
 }
 this.v.actor(g,292,936,1.28,1,'Idle')
};
P.pear=function(g){
 const c=this.c,p=g.puzzle,h=p.phase,n=p.value,t=g.time;
 bench(c,this.bank.get(this.art.R05.background),[934,661],1.43);
 handpaper(c,426,146,1068,742);
 // The fulcrum and the two hooks are measured in the 1216-pixel prop plate.
 const f=h?blend(p.previous??n,n,smooth((t-(p.motion??-1))/.27))*.5:0;
 const delta=(1-f)*.127+(p.done?.025*Math.sin((t-p.at)*12)*Math.exp(-3*(t-p.at)):0);
 this.insert('stand',960,393,1,608,268);
 this.insert('beam',960,393,1,608,268,delta);
 const pan=[];
 for(let j=0;j<2;j++){
  const d=j*2-1;
  const x=960+d*298*Math.cos(delta)+16*Math.sin(delta),y=393+d*298*Math.sin(delta)-16*Math.cos(delta);
  this.insert(j?'bowl2':'bowl1',x,y,1,j?906:310,252);
  const lip=y+269;
  this.insert(j?'large':'small',x+d*7,lip,.5,j?709:349,579);
  pan.push([x,lip]);
  target(this,x,lip-70,()=>{
   if(p.done)return;
   const value=h?2-j*2:j;
   if(p.value===value)g.act();
   else{p.previous=p.value;p.value=value;p.motion=g.time;g.note('tap');g.save(true)}
  },145)
 }
 const x=blend(pan[1][0]-47,pan[0][0]+49,f),y=blend(pan[1][1],pan[0][1],f)-273*Math.sin(pi*f);
 this.insert('slice',x,y-21,.52,733,482,.12-f*.27);
 this.sio(1657,926,360,-1,'listen',t);this.v.actor(g,245,932,1.5,1,'Idle');
 if(!p.done){
  this.beacon(h?x:pan[n][0],h?y-213:pan[n][1]-217,t);
  if(h){arrow(c,749,789,-1,1.2);arrow(c,1171,789,1,1.2)}
 }else ribbon(c,960,799,421,'Half each')
};
P.lamp=function(x,y,s,t){
 const c=this.c;
 c.save();c.translate(x,y);c.scale(s,s);
 const glow=c.createRadialGradient(0,0,4,0,0,103+4*Math.sin(t*3));
 glow.addColorStop(0,'#fff8bb');glow.addColorStop(.25,'#ffdb76aa');glow.addColorStop(1,'#feb94b00');
 c.fillStyle=glow;c.fillRect(-113,-113,226,226);
 sparkle(c,0,-4,8+Math.sin(t*4),'#fffce0');c.restore()
};
P.lamps=function(g){
 const p=g.puzzle,c=this.c,t=g.time,dt=t-(p.pull??-10),from=dt<.34?Math.sin(pi*dt/.34):0;
 const z=3.24,m=this.art.R02;
 c.save();c.translate(960,427);c.scale(z,z);c.translate(-495,-430);
 c.drawImage(this.bank.get(m.background),0,0);
 for(const key of ['67-Hatch','25-Shutter-A','74-Door-A'])this.part('R02',key);
 c.restore();
 const glass=[[413,424],[495,504],[575,399]];
 for(const [i,[u,v]] of glass.entries()){
  const x=960+(u-495)*z,y=427+(v-430)*z;
  const on=p.pin&(1<<i),selected=p.value===i&&!p.done;
  if(on)this.lamp(x,y,z,t+i*.52);
  else{
   path(c,[[x-37,y-37],[x-32,y+21],[x+30,y+21],[x+38,y-37],[x-37,y-37]],'#604b34',2,'#244d56dd');
   path(c,[[x-17,y-21],[x-14,y+3]],'#cdb891',3)
  }
  const pull=827+(p.which===i?39*from:0);
  path(c,[[x,y+65],[x,pull-33]],'#473722',8);path(c,[[x-1,y+65],[x-1,pull-33]],'#d3963e',4);
  if(selected){wash(c,x,pull,86,'#fad85a',.7);loop(c,x,pull,64,paper,5)}
  disk(c,x,pull,46,selected?red:blue,ink,4);loop(c,x,pull,38,'#fed483',3);
  for(let j=-1;j<2;j++)if(Math.abs(i-j-1)<2)sparkle(c,x+18*j,pull,7,paper);
  if(!p.done)this.hit(x-112,y-96,224,1014-y,()=>{p.value=i;g.act()})
 }
 if(p.done){
  c.save();c.translate(1621,380);c.scale(2.74,2.74);c.translate(-1024,-210);
  const swing=.33*Math.sin(8*dt)*Math.exp(-1.31*dt);
  this.part('R02','28-Clapper',0,0,-swing*2);this.part('R02','29-Bell',0,0,swing);c.restore();
  for(let i=0;i<3;i++)loop(c,1621,423,192+i*29,'#fee478',5,.15,1.23)
 }
 // The wooden ledge under the original three lamps.
 c.save();c.translate(0,945);c.scale(3.36,3.36);
 c.drawImage(this.bank.get(m.background),314,687,388,40,0,0,388,40);
 c.drawImage(this.bank.get(m.background),314,687,224,40,387,0,224,40);c.restore();
 this.v.actor(g,390,951,1.57,1,'Idle');
};
P.windowSeat=function(g){
 const c=this.c,p=g.puzzle,m=this.art.seat;
 if(!m){this.card('R01');return}
 const video=this.film;
 const mark=SkyWalk.moments[p.phase];
 if(p.done||p.seconds>=m.duration-.0001){
  // An ended video can have dimensions but no drawable frame in Firefox.
  // Keep the last picture of this very take on the page until Return.
  video.pause();this.sheet(m.hold,0,60,1920,960);this.lastWindow=null
 }else{
  const hold=p.seconds>=mark-.0001;
  if(video.readyState>=2&&!video.seeking){
   const drift=Math.abs(video.currentTime-p.seconds);
   if(drift>(hold?.047:.16)){
    video.currentTime=p.seconds
   }else{
    if(!this.lastWindow){
     const page=document.createElement('canvas');page.width=1920;page.height=960;
     this.lastWindow={page,c:page.getContext('2d',{alpha:false}),time:-1}
    }
    const last=this.lastWindow;
    if(last.time!==video.currentTime){
     last.c.drawImage(video,0,0,1920,960);last.time=video.currentTime
    }
   }
   if(hold)video.pause();
   else if(video.paused)video.play().catch(()=>{})
  }
  // Keep one decoded frame across seeks. Drop it as soon as the study closes.
  if(this.lastWindow)c.drawImage(this.lastWindow.page,0,60);
  else this.sheet(m.image,0,60,1920,960)
 }
 if(!p.done&&p.seconds>=mark-.0001&&p.phase<3){
  const [x,y]=[[1060,703],[1212,900],[735,717]][p.phase];this.beacon(x,y,g.time,1.02)
 }
 this.hit(0,0,1920,1080,'wind')
};
})();
