// Chapter II. The Chapter I graph remains sealed. Only the crossing mechanics are shared.
(function(root,build){
 const api=build(typeof module==='object'?require('./core.js'):root.SkyCore);
 if(typeof module==='object')module.exports=api;else root.SkyWalk=api;
})(globalThis,C=>{
'use strict';
const {clamp,blend,Crossing}=C, version=3, key='skycat.walk.v3';
const rooms={
 clockTower:{art:'T01',name:'The clock tower',station:.293,task:'clock',verb:'Set the clock',from:'Survey',to:'Seed',flag:'clock'},
 gardenCottage:{art:'G01',name:'Under the roots',station:.715,task:'plant',verb:'Plant with Sio',from:'Seed',to:'Gate',flag:'leaf'},
 bindery:{art:'R03',name:'The map bindery',station:.619,task:'bind',verb:'Mend the map',flag:'map'},
 kitchen:{art:'R05',name:'The pear kitchen',station:.49,task:'pear',verb:'Share a pear',flag:'pear'},
 lantern:{art:'R02',name:'The lantern room',station:.411,task:'lamps',verb:'Light the lamps',flag:'lamps'},
 reading:{art:'R01',name:'The reading room',station:.44,task:'seat',verb:'Make room',flag:'seat'}
};
const legs={
 Survey:{length:48.57794,sign:1,name:'Observatory ridge',from:'sky',to:'clockTower',left:'Observatory',right:'Clock tower'},
 Seed:{length:25.35768,sign:1,name:'The seed path',from:'clockTower',to:'gardenCottage',left:'Clock tower',right:'Sio’s cottage'},
 Gate:{length:29.20104,sign:-1,name:'The lower crossing',from:'gardenCottage',to:'manor',left:'Manor gate',right:'Sio’s cottage'},
 Pears:{length:45.22547,sign:-1,name:'The pear walk',from:'manor',to:'home',left:'Den',right:'Manor'}
};
const labels={clock:'Set the hour',plant:'A little rain',bind:'One red stitch',pear:'Half each',lamps:'A light in each window',seat:'Room for Two'};
const solved={clock:'clock',plant:'leaf',bind:'map',pear:'pear',lamps:'lamps',seat:'seat'};
const places=['sky','manor','home',...Object.keys(rooms),...Object.keys(legs)];
const moments=[39/24,78/24,91/24,12];
const momentRanges=moments.map(()=>[0,0]);
const mod=(x,n)=>(x%n+n)%n;
const emptyKeys=()=>({left:false,right:false,wind:false,back:false});
const states=()=>({clock:false,leaf:false,map:false,seat:false,pear:false,lamps:false,home:false});
const initials={
 clock:{value:550},plant:{value:0},bind:{value:2},pear:{value:0},lamps:{value:0,pin:2},seat:{value:0}
};
const station=(u,lo,hi)=>u>=lo&&u<=hi;
class Walk extends Crossing{
 constructor(data,emit=()=>{},storage=null){
  super(data.layout,emit,data.chapters);
  this.store=storage;this.hasStorage=!!storage;this.active=false;
  this.keys=emptyKeys();this.blocked=emptyKeys();
  this.start(false);
 }
 start(restore=true){
  super.reset();
  this.where='sky';this.scene='spread';this.x=.155;this.u=0;
  this.flags=states();this.stamp=-10;this.round=0;this.time=0;this.seconds=0;
  this.visited=['sky'];this.keys=emptyKeys();this.blocked=emptyKeys();
  this.puzzle=null;this.sheet=false;this.choice=0;this.cursor=0;this.cueTime=0;
  this.transition=null;this.lastSave=-1;this.hint='';this.hintUntil=0;this.returnedAt=-20;
  this.seenIntro=false;this.goalTime=0;this.repeat=0;this.skyBank='west';this.lastRoom='Gate';
  this.guide=0;this.jump=null;this.changed=-20;this.lastMove=0;this.lastFoot=-5;this.footstepCount=0;
  if(restore)this.restore();
 }
 get leg(){return legs[this.where]}
 get room(){return rooms[this.where]}
 get atSky(){return this.where==='sky'}
 get skyEye(){
  const x=(this.time+1.1)%7;
  return (this.stage==='restored'?.9:.33)*clamp(Math.min((x-1.2)/.7,(4.4-x)/.6))*(1-Math.exp(-((x-2.95)**2)/.028));
 }
 get canBack(){return !!(this.sheet||this.puzzle||this.room||this.where==='manor'||this.where==='home')}
 get choices(){
  if(this.sheet||this.puzzle)return [];
  if(this.where==='home')return ['To the den','Room for Two','To the Manor','Close the book'];
  if(this.where==='manor')return ['Map bindery','Reading room','Pear kitchen','Path home','Footbridge','Lantern room'];
  return [];
 }
 get wheel(){return this.atSky?super.wheel:-1}
 get windingHere(){return this.wheel!==-1&&!this.puzzle&&!this.sheet}
 get returned(){return this.stage==='restored'}
 get intro(){return !this.seenIntro&&this.time<3.4&&this.atSky}
 get companion(){return this.where==='Gate'||this.where==='Pears'}
 get protagonist(){return this.visited.includes('gardenCottage')}
 get homeward(){return this.flags.map&&this.flags.seat}
 get usable(){return this.hasStorage||this.active}
 record(){
  return {version,where:this.where,u:this.u,x:this.x,facing:this.facing,stars:this.t,stage:this.stage,flags:{...this.flags},
   skyBank:this.skyBank,visited:this.visited.slice(),guide:this.guide,jump:this.jump?{...this.jump}:null,choice:this.choice,lastRoom:this.lastRoom,
   puzzle:this.puzzle?.done?null:this.puzzle?{id:this.puzzle.id,phase:this.puzzle.phase,value:this.puzzle.value,seconds:this.puzzle.seconds,pressure:this.puzzle.pressure,pin:this.puzzle.pin}:null};
 }
 read(){
  let raw,r;
  try{raw=this.store?.getItem(key)}catch{this.hasStorage=false;return null}
  // A truncated record should be replaced on the next save, not disable saving.
  try{r=JSON.parse(raw||'null')}catch{return null}
  if(r?.flags&&typeof r.flags==='object'&&r.flags.lamps===undefined)r.flags.lamps=false;
  if(!r||r.version!==version||!places.includes(r.where)||!Number.isFinite(r.u)||!Number.isFinite(r.x)||!Number.isFinite(r.stars)||
     !['borrow','cross','return','restored'].includes(r.stage)||r.stars<0||r.stars>1||!Array.isArray(r.visited)||
     !r.flags||Object.keys(states()).some(k=>typeof r.flags[k]!=='boolean')||
     r.stage==='cross'&&r.stars!==1||r.stage==='restored'&&r.stars!==0||r.where!=='sky'&&r.stage!=='restored')return null;
  const f=r.flags;
  if(!r.visited.includes('sky')||!r.visited.includes(r.where)||r.visited.some(id=>!places.includes(id))||
     r.visited.includes('gardenCottage')&&!f.clock||f.leaf&&!r.visited.includes('gardenCottage')||
     ![-1,1].includes(r.facing)||!Number.isInteger(r.choice)||!Number.isFinite(r.guide))return null;
  if(f.leaf&&!f.clock||(f.map||f.seat||f.pear||f.lamps)&&!f.leaf||f.home&&!(f.map&&f.seat))return null;
  if(['Seed','gardenCottage'].includes(r.where)&&!f.clock||
     ['Gate','manor','bindery','reading','kitchen','lantern'].includes(r.where)&&!f.leaf||
     r.where==='Pears'&&!(f.map&&f.seat)||r.where==='home'&&!f.home)return null;
  if(!['west','east'].includes(r.skyBank)||r.stage!=='restored'&&(f.clock||r.visited.includes('gardenCottage')))return null;
  if(r.where==='sky'){
   const edge=this.layout.edge;
   const west=this.layout.lip[0]-edge+1e-6,east=this.layout.lip[1]+edge-1e-6;
   if((r.stage==='borrow'||r.stage==='restored'&&r.skyBank==='west')&&r.x>west||
      (r.stage==='return'||r.stage==='restored'&&r.skyBank==='east')&&r.x<east||
      r.stage==='restored'&&r.skyBank==='west'&&!f.home||r.stage==='borrow'&&r.stars>=1||r.stage==='return'&&r.stars<=0)return null
  }
  return r;
 }
 restore(){
  const r=this.read();if(!r)return false;
  this.where=r.where;this.scene=this.atSky?'spread':'worldMap';
  this.x=clamp(r.x,...this.layout.lane);this.facing=this.heading=this.turnTarget=r.facing<0?-1:1;
  this.u=clamp(r.u,0,this.leg?.length||1);this.stage=r.stage;this.t=r.stars;
  this.skyBank=r.skyBank==='west'?'west':'east';this.seenIntro=true;
  this.flags=r.flags;this.visited=r.visited.filter(k=>places.includes(k));
  this.guide=clamp(r.guide,0,this.leg?.length||legs.Gate.length);
  const jump=r.jump;
  if(this.companion&&jump&&[jump.from,jump.to,jump.t].every(Number.isFinite)&&
     station(jump.t,0,15/29)&&Math.abs(jump.to-jump.from)<=1.281&&
     station(jump.from,0,this.leg.length)&&station(jump.to,0,this.leg.length)&&
     Math.abs(this.guide-jump.from)<=1.281)this.jump={from:jump.from,to:jump.to,t:jump.t};
  this.choice=clamp(r.choice|0,0,Math.max(0,this.choices.length-1));
  this.lastRoom=r.lastRoom==='Pears'&&this.homeward?'Pears':'Gate';
  const m=r.puzzle;
  const ranges={clock:[[0,715]],plant:[[0,2],[0,2],[0,5]],bind:[[0,3],[-3,3],[0,0],[0,1],[0,1]],pear:[[0,1],[0,2]],seat:momentRanges,lamps:[[0,2]]};
  const limits=m&&this.room&&this.room.task===m.id&&Number.isInteger(m.phase)&&ranges[m.id]?.[m.phase];
  if(limits&&Number.isInteger(m.value)&&station(m.value,...limits)&&(m.id!=='clock'||m.value%5===0)&&
     (m.id!=='lamps'||Number.isInteger(m.pin)&&station(m.pin,0,6))&&(m.id==='seat'||!this.flags[solved[m.id]])){
   this.beginPuzzle(m.id,false);
   Object.assign(this.puzzle,{phase:m.phase,value:m.value,pin:Number.isInteger(m.pin)?m.pin:0,seconds:clamp(Number.isFinite(m.seconds)?m.seconds:0,0,moments[m.phase]||0),pressure:clamp(Number.isFinite(m.pressure)?m.pressure:0)});
  }
  return true;
 }
 save(force=false){
  if(!this.active||!this.hasStorage||(!force&&this.time-this.lastSave<.48))return;
  try{this.store.setItem(key,JSON.stringify(this.record()));this.lastSave=this.time}catch{this.hasStorage=false}
 }
 resetWalk(){this.start(false);this.active=true;this.save(true)}
 say(note,span=3){this.hint=note;this.hintUntil=this.time+span}
 note(sound,id=0){this.emit(sound,id,this.time)}
 tap(){this.note('paw',this.footstepCount++%8||0)}
 stop(){
  for(const k in this.keys)if(this.keys[k])this.blocked[k]=true;
  this.repeat=0;this.acting=false;this.engaging=false;this.gripHold=0;this.reach=0;
  this.pose='Idle';this.poseTime=0;this.idle=0;this.velocity=0;this.gather=false;
 }
 release(){this.keys=emptyKeys();this.blocked=emptyKeys();this.stop();this.save(true)}
 setWhere(next,u=0,face=1,frame=true){
  this.stop();this.transition=frame?{time:0,span:.34}:null;this.sheet=false;this.puzzle=null;
  this.where=next;this.scene=this.atSky?'spread':'worldMap';this.u=u;this.choice=0;this.seconds=0;
  this.jump=null;
  if(this.companion)this.guide=u?this.leg.length-.23:.68;
  this.facing=this.heading=this.turnTarget=face;
  this.seenIntro=true;this.hint='';this.hintUntil=0;this.lastMove=this.time;
  if(!this.visited.includes(next))this.visited.push(next);
  if(this.atSky){this.x=u||.859;this.skyBank=this.x<.5?'west':'east'}
  if(next==='manor')this.choice=!this.flags.map?0:!this.flags.seat?1:3;
  if(next==='home'){this.flags.home=true;this.note('purr');this.goalTime=this.time}
  else this.note(this.room?'door':'page');
  this.save(true)
 }
 doorway(id,returning=false){
  if(id==='sky'){this.setWhere('sky',.861,-1);return}
  if(id==='home'){this.setWhere('home');return}
  if(id==='manor'){
   if(this.leg)this.lastRoom=this.where;
   this.setWhere('manor');return
  }
  if(legs[id]){
   const l=legs[id];
   this.setWhere(id,returning?l.length:0,returning?-l.sign:l.sign);
   if(id==='Gate'&&!returning){this.guide=Math.max(0,this.guide);this.say('Follow Sio to the leaf on the bridge.',3.6)}
   return
  }
  const dir=returning?-1:1;
  this.setWhere(id,returning?.86:.134,dir);
 }
 openMap(){
  if(this.puzzle||this.transition)return;
  this.stop();this.sheet=!this.sheet;this.seenIntro=true;this.note('paper');this.save(true);
 }
 back(){
  if(this.transition)return;
  if(this.sheet){this.openMap();return}
  if(this.puzzle){this.puzzle=null;this.stop();this.hintUntil=0;this.note('paper');this.save(true);return}
  if(this.where==='home'){this.setWhere('sky',.15);return}
  if(this.where==='manor'){this.doorway(this.lastRoom,this.lastRoom==='Gate');return}
  if(this.room){this.room.from?this.doorway(this.room.from,true):this.doorway('manor');return}
  this.openMap()
 }
 get focus(){
  if(this.transition)return '';
  if(this.sheet)return 'Close';
  const p=this.puzzle;
  if(p){
   if(p.done)return p.id==='seat'?'Return':'Continue';
   if(p.id==='seat'&&p.seconds+.0001<moments[p.phase])return '';
   return ({clock:['Chime'],plant:['Match','Plant','Pour'],bind:['Fit','Align','Hold','Pierce','Stitch'],pear:['Cut','Share'],lamps:['Pull'],seat:['Books','Stool','Move over','']})[p.id][p.phase];
  }
  if(this.choices.length)return 'Choose';
  if(this.atSky){
   if(this.windingHere)return 'Hold';
   if(this.x>.813)return this.returned?'Clock path':'Observatory';
   if(this.x<.18)return this.flags.home?'Home':'Look';
   return 'Map';
  }
  if(this.leg){
   if(this.u<1.36)return this.leg.from==='sky'?'Observatory':this.leg.from==='manor'?'Manor':'Enter';
   if(this.u>this.leg.length-1.55)return this.where==='Pears'?'Home':this.where==='Gate'?'Open gate':'Enter';
   return 'Map'
  }
  const r=this.room;
  if(this.u<.205||this.u>.804)return this.u>.804&&r.to?'Onward':'Exit';
  if(Math.abs(this.u-r.station)<.156)return this.flags[r.flag]?(r.task==='seat'?'Watch':'Revisit'):r.verb;
  return 'Look'
 }
 get objective(){
  if(!this.returned)return this.stage==='borrow'?'Borrow the seven stars at the west wheel.':this.stage==='return'?'Keep turning until the last star reaches the sky.':'Give the stars back at the east wheel.';
  if(!this.flags.clock)return 'Follow the ridge to the free-standing clock tower.';
  if(!this.flags.leaf)return 'Find Sio in the cottage under the roots.';
  if(!this.flags.map)return 'Follow the leaf over the footbridge to the map bindery.';
  if(!this.flags.seat)return 'Make space beside Nib in the reading room.';
  if(!this.flags.home)return 'Take the red path back to the pear tree.';
  return 'The way home is yours to walk again.'
 }
 get guidance(){
  if(this.sheet)return '';
  const p=this.puzzle,late=this.time-this.lastMove>7;
  if(p?.id==='seat')return '';
  if(this.time<this.hintUntil)return this.hint;
  if(p){
   if(p.done)return {clock:'The bell answers. The seed path is open.',plant:'A leaf like this marks the lower bridge.',bind:'A red stitch joins the path to the den.',pear:'Two equal halves. One for each of you.',lamps:'Three warm lights for the way home.'}[p.id];
   return {
    clock:[late?'Turn forward to ten past ten. Both hands follow the crown.':'Turn the crown to match the little clock.'],
    plant:[late?'The two peaks belong under the middle tear.':'Find the paper edge that fits Sio’s packet.',late?'Look for the paired leaves at the right.':'Choose the pocket with the same leaf.',late?'Three marks of water, then pour.':'Tip the can to the brass mark.'],
    bind:[late?'Two quarter-turns will put the river upright.':'Turn the scrap until the river runs through.',late?'Slide the paper until the two stems meet.':'Slide the torn edges together.','Hold the press until the platen meets the paper.','Choose the hole on the left of the tear.','Carry the red thread to the other hole.'],
    lamps:[late?'Try the two outer pulls after a fresh start.':'Light all three. Each pull turns its neighbours too.'],
    pear:['Choose a slice from the larger pear.','Slide the slice to level the pans.']
   }[p.id][p.phase]
  }
  if(this.intro)return 'Seven stars on loan. How will you get home?';
  if(this.where==='home')return 'The pear tree. Home again.';
  if(this.where==='manor')return 'Storybook Manor';
  if(this.atSky){
   if(this.windingHere)return this.wheel===0?'Hold to borrow the seven stars.':'Hold to return the stars.';
   if(this.returned)return this.skyBank==='west'?'Home under the pear tree.':'Past the observatory to the ridge →';
   if(this.stage==='borrow')return 'Walk to the brass wheel →';
   if(this.stage==='return'||this.x>.8)return '← Give the stars back at the brass wheel.';
   return 'Cross to the east wheel →'
  }
  if(this.leg){
   const l=this.leg;
   if(this.u>l.length-1.55)return 'Enter '+(l.sign===1?l.right:l.left);
   if(this.where==='Gate'&&station(this.u,17,25))return 'The leaf fits. Cross the lower bridge ←';
   return l.sign>0?l.right+' →':'← '+l.left
  }
  const r=this.room;
  if(this.flags[r.flag]){
   if(!r.to)return this.where==='reading'?'Return to the hall for the pear walk.':'← Return to the hall';
   return r.to==='Gate'?'Join Sio at the right door →':'Leave for Sio’s cottage →'
  }
  if(Math.abs(this.u-r.station)<.156)return r.verb;
  return this.u<r.station?r.verb+' →':'← '+r.verb
 }
 act(){
  if(this.transition)return;
  if(this.sheet){this.openMap();return}
  if(this.puzzle){this.usePuzzle();return}
  if(this.where==='manor'){
   const k=['bindery','reading','kitchen','Pears','Gate','lantern'][this.choice];
   if(k==='Pears'&&!this.homeward){this.say(this.flags.map?'Sio is waiting by the crescent window.':'The map bindery has the missing path.');return}
   this.doorway(k,k==='Gate');return;
  }
  if(this.where==='home'){
   if(this.choice===0)this.setWhere('sky',.15);
   else if(this.choice===1){this.setWhere('reading',.44);this.beginPuzzle('seat')}
   else if(this.choice===2)this.doorway('Pears',true);
   else this.closeBook?.();
   return;
  }
  if(this.atSky){
   if(this.windingHere)return;
   if(this.x>.813){
    if(this.returned)this.doorway('Survey');
    else this.say('← The wheel can send the stars back. There is a lower bridge.',4);
   }else if(this.x<.18&&this.flags.home)this.doorway('home');
   else if(this.x<.18)this.say('A path winds home beneath the pear boughs.',3);
   else this.openMap();
   return
  }
  if(this.leg){
   const l=this.leg;
   if(this.u>l.length-1.55)this.doorway(l.to);
   else if(this.u<1.36)this.doorway(l.from,true);
   else this.openMap();
   return
  }
  const r=this.room;
  if(this.u<.205){this.back();return}
  if(this.u>.804){
   if(!r.to){this.back();return}
   if(!this.flags[r.flag]){this.say('← '+r.verb+' first.');return}
   this.doorway(r.to);return
  }
  if(Math.abs(this.u-r.station)<.156){
   if(this.flags[r.flag]&&r.task!=='seat'){this.say({clock:'Ten past ten. The pendulum keeps time.',plant:'The paired leaf points to the footbridge.',bind:'The red stitch holds.',pear:'Half for each.',lamps:'All three lanterns are glowing.'}[r.task]);return}
   this.beginPuzzle(r.task);return
  }
  this.say(this.u<r.station?'A few more steps →':'← A few more steps')
 }
 beginPuzzle(id,save=true){
  this.stop();this.note('paper');this.lastMove=this.time;this.hintUntil=0;
  this.puzzle={id,phase:0,pin:0,...initials[id],pressure:0,seconds:0,errors:0,done:false};
  if(id==='seat'&&this.flags.seat)this.puzzle.phase=3;
  if(save)this.save(true);
 }
 retry(){
  if(this.puzzle&&!this.puzzle.done)this.beginPuzzle(this.puzzle.id)
 }
 miss(msg){
  const p=this.puzzle;p.errors++;p.errorAt=this.time;this.note('tap');this.say(msg,2.8);
 }
 phase(value=0){
  const p=this.puzzle;p.phase++;p.value=value;p.at=this.time;this.stop();this.note('latch');this.hintUntil=0;this.save(true)
 }
 solve(){
  const p=this.puzzle;
  this.flags[solved[p.id]]=true;p.done=true;p.at=this.time;this.changed=this.time;
  this.note(p.id==='clock'?'brass':p.id==='pear'?'pear':p.id==='seat'?'purr':'found');
  this.stop();this.hintUntil=0;this.save(true)
 }
 usePuzzle(){
  const p=this.puzzle;
  if(p.done){
   if(this.time-p.at<(p.id==='seat'?.24:.55))return;
   this.back();return
  }
  const n=p.value,h=p.phase;
  if(p.id==='clock'){
   if(n===610)this.solve();else this.miss('Listen again. Match the short hand as well.');
  }else if(p.id==='plant'){
   if(h===0){if(n===1)this.phase(0);else this.miss('There’s still daylight along the tear.')}
   else if(h===1){if(n===2)this.phase(0);else this.miss('Compare the leaves on Sio’s envelope.')}
   else if(n===3)this.solve();
   else {this.miss(n<3?'A little more rain.':'A little less rain.');p.value=0}
  }else if(p.id==='bind'){
   if(h===0){if(n===0)this.phase(-2);else this.miss('The river turns the other way.')}
   else if(h===1){if(n===0)this.phase();else this.miss('The stem is broken. Bring the two halves together.')}
   else if(h===3){if(n===0)this.phase(0);else this.miss('Begin at the brass ring on the left.')}
   else if(h===4){if(n===1)this.solve();else this.miss('Pull the thread across the tear.')}
  }else if(p.id==='lamps'){
   p.pin^=[3,7,6][n];p.pull=this.time;p.which=n;
   this.note('brass',n);
   if(p.pin===7)this.solve();else this.save(true)
  }else if(p.id==='pear'){
   if(h===0){if(n===1)this.phase(0);else this.miss('Take a slice from the larger piece.')}
   else if(n===2)this.solve();else this.miss('The pans still lean. Slide it farther.')
  }else if(p.id==='seat'){
   if(h<3&&p.seconds+1e-4>=moments[h])this.phase();
  }
 }
 moveChoice(d){
  this.lastMove=this.time;this.hintUntil=0;
  const p=this.puzzle;
  if(this.choices.length){this.choice=mod(this.choice+d,this.choices.length);this.note('tap');this.save(true);return}
  if(!p||p.done||p.id==='seat')return;
  const v=p.value;
  if(p.id==='clock')p.value=mod(v+5*d,720);
  if(p.id==='lamps')p.value=mod(v+d,3);
  if(p.id==='plant')p.value=p.phase===2?clamp(v+d,0,5):mod(v+d,3);
  if(p.id==='bind'){
   if(!p.phase)p.value=mod(v+d,4);
   else if(p.phase===1)p.value=clamp(v+d,-3,3);
   else if(p.phase>2)p.value=mod(v+d,2)
  }
  if(p.id==='pear'){
   p.value=clamp(v+(p.phase?-d:d),0,p.phase?2:1);
   if(v!==p.value)p.previous=v
  }
  if(v!==p.value){this.note('tap');p.motion=this.time}
  this.save(true)
 }
 input(k={}){
  const was=this.keys;this.keys={...emptyKeys(),...k};
  for(const b in this.keys)if(!this.keys[b])this.blocked[b]=false;
  if(this.transition){this.stop();return}
  if(this.keys.back&&!was.back){this.back();return}
  const dx=+!!this.keys.right-+!!this.keys.left;
  if(this.keys.wind||dx)this.seenIntro=true;
  if(this.sheet){if(this.keys.wind&&!was.wind)this.openMap();return}
  if(dx&&!was[dx>0?'right':'left']&&!this.blocked[dx>0?'right':'left']){
   this.moveChoice(dx);this.repeat=.38
  }
  if(this.keys.wind&&!was.wind&&!this.blocked.wind){
   this.lastMove=this.time;this.hintUntil=0;this.act()
  }
 }
 step(elapsed,k={}){
  this.input(k);
  const dt=clamp(Number.isFinite(elapsed)?elapsed:0,0,1/12);
  if(dt===0)return;
  if(this.transition){
   this.transition.time+=dt;if(this.transition.time>=this.transition.span)this.transition=null;
   return
  }
  const held=n=>!!this.keys[n]&&!this.blocked[n];
  const d=+held('right')-+held('left'),p=this.puzzle;
  this.seconds+=dt;
  if(this.sheet){this.time+=dt;return}
  if(this.atSky){
   const stage=this.stage,t=this.t,old=this.x;
   if(this.returned&&this.skyBank==='west'){
    // The western lip stays closed after the journey home.
    this.stage='borrow';this.crossStep(dt,{left:d<0,right:d>0,wind:false});this.stage=stage
   }else this.crossStep(dt,{left:d<0,right:d>0,wind:held('wind')&&this.windingHere});
   if(old!==this.x){this.skyBank=this.x<.5?'west':'east';this.lastMove=this.time}
   if(stage!==this.stage){
    if(this.returned){this.returnedAt=this.time;this.note('return');this.say('The seven stars are home. And you?',3.4)}
    if(this.returned||this.stage==='cross')this.stop();
    this.save(true)
   }
   if(this.t!==t||old!==this.x)this.save();
   if(this.t===0&&stage==='restored'&&this.skyBank==='west'&&this.x>.31&&d>0)this.say('The lower path is still open. ← Pear tree');
   return
  }
  this.time+=dt;
  if(p||this.choices.length){
   this.idle+=dt;
   if(p&&!p.done){
    if(d&&p.id==='clock'){this.repeat-=dt;if(this.repeat<=0){this.moveChoice(d);this.repeat=.133}}
    if(held('wind')&&p.id==='bind'&&p.phase===2){
     const before=p.pressure;p.pressure=clamp(before+dt/1.45);
     if(Math.floor(before*6)!==Math.floor(p.pressure*6))this.note('step',Math.floor(p.pressure*6));
     if(p.pressure===1)this.phase(1);else this.save();
    }
    if(p.id==='seat'){
     const old=p.seconds;p.seconds=Math.min(moments[p.phase],p.seconds+dt);
     if(old<8.85&&p.seconds>=8.85)this.note('purr');
     if(p.seconds===12)this.solve();
     else if(p.seconds!==old)this.save();
    }
   }
   return
  }
  const start=this.u,leg=this.leg,dir=leg?leg.sign:1;
  if(d)this.facing=this.heading=d;
  if(leg)this.u=clamp(this.u+d*dir*dt*2.18,0,leg.length);
  else this.u=clamp(this.u+d*dt*.205,.086,.915);
  if(this.companion){
   // Sio leads the crossing and follows on the way back under the pears.
   const side=this.where==='Gate'?1:-1;
   const delta=side*(this.guide-this.u);
   const far=side>0?2.96:2.27,near=side>0?1.38:.7;
   if(!this.jump&&(delta<near||delta>far)){
    const from=this.guide,to=clamp(from+side*(delta<near?1.28:-1.24),.22,leg.length-.23);
    if(Math.abs(to-from)>.05)this.jump={from,to,t:0}
   }
   if(this.jump){
    const j=this.jump;
    j.t+=dt;
    // Sample frames 16–31. Match the three-frame push and the two-frame
    // brake used by the Blender contact solver, with a shorter running beat.
    const u=Math.min(15,j.t*29);
    const s=u<3?u*u/6:u<12?u-1.5:11.5-Math.max(0,14-u)**2/4;
    this.guide=blend(j.from,j.to,s/11.5);
    if(u===15){this.guide=j.to;this.jump=null}
   }
  }
  const dist=Math.abs(this.u-start)*(leg?1:8.8);
  this.pose=dist?'Walk':'Idle';
  if(dist){
   const stride=leg?.83:.78;
   this.idle=0;this.lastMove=this.time;this.gait=mod(this.gait+dist/stride,1);
   this.footstep+=dist;if(this.footstep>stride/2){this.footstep%=stride/2;this.tap()}
   this.save()
  }else this.idle+=dt
 }
}
return {Walk,rooms,legs,labels,version,key,moments};
});
