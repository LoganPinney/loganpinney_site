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
  class Crossing{
    constructor(layout,emit=()=>{},pages){
      this.pages=pages;
      this.layout=layout;this.emit=emit;
      if(layout.stars.length!==N || layout.sockets.length!==N || layout.deck.length!==N+1 || layout.tailStations.length!==N+1)throw Error('Invalid chart');
      this.reset();
    }
    reset(){
      this.x=this.layout.start;this.facing=1;this.t=0;this.time=0;this.stage='borrow';
      this.gait=.35;this.velocity=0;this.acting=false;this.pose='Idle';this.poseTime=0;
      this.heading=1;this.turnTarget=1;this.reach=0;this.gripHold=0;this.engaging=false;
      this.gather=false;
      this.ending=0;this.idle=0;this.actionSide=-1;this.lastRing=-1;
      this.footstep=0;this.lastStepAt=-1;this.windTime=0;
    }
    get y(){return this.page?.floor?this.page.floor/1080:at(this.layout.deck,this.x)}
    get heightAngle(){
      const offset=this.layout.pawSpan||.024;
      const rise=at(this.layout.deck,this.x+offset)-at(this.layout.deck,this.x-offset);
      return Math.atan2(rise*this.layout.image[1],2*offset*this.layout.image[0]);
    }
    get wheel(){
      if(this.scene!=='spread')return -1;
      const a=this.layout;
      if(this.stage==='borrow' && Math.abs(this.x-a.stand[0])<this.pages.spread.westRadius/1920 && this.x<=a.lip[0]-a.edge+1e-7)return 0;
      if((this.stage==='cross'||this.stage==='return') && this.x>=a.lip[1]+a.edge-1e-7 && Math.abs(this.x-a.stand[1])<this.pages.spread.standRadius/1920)return 1;
      return -1;
    }
    get mechanism(){return transfer(this.layout,this.t)}
    crossStep(dt,keys){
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
      else if(dir)this.turnTarget=dir;
      const turning=this.turnTarget!==this.heading;
      const poised=this.gripHold>0&&!dir&&!turning&&this.reach===1&&side>=0;
      if(this.reach>0&&(!this.engaging||!close||turning)){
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
          if(this.t===0){this.stage='restored';this.acting=false;this.ending=0;this.actionSide=-1}
        }
      }else{
        let [a,b]=map.lane;
        if(this.stage==='borrow')b=map.lip[0]-map.edge;
        if(this.stage==='return'||this.stage==='restored')a=map.lip[1]+map.edge;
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
        if(this.footstep>=1){this.footstep-=1;this.tap()}
      }
      this.idle=this.pose==='Idle'?this.idle+dt:0;
      this.poseTime=oldPose===this.pose?this.poseTime+dt:0;
    }
  }
  // A press belongs exclusively to the station where it began. Physical holds
  // survive a cut only as release guards. Movement is continuous within a view.
  const W=1920;
  const states={
    den:['trace','spread'], trace:['den'], spread:['den','dome','house'],
    dome:['spread','lens'], lens:['dome','bearing'], bearing:['spread'],
    house:['garden'], garden:['stair','reply'], stair:['landing','garden'],
    landing:['stair','reply'], reply:['atlas'], atlas:['garden']
  };
  class Journey extends Crossing {
    reset(){
      super.reset();
      this.hasTrace=false;this.bearing=false;this.returned=false;
      this.gateOpen=false;this.choice=null;this.complete=false;this.started=false;
      this.keys={};this.blocked={};this.winding=-1;this.trace=this.pages.trace.start;
      this.lens=this.pages.lens.start;this.lastHint=-99;this.lastPear=-99;
      this.shimmer=-99;this.lastFoot=-99;this.lastFootX=0;
      this.notice='';this.showChart=false;this.shutter=0;this.transition=null;
      this.woke=false;this.wakeAt=1.36;this.quickWake=null;this.risen=false;this.scene=null;this.ending=0;
      this.stair=0;this.lastMove=0;this.lastTread=-1;this.footColour=0;
      this.enter('den',this.pages.den.start,1);this.pose='Sleep';
    }
    get page(){return this.pages[this.scene]}
    get seconds(){return this.time-this.since}
    get endingDone(){return this.complete}
    get skyEye(){
      if(this.scene==='atlas')return 1;
      if(this.scene==='reply'){
        const t=this.ending;
        return clamp(smooth((t-.45)/.87)-smooth((t-2.02)/.66)+smooth((t-3.04)/.72));
      }
      if(this.returned)return .24*smooth((this.time-this.returnedAt-.17)/1.28);
      return 0;
    }
    get instrument(){return this.scene==='trace'||this.scene==='lens'}
    get canBack(){return this.instrument||this.scene==='dome'||this.scene==='landing'||this.scene==='stair'||this.showChart}
    get aligned(){
      if(!this.instrument)return false;
      const p=this.page;
      return Math.abs(this[this.scene]-p.target)<=p.snap;
    }
    get focus(){
      if(this.transition)return '';
      if(this.showChart)return 'close';
      if(this.instrument)return this.aligned?'confirm':'align';
      const x=this.x*W;
      if(this.scene==='atlas')return this.altSelected?'other':'again';
      if(this.scene==='spread'){
        const s=this.pages.spread;
        if(x<=s.homeLimit)return 'home';
        if(this.returned)return 'page';
        if(x>=s.doorLimit)return 'dome';
        if(this.wheel===0)return 'borrow';
        if(this.wheel===1)return this.bearing?'return':'sleeping';
        return '';
      }
      if(this.scene==='house'&&this.seconds<1.85)return '';
      if(this.scene==='bearing')return this.seconds>.68?'back':'';
      if(this.page?.stations){
        for(const [name,[u,r]] of Object.entries(this.page.stations)){
          if(Math.abs(x-u)<=r){
            if(name==='bench'&&this.hasTrace)return 'review';
            if(name==='glass'&&this.bearing)return 'bearing';
            return name;
          }
        }
      }
      return '';
    }
    get windingHere(){return this.focus==='borrow'||this.focus==='return'}
    get transitionT(){return this.transition?clamp((this.time-this.transition.start)/this.transition.duration):0}
    get progress(){return this.bearing&&this.x>=this.layout.lip[1]?1-this.t:this.t}
    get rising(){
      const early=this.quickWake;
      return early?clamp(early.amount+(this.time-early.at)/.33):clamp((this.time-1.08)/1.18);
    }
    note(name,id=0){this.emit(name,id,this.time)}
    hint(key){this.notice=key;this.lastHint=this.time}
    tap(){
      const [a,b]=this.layout.lip;
      if(this.scene==='spread'&&this.t===1&&this.x>=a&&this.x<=b){
        this.lastFoot=this.time;this.lastFootX=this.x;
        this.note('gleam',clamp(Math.floor(7*(this.x-a)/(b-a)),0,6));
      }else this.note('paw',(this.scene==='spread'?0:1)+2*(this.footColour++%4));
    }
    quiet(){
      this.blocked={...this.keys};this.winding=-1;
      this.acting=false;this.engaging=false;this.velocity=0;
    }
    enter(scene,px,dir=this.facing){
      if(this.scene&&!states[this.scene].includes(scene))throw Error('Invalid turn '+this.scene+' to '+scene);
      this.arrival=scene==='spread'?(this.scene==='den'?'home':this.scene==='dome'?'dome':null):null;
      this.quiet();this.transition=null;this.scene=scene;this.since=this.time;
      this.showChart=false;this.reach=this.gripHold=0;this.poseTime=0;this.pose='Idle';
      this.heading=this.turnTarget=this.facing=dir;this.idle=0;this.gather=false;this.notice='';
      this.footstep=0;this.altSelected=false;this.shimmer=-99;
      if(px!=null)this.x=px/W;
      if(scene==='reply'){this.ending=0;this.pose='Look'}
      if(scene==='atlas')this.complete=true;
      if(scene==='lens')this.pose='Glass';
      if(scene==='trace')this.pose='Touch';
    }
    begin(kind,duration,finish,pose='Idle'){
      this.quiet();this.transition={kind,duration,start:this.time,finish};
      this.pose=pose;this.poseTime=0;this.gather=false;
      this.transition.from=this.x;this.transition.look=this.facing;
    }
    wake(){
      if(!this.risen&&!this.quickWake)this.quickWake={at:this.time,amount:this.rising};
      if(!this.woke){this.woke=true;this.wakeAt=Math.min(this.time,this.wakeAt)}
    }
    // Can also receive key edges between consecutive display frames.
    input(k={}){
      const prev=this.keys;
      const keys=this.keys={left:!!k.left,right:!!k.right,wind:!!k.wind,back:!!k.back};
      for(const name in keys)if(!keys[name])this.blocked[name]=false;
      if(!keys.wind){this.winding=-1;this.acting=false;this.engaging=false}
      const press=name=>keys[name]&&!prev[name]&&!this.blocked[name];
      if(this.transition)return;
      if(press('back')){this.cancel();return}
      if(press('left')||press('right')){
        this.started=true;this.wake();this.lastMove=this.time;
        if(this.scene==='atlas')this.altSelected=press('right');
      }
      if(press('wind')){this.wake();this.use()}
    }
    release(){this.input({});this.quiet()}
    cancel(){
      if(this.transition)return;
      const p=this.pages;
      if(this.showChart){this.showChart=false;this.quiet();this.note('paper');return}
      if(this.scene==='trace'){this.enter('den',this.x*W);this.note('paper')}
      else if(this.scene==='lens'){this.enter('dome',p.dome.stations.glass[0],1);this.note('brass')}
      else if(this.scene==='dome')this.exitDome();
      else if(this.scene==='landing')this.climb(false);
      else if(this.scene==='stair'){this.up=!this.up;this.quiet()}
      else if(this.scene==='bearing'&&this.bearing)this.toWheel();
    }
    exitDome(){this.note('door');this.begin('exit',.38,()=>this.enter('spread',this.pages.spread.door,-1))}
    toWheel(){
      this.note('paper');this.begin('stamp',.58,()=>this.enter('spread',this.layout.stand[1]*W,-1))
    }
    climb(up){
      this.up=up;this.stair=up?0:1;this.lastTread=up?0:24;this.note('latch');
      this.enter('stair',null,up?-1:1);
    }
    alternate(){
      if(!this.complete||this.scene!=='atlas')return;
      this.choice=null;this.complete=false;this.ending=0;this.gateOpen=true;
      this.note('page');this.enter('garden',this.pages.garden.start,1);
    }
    choose(which){
      if(!this.gateOpen||!this.returned||!this.bearing||!this.hasTrace)return;
      this.choice=which;this.note('touch');
      this.begin('light',1.86,()=>this.enter('reply',null,-1),'Touch');
    }
    use(){
      const s=this.focus,p=this.pages;
      if(!s){this.hint('find');return}
      switch(s){
        case 'pear':
          if(this.time-this.lastPear>1.85){this.lastPear=this.time;this.note('tap')}
          break;
        case 'bench':case 'review':
          this.note('paper');this.begin('open',.39,()=>this.enter('trace',null,1),'Touch');break;
        case 'door':
          if(!this.hasTrace){this.hint('desk');this.note('tap');break}
          this.note('door');this.begin('door',.67,()=>this.enter('spread',p.spread.home,1));break;
        case 'home':
          this.note('door');this.begin('home',.51,()=>this.enter('den',p.den.stations.door[0],-1));break;
        case 'sleeping':this.hint('door');this.note('tap');break;
        case 'borrow':case 'return':
          if(this.wheel>=0&&(this.wheel===0||this.bearing))this.winding=this.wheel;
          break;
        case 'dome':
          this.note('door');this.begin('dome',.55,()=>this.enter('dome',p.dome.start,1));break;
        case 'leave':this.exitDome();break;
        case 'glass':case 'bearing':
          this.note('brass');this.begin('approach',.46,()=>this.enter('lens',p.dome.stations.glass[0],1),'Glass');break;
        case 'chart':this.showChart=true;this.quiet();this.note('paper');break;
        case 'close':this.cancel();break;
        case 'align':this.hint('align');this.note('tap');break;
        case 'confirm':
          if(this.scene==='trace'){
            this.trace=p.trace.target;this.hasTrace=true;this.note('register');
            this.begin('traced',.73,()=>this.enter('den',this.x*W,1),'Touch');
          }else if(this.scene==='lens'){
            this.lens=p.lens.target;this.bearing=true;this.note('found');
            this.begin('found',.75,()=>this.enter('bearing',null,-1),'Glass');
          }break;
        case 'back':this.toWheel();break;
        case 'page':
          this.note('page');this.begin('page',.84,()=>this.enter('house',p.house.start,-1));break;
        case 'gate':
          this.gateOpen=true;this.note('latch');
          this.begin('gate',1.32,()=>this.enter('garden',p.garden.start,1),'Touch');break;
        case 'climb':this.climb(true);break;
        case 'down':this.climb(false);break;
        case 'read':this.choose('reading');break;
        case 'light':this.choose('lantern');break;
        case 'other':this.alternate();break;
        case 'again':{
          const keys=this.keys;this.reset();this.keys=keys;this.blocked={...keys};this.note('page');break;
        }
      }
    }
    step(elapsed,keys={}){
      this.input(keys);
      let left=clamp(Number.isFinite(elapsed)?elapsed:0,0,1/15);
      while(left>1e-10){
        const dt=Math.min(left,1/120);
        const held=name=>this.keys[name]&&!this.blocked[name];
        const dir=Number(held('right'))-Number(held('left'));
        if(this.scene==='spread'&&!this.transition){
          const before=this.stage;
          this.crossStep(dt,{left:dir===-1,right:dir===1,wind:held('wind')&&this.winding===this.wheel&&this.winding>=0});
          if(this.stage!==before&&this.stage!=='return'){
            this.quiet();this.gripHold=.38;
            if(this.stage==='restored'){this.returned=true;this.returnedAt=this.time;this.note('wake')}
          }
        }else{
          this.time+=dt;this.advancePage(dt,dir);
        }
        left-=dt;
      }
    }
    advancePage(dt,dir){
      const t=this.seconds,prev=this.pose,p=this.page;
      this.poseTime+=dt;
      if(this.transition){
        const tr=this.transition;
        if(tr.kind==='approach'||tr.kind==='open'){
          const goal=tr.kind==='approach'?p.stations.glass[0]:p.stations.bench[0];
          const from=this.x,f=smooth(this.transitionT/.6);
          this.x=blend(tr.from,goal/W,f);this.heading=this.facing=this.turnTarget=1;
          if(Math.abs(tr.from*W-goal)>18&&f<1){
            this.pose='Walk';this.gait=(this.gait+(this.x-from)/(this.layout.stride*p.scale)+1)%1
          }else this.pose=tr.kind==='open'?'Touch':'Glass';
        }
        if(tr.kind==='gate'||tr.kind==='light'){
          const gate=tr.kind==='gate',before=this.x,amount=this.transitionT;
          const u=gate?this.pages.manor.gate[0]:this.pages.manor[this.scene==='garden'?'window':'upper'][0];
          const dir=tr.from*W>u?-1:1,goal=u-dir*(gate?67:146);
          const a=smooth(amount/(gate?.23:.29)),b=gate?smooth((amount-.34)/.54):0;
          this.x=blend(blend(tr.from,goal/W,a),(u+9)/W,b);
          this.facing=this.heading=this.turnTarget=dir;
          if((Math.abs(tr.from*W-goal)>17&&a<1)||b>0){
            this.gait=(this.gait+(this.x-before)*dir/(this.layout.stride*p.scale)+1)%1;
            this.pose='Walk'
          }else this.pose=amount>.91?'Look':'Touch';
        }
        if(this.transitionT>=1-1e-8){this.transition=null;tr.finish()}
        return;
      }
      if(this.instrument){
        const was=this.aligned;
        const k=this.scene;
        if(dir){
          this[k]=clamp(this[k]+dir*p.step*dt,...p.range);
          this.lastMove=this.time;
        }else if(this.aligned){
          this[k]=approach(this[k],p.target,dt*p.step*1.7);
        }
        if(!was&&this.aligned&&this.time-this.shimmer>.66){this.note('tune');this.shimmer=this.time}
        return;
      }
      if(this.scene==='reply'){
        this.ending=t;
        for(const [at,sound] of [[.68,'breath'],[3.68,'purr'],[6.06,'return']]){
          if(t-dt<at&&t>=at)this.note(sound);
        }
        this.pose=t>=3.88&&t<5.55?'SlowBlink':'Look';
        if(prev!==this.pose)this.poseTime=0;
        if(t>=7.12)this.enter('atlas',null,-1);
        return;
      }
      if(this.scene==='stair'){
        if(dir)this.up=dir<0;
        this.stair=approach(this.stair,this.up?1:0,dt/4);
        this.pose='Walk';this.facing=this.up?-1:1;
        this.gait=(this.stair*12.5)%1;
        const i=Math.round(this.stair*24);
        if(i!==this.lastTread){this.note('step',i%8);this.lastTread=i}
        if(this.stair===1)this.enter('landing',this.pages.landing.start,1);
        else if(!this.stair)this.enter('garden',this.pages.garden.stations.climb[0],1);
        return;
      }
      if(!p?.stations||this.showChart)return;
      if(this.scene==='house'&&t<1.85){this.pose='Look';return}
      if(this.scene==='den'){
        if(!this.woke&&this.time>=this.wakeAt)this.woke=true;
        if(this.rising>=1)this.risen=true;
        if(!this.risen&&!dir){this.pose='Sleep';return}
        if(this.time-this.lastPear>=.76&&this.time-this.lastPear-dt<.76)this.note('pear');
      }
      if(dir)this.turnTarget=dir;
      const a=this.x;
      if(this.turnTarget!==this.heading){
        this.heading=approach(this.heading,this.turnTarget,dt*2/TURN_SECONDS);
        if(Math.abs(this.heading)>.001)this.facing=Math.sign(this.heading);
        this.pose='Turn';
      }else{
        this.x=clamp(a+dir*p.scale*this.layout.stride*dt/this.layout.strideSeconds,p.lane[0]/W,p.lane[1]/W);
        this.pose=Math.abs(this.x-a)>1e-10?'Walk':'Idle';
      }
      if(this.pose==='Walk'){
        if(prev!=='Walk')this.gait=.35;
        const d=(this.x-a)*this.facing/(this.layout.stride*p.scale);
        this.gait=(this.gait+d+1)%1;this.footstep+=Math.abs(d)*2;
        if(this.footstep>=1){this.footstep-=1;this.tap()}
      }
      if(this.pose!=='Idle')this.gather=false;
      else if(prev==='Walk')this.gather=true;
      this.velocity=(this.x-a)/dt;
      this.idle=this.pose==='Idle'?this.idle+dt:0;
      if(prev!==this.pose)this.poseTime=0;
    }
  }
  return {Journey,Crossing,transfer,at,clamp,smooth,blend,N,WIND_SECONDS,END_HOLD};
});
