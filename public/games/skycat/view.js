// The printed plates and the controller share the orthographic projection in art/layout.json.
(()=>{
'use strict';
const {clamp,smooth,blend,transfer,at,WIND_SECONDS}=SkyCore;
const PI=Math.PI,TAU=2*PI;
const W=1920,H=1080;
const pixel=([x,y])=>[x*W,y*H];
function stamp(file){
  // Decode large sheets away from the display thread when supported.
  if(typeof createImageBitmap==='function'&&/^https?:$/.test(location.protocol)){
    return fetch('art/'+file).then(async r=>{
      if(!r.ok)throw new Error('Missing plate '+file);
      const bin=await r.blob();
      try{return await createImageBitmap(bin)}
      catch{return stampImage(file)}
    })
  }
  return stampImage(file)
}
function stampImage(file){
  return new Promise((resolve,reject)=>{
    const im=new Image();
    im.onload=async()=>{
      try{
        if(typeof im.decode==='function')await im.decode();
        if(typeof createImageBitmap==='function')return resolve(await createImageBitmap(im));
      }catch(_){/* The original HTML image also works on restrictive file URLs. */}
      resolve(im);
    };
    im.onerror=()=>reject(new Error('Missing plate '+file));
    im.src='art/'+file;
  });
}
function clipFrame(atlas,g){
  if(g.pose==='Turn'||g.pose==='Reach'){
    const track=atlas.tracks[g.pose];
    const progress=g.pose==='Turn'?1-Math.abs(g.heading):g.reach;
    return [track.frames[Math.round(clamp(progress)*track.period)],0];
  }
  if(g.gather&&g.pose==='Idle'){
    const t=atlas.tracks.Gather;
    const frame=Math.max(1,Math.round(g.idle*atlas.fps));
    if(frame<=t.span){
      const phase=g.gait*atlas.tracks.Walk.period;
      const dist=v=>Math.min(Math.abs(phase-v),atlas.tracks.Walk.period-Math.abs(phase-v));
      const index=t.strideKeys.reduce((best,v,i)=>dist(v)<dist(t.strideKeys[best])?i:best,0);
      return [t.frames[index*t.span+frame-1],0];
    }
  }
  if(g.pose==='Idle'&&g.scene==='spread'&&g.stage==='cross'&&g.x>g.layout.lip[0]&&g.x<g.layout.lip[1]){
    const phase=(g.idle-.225)%5;
    if(phase>0&&phase<1.10){
      const q=clamp(Math.min(phase,1.10-phase)/.407);
      return [atlas.tracks.Look.frames[Math.round(6*q)],0];
    }
  }
  const p=g.pose,track=atlas.tracks[p],frames=track.frames;
  let d=g.poseTime*atlas.fps;
  if(p==='Walk'){
    const index=Math.round(g.gait*track.period);
    return [frames[index%track.period],(index-g.gait*track.period)*atlas.stride/track.period];
  }
  if(p==='Look')d=g.ending>=3.88?track.period:d;
  if(p==='WindWheel')d=g.windTime*atlas.fps;
  if(p==='Idle')d=g.idle*atlas.fps;
  if(track.loop)d%=track.period;
  return [frames.find(f=>f.at+f.duration>d+1e-7)||frames[frames.length-1],0];
}
function footPlane(layout,frame,x,dir){
  const sample=u=>at(layout.deck,u/W)*H;
  const paws=frame.paws.filter(f=>f[2]<.4);
  const l=Math.min(...paws.map(f=>f[0]*dir)),r=Math.max(...paws.map(f=>f[0]*dir));
  let theta=0;
  for(let i=0;i<3;i++){
    const k=Math.cos(theta);
    theta=Math.atan2(sample(x+k*r)-sample(x+k*l),Math.max(.01,(r-l)*k));
  }
  const cs=Math.cos(theta),sn=Math.sin(theta);
  const y=paws.reduce((acc,p)=>acc+sample(x+p[0]*cs*dir)-sn*p[0]*dir,0)/paws.length;
  return {y,theta};
}
window.SpreadView=class{
  static stamp=stamp;
  static frame=clipFrame;
  constructor(ctx,data){
    this.c=ctx;this.m=data.layout;this.a=data.atlas;
    this.tail=this.m.tail.map(pixel);
    this.edges=this.tail.map(([x,y],i,pts)=>{
      const [l,u]=pts[Math.max(0,i-1)],[r,b]=pts[Math.min(i+1,pts.length-1)];
      const f=8.4/Math.hypot(b-u,r-l);
      return [(b-u)*f,(l-r)*f];
    });
  }
  async ready(){
    const m=this.m;
    this.sheets=[];this.prepared=false;this.book=null;
    [this.bank,this.sheets[0]]=await Promise.all([m.bank,this.a.sheets[0]].map(stamp));
    this.c.imageSmoothingEnabled=true;
    this.c.imageSmoothingQuality='high';
    this.c.lineJoin='round';this.c.lineCap='round';
  }
  prepare(){
    if(this.prepared)return null;
    if(!this.book)this.book=Promise.all([this.m.background,...this.a.sheets.slice(1)].map(stamp)).then(([sky,...rest])=>{
      this.back=sky;this.sheets.push(...rest);this.prepared=true
    });
    return this.book
  }
  part(key){
    const [x,y,w,h,u,v]=this.m.plates[key];
    this.c.drawImage(this.bank,x,y,w,h,u,v,w,h);
  }
  tilted(key,pivot,angle,x=0,y=0,size=1){
    const c=this.c,[u,v]=pixel(pivot);
    c.save();c.translate(u+x,v+y);c.rotate(angle);c.scale(size,size);c.translate(-u,-v);this.part(key);c.restore();
  }
  sky(e){
    this.part('sleeper');
    this.drawSkyEye(e,...pixel(this.m.eye),1,()=>this.part('awake'));
  }
  // A single ink contour at rest. Both scenes reveal the original iris
  // through the same aperture, with fixed corners at every opening.
  drawSkyEye(e,x,y,k,paintIris){
    const c=this.c,t=clamp(e);
    const left=[x-30*k,y-11*k],right=[x+29*k,y-7*k];
    const top=[x+k*blend(-18,-10,t),y+k*blend(13,-27,t),
               x+k*blend(4,10,t),y+k*blend(15,-23.5,t)];
    const low=[x+k*blend(-18,-21,t),y+13*k,
               x+k*blend(4,16,t),y+k*blend(15,31,t)];
    const across=([a,b,d,f],w=0)=>c.bezierCurveTo(a,b-w,d,f-w,...right);
    const back=([a,b,d,f],w=0)=>c.bezierCurveTo(d,f+w,a,b+w,...left);
    const inkLid=(curve,w)=>{
      c.beginPath();c.moveTo(...left);
      across(curve,w);back(curve,w);c.closePath();c.fill();
    };
    c.save();
    if(t>0){
      c.save();c.beginPath();c.moveTo(...left);
      across(top);back(low);c.closePath();c.clip();
      paintIris();c.restore();
    }
    c.fillStyle='#302129';
    if(t>0)inkLid(low,k*1.65*Math.min(1,t*6));
    inkLid(top,k*blend(2.85,2.2,t));
    c.restore();
  }
  thread(remaining){
    if(remaining<=.02)return;
    if(remaining>=this.tail.length-1){this.part('thread');return}
    const c=this.c,p=this.tail,n=Math.floor(remaining),f=remaining-n;
    const q=[0,1].map(i=>blend(p[n][i],p[n+1][i],f));
    c.save();c.beginPath();
    const edge=(i,s,z=p[i])=>c.lineTo(z[0]+this.edges[i][0]*s,z[1]+this.edges[i][1]*s);
    for(let i=0;i<=n;i++)edge(i,1);
    edge(n,1,q);edge(n,-1,q);
    for(let i=n;i>=0;i--)edge(i,-1);
    c.closePath();c.clip();this.part('thread');c.restore();
    c.beginPath();c.arc(q[0],q[1],3.6,0,TAU);c.fillStyle='#e6ae4e';c.fill();
    c.strokeStyle='#59352a';c.lineWidth=1.14;c.stroke();
  }
  bridge(links){
    const c=this.c,m=this.m;
    c.save();
    c.beginPath();c.rect(m.shore[0][0][0]*W-2,0,(m.lip[1]-m.lip[0])*W+4,H);c.clip();
    // Each section's right-hand brass hinge covers the next section's end grain.
    // Paint back to front without changing the physical order of the seven stars.
    for(let i=links.length-1;i>=0;i--){
      const {id,f}=links[i];
      if(f<.092)continue;
      const step=Math.min(m.hingeAngles.length-1,Math.floor((f-.092)*8.86));
      c.globalAlpha=smooth((f-.092)*9.54);
      this.part('span'+id+'_'+step);
    }
    c.restore();
  }
  flash(x,y,t,colour){
    const c=this.c;c.save();c.translate(x,y);
    c.globalAlpha=(1-smooth(t))*.89;
    c.strokeStyle=colour;c.lineWidth=1.56;
    for(let i=0;i<8;i++){
      c.rotate(PI/4);
      const a=19+9*t+(i%3)*3;
      c.beginPath();c.moveTo(a,0);c.lineTo(a+13-8*t,0);c.stroke()
    }
    c.restore();
  }
  exchange(g,links){
    const c=this.c,m=this.m;
    for(const {id,x,y,f,spin} of links){
      const u=x*W,v=y*H;
      const [sx,sy]=pixel(m.stars[id]),air=f>0&&f<1;
      if(air){
        const intensity=Math.sin(PI*f);
        const light=c.createRadialGradient(u,v,2,u,v,47);
        light.addColorStop(0,'rgba(255,200,79,.63)');light.addColorStop(1,'rgba(255,213,77,0)');
        c.fillStyle=light;c.fillRect(u-48,v-48,96,96);
        // A short fading pen trail follows the travelling jewel. No ghost copies of the star.
        c.save();
        for(let j=1;j<=7;j++){
          const sign=g.stage==='borrow'?-1:1,h=f+sign*j*.022;
          if(h<0||h>1)break;
          const prev=transfer(m,(id+h)/7).links[id];
          c.globalAlpha=(1-j/8)*intensity;
          c.beginPath();c.arc(prev.x*W+Math.sin(j*1.57)*3,prev.y*H,3.56-j*.36,0,TAU);
          c.fillStyle=j%2?'#aa692f':'#e9ab32';c.fill();
        }
        c.restore();
      }
      // Carry the crescent index unchanged from the hooked tip to socket zero.
      const size=1+Math.sin(PI*f)*.24-(id===0?.245:.149)*smooth((f-.716)/.284);
      const rotation=Math.sin(spin)*(id===0?.21:.63);
      this.tilted('star'+id,m.stars[id],rotation,u-sx,v-sy,size);
      const life=(g.time-g.lastStepAt)/.36;
      if(id===g.lastRing&&life>=0&&life<=1)this.flash(u,v,life,'#c07c32');
    }
  }
  hardware(g){
    const {c,m}=this;
    const power=g.stage==='restored'?smooth((g.time-g.returnedAt-.06)/.84):0;
    if(power>0){
      const [x,y]=pixel(m.lantern);
      c.save();c.globalAlpha=power;this.part('beacon');
      const lamp=c.createRadialGradient(x,y,15,x,y,103);
      lamp.addColorStop(0,'rgba(255,238,107,.18)');lamp.addColorStop(.45,'rgba(255,191,61,.23)');
      lamp.addColorStop(1,'rgba(254,166,58,0)');
      c.globalAlpha*=1-smooth((g.time-g.returnedAt-1.3)/2.3);
      c.fillStyle=lamp;c.fillRect(x-104,y-104,208,208);c.restore();
    }
    this.tilted('pointer',m.pointer,.068*Math.sin(g.time*.453)*(1-power));
    for(let i=0;i<2;i++){
      const borrow=i===0;
      const t=borrow?(g.stage==='borrow'?g.t:1):g.stage==='return'?1-g.t:g.stage==='restored'?1:0;
      const press=.5-.5*Math.cos(t*TAU*5);
      const sign=borrow?-1:1;
      this.tilted('wheel'+i,m.wheel[i],sign*t*TAU);
      const point=i===1&&g.notice==='door'&&g.time-g.lastHint<2.8?Math.sin(PI*(g.time-g.lastHint)/2.8)**.39:0;
      this.tilted('grip'+i,m.wheel[i],sign*.163*press-point*.49);
    }
  }
  leaf(g){
    if(g.t>0&&g.t<1||g.stage==='restored')return;
    for(let j=0;j<2;j++){
      const t=((g.time+[.31,5.7][j])%12.4)/4.31;
      if(t>1)continue;
      this.c.save();this.c.globalAlpha=smooth(t*8)*(1-smooth((t-.7)/.29));
      this.tilted('leaf'+j,this.m.drift[j],.4+t*4.1+Math.sin(t*TAU)*1.8,23*Math.sin(t*TAU*1.48)-28*t,271*t+18*t*t,.91);
      this.c.restore();
    }
  }
  cat(g){
    const c=this.c,m=this.m,a=this.a;
    const [f,drift]=clipFrame(a,g);
    const x=g.x*W+drift*g.facing;
    const {theta,y}=footPlane(m,f,x,g.facing);
    const [sheet,sx,sy]=f.sprite,[w,h]=a.cell;
    c.save();c.translate(x,y);c.rotate(theta);c.scale(g.facing,1);
    const shade=(u,v,rx,ry,alpha)=>{
      c.save();c.translate(u,v);c.scale(rx,ry);
      const p=c.createRadialGradient(0,0,0,0,0,1);
      p.addColorStop(0,'rgba(69,43,38,'+alpha+')');p.addColorStop(1,'rgba(78,43,32,0)');
      c.fillStyle=p;c.fillRect(-1,-1,2,2);c.restore();
    };
    shade(0,0,79,10,.21);
    for(const [px,py,pz] of f.paws)if(pz<11)shade(px+2.5,-py*.1908+.4,18,4.7,.67*(1-pz/11));
    const k=1/a.scale;
    c.drawImage(this.sheets[sheet],sx,sy,w,h,-a.anchor[0]*k,-a.anchor[1]*k,w*k,h*k);
    c.restore();
  }
}
})();
