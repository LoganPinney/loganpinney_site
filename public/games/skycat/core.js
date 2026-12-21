// Physical positions use normalized camera registration. Rendering and sound are clients.
(function(root,factory){
  const exported=factory();
  if(typeof module==='object' && module.exports)module.exports=exported;
  else root.SkyCore=exported;
})(globalThis,()=>{
  "use strict";
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const blend=(a,b,t)=>a+(b-a)*t;
  const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
  function at(points,x){
    if(x<=points[0][0])return points[0][1];
    for(let i=1;i<points.length;i++){
      const [u,v]=points[i], [l,h]=points[i-1];
      if(x<=u)return blend(h,v,clamp((x-l)/(u-l)));
    }
    return points[points.length-1][1];
  }
  const N=7, WIND_SECONDS=2.5, END_HOLD=6.2, TURN_SECONDS=8/24, REACH_SECONDS=5/24;
  const approach=(v,target,delta)=>Math.abs(target-v)<=delta+1e-8?target:v+Math.sign(target-v)*delta;
  function transfer(layout,t){
    const amount=clamp(t)*N;
    const links=layout.stars.map(([x,y],id)=>{
      const f=clamp(amount-id),[sx,sy]=layout.sockets[id],u=smooth(f);
      const wave=Math.sin(Math.PI*f);
      return {id,f,x:blend(x,sx,u)+wave*(.023-.007*id),y:blend(y,sy,u)-wave*(.065+.008*id),
        leaf:smooth((f-.24)/.75),socket:f>=1,spin:Math.PI*2*u};
    });
    const i=Math.min(N-1,Math.floor(amount)),u=smooth(amount-i);
    return {links,tailEnd:blend(layout.tailStations[i],layout.tailStations[i+1],u),seated:Math.floor(amount)};
  }
  class Journey{
    constructor(layout,emit=()=>{}){
      this.layout=layout;this.emit=emit;
      if(layout.stars.length!==N || layout.sockets.length!==N || layout.deck.length!==N+1 || layout.tailStations.length!==N+1)throw Error('Invalid chart');
      this.reset();
    }
    reset(){
      this.x=this.layout.start;this.facing=1;this.t=0;this.time=0;this.stage='borrow';
      this.gait=.35;this.velocity=0;this.acting=false;this.pose='WindWheel';this.poseTime=0;
      this.heading=1;this.turnTarget=1;this.reach=1;this.gripHold=1.3;this.engaging=false;
      this.gather=false;
      this.ending=0;this.idle=0;this.actionSide=-1;this.lastRing=-1;
      this.footstep=0;this.lastStepAt=-1;this.windTime=0;
    }
    get y(){return at(this.layout.deck,this.x)}
    get heightAngle(){
      const offset=this.layout.pawSpan||.024;
      const rise=at(this.layout.deck,this.x+offset)-at(this.layout.deck,this.x-offset);
      return Math.atan2(rise*this.layout.image[1],2*offset*this.layout.image[0]);
    }
    get wheel(){
      const a=this.layout;
      if(this.stage==='borrow' && Math.abs(this.x-a.stand[0])<.074 && this.x<=a.lip[0]-a.edge+1e-7)return 0;
      if((this.stage==='cross'||this.stage==='return') && this.x>=a.lip[1]+a.edge-1e-7 && Math.abs(this.x-a.stand[1])<.074)return 1;
      return -1;
    }
    get mechanism(){return transfer(this.layout,this.t)}
    get endingDone(){return this.stage==='blink'&&this.ending>=END_HOLD}
    get skyEye(){
      if(this.stage!=='blink')return 0;
      const e=this.ending;
      // A greeting, Nib's reply, then one last slow shared look.
      return clamp(smooth((e-.16)/.57)-smooth((e-.96)/.49)+smooth((e-1.66)/.54)-smooth((e-3.99)/.53)+smooth((e-4.9)/.7));
    }
    step(elapsed,keys={}){
      const dt=clamp(Number.isFinite(elapsed)?elapsed:0,0,1/15);
      let left=dt;
      while(left>1e-10){const sec=Math.min(left,1/120);this.advance(sec,keys);left-=sec}
    }
    advance(dt,keys){
      const map=this.layout,oldX=this.x,oldPose=this.pose,oldAct=this.acting;
      const speed=map.stride/map.strideSeconds;
      this.time+=dt;this.acting=false;this.actionSide=-1;
      const side=this.wheel,dir=Number(!!keys.right)-Number(!!keys.left);
      this.engaging=!!keys.wind&&side>=0;
      const stand=this.engaging?map.stand[side]:this.x;
      const close=Math.abs(stand-this.x)<map.stride/14;
      const inPlace=this.engaging&&Math.abs(stand-this.x)<1e-7;
      this.gripHold=Math.max(0,this.gripHold-dt);
      if(this.engaging)this.turnTarget=side===0?1:-1;
      else if(dir&&this.stage!=='blink')this.turnTarget=dir;
      const turning=this.turnTarget!==this.heading;
      const poised=this.gripHold>0&&!dir&&!turning&&this.reach===1&&side>=0;
      if(this.stage==='blink'){
        const before=this.ending;
        this.ending=Math.min(END_HOLD,this.ending+dt);
        for(const [mark,sound] of [[.28,'wake'],[2.22,'purr'],[4.78,'return']]){
          if(before<mark&&this.ending>=mark)this.emit(sound,0,this.time);
        }
        this.reach=approach(this.reach,0,dt/REACH_SECONDS);
        this.pose=this.reach>0?'Reach':this.ending<2.24?'Look':this.ending<3.88?'SlowBlink':'Look';
        this.facing=-1;
      }else if(this.reach>0&&(!this.engaging||!close||turning)){
        // A short release can leave the paw on the ratchet without advancing the mechanism.
        if(poised)this.pose='WindWheel';
        else{this.reach=approach(this.reach,0,dt/REACH_SECONDS);this.pose='Reach'}
      }else if(turning){
        // Fold a sub-paw correction into the step around the forefeet.
        if(this.engaging&&close){
          const step=dt*2/TURN_SECONDS;
          const portion=Math.min(1,step/Math.abs(this.heading-this.turnTarget));
          this.x=blend(this.x,stand,portion);
        }
        this.heading=approach(this.heading,this.turnTarget,dt*2/TURN_SECONDS);
        if(Math.abs(this.heading)>1e-7)this.facing=Math.sign(this.heading);
        this.pose='Turn';
      }else if(this.engaging){
        if(!inPlace&&!close){
          // Step back to the marked stand when facing into the wheel from its far side.
          this.x=approach(this.x,stand,speed*dt);
          this.pose='Walk';
        }else if(this.reach<1){
          this.x=approach(this.x,stand,dt*speed);
          this.reach=approach(this.reach,1,dt/REACH_SECONDS);
          this.pose='Reach';
        }else{
          this.x=stand;this.acting=true;this.actionSide=side;this.gripHold=1.24;
          this.pose='WindWheel';
          if(side===1&&this.stage==='cross')this.stage='return';
          const dir=side===0?1:-1;
          const prev=this.t;
          this.t=clamp(this.t+dir*dt/WIND_SECONDS);
          if(this.t>=1-1e-9)this.t=1;
          if(this.t<=1e-9)this.t=0;
          this.windTime+=dt;
          const crossed=dir>0?Math.floor(this.t*N)-Math.floor(prev*N):Math.ceil(prev*N)-Math.ceil(this.t*N);
          if(crossed){
            const id=dir>0?Math.floor(this.t*N)-1:Math.ceil(this.t*N);
            this.emit('lock',id,this.time);this.lastRing=id;this.lastStepAt=this.time;
          }
          if(this.t===1){this.stage='cross';this.acting=false;this.actionSide=-1}
          if(this.t===0){this.stage='blink';this.acting=false;this.ending=0;this.actionSide=-1}
        }
      }else{
        let [a,b]=map.lane;
        if(this.stage==='borrow')b=map.lip[0]-map.edge;
        if(this.stage==='return')a=map.lip[1]+map.edge;
        this.x=clamp(this.x+speed*dt*dir,a,b);
        this.pose=Math.abs(oldX-this.x)>1e-10?'Walk':'Idle';
      }
      if(this.acting&&!oldAct)this.emit('start',this.actionSide,this.time);
      if(this.pose!=='Idle')this.gather=false;
      else if(oldPose==='Walk')this.gather=true;
      const distance=this.x-oldX;
      this.velocity=distance/dt;
      if(this.pose==='Walk'){
        const d=Math.abs(distance)/map.stride;
        if(oldPose!=='Walk')this.gait=.35;
        this.gait=(this.gait+distance*this.facing/map.stride+1)%1; this.footstep+=d*2;
        if(this.footstep>=1){this.footstep-=1;this.emit('paw',this.t===1?1:0,this.time)}
      }
      this.idle=this.pose==='Idle'?this.idle+dt:0;
      this.poseTime=oldPose===this.pose?this.poseTime+dt:0;
    }
  }
  return {Journey,transfer,at,clamp,smooth,blend,N,WIND_SECONDS,END_HOLD};
});
