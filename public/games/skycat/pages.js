// The House Beyond the Stars · each set is a registered orthographic illustration.
(()=>{
'use strict';
const {clamp,smooth,blend,at}=SkyCore;
const {loop,path,text,pivot,wash,crescent,lancet,flick,light,compass,arrow,bubble,constellation,printButton,ink,red,gold,cream,blue,tau}=SkyPen;
const W=1920,H=1080,PI=Math.PI;
const prompts={
  pear:['Nudge',552,533],bench:['Atlas',963,341],review:['Tracing',939,343],door:['Door',1529,351],
  home:['Den',255,522],borrow:['Hold',594,535],return:['Hold',1330,529],
  sleeping:['Wheel',1320,534],dome:['Enter',1622,508],leave:['Exit',361,419],
  glass:['Look',825,492],chart:['Chart',1513,337],bearing:['Look',827,492],
  page:['Turn page',1615,522],gate:['Gate',1153,687],climb:['Stairs',513,454],read:['Light this room',1318,191],
  down:['Garden',363,451],light:['Light this room',1291,178]
};
function route(x,y,u,v,bend,t){
  const f=t*(1-t)*4;
  return [blend(x,u,t),blend(y,v,t)-f*bend]
}
function journeyLine(c,a,b,arc,u=1,shade='#a16d36'){
  c.save();c.setLineDash([3.1,8.6]);
  path(c,Array.from({length:29},(_,i)=>route(...a,...b,arc,u*i/28)),shade,1.85);c.restore()
}
function cue(c,p,q,t,arc=33,size=.8){
  const a=smooth(t%1);
  c.save();c.globalAlpha*=Math.min(1,9*a,9*(1-a));
  journeyLine(c,p,q,arc,a,'#b58149');
  const [x,y]=route(...p,...q,arc,a);flick(c,x,y,t,size,Math.atan2(q[1]-p[1]-4*arc*(1-2*a),q[0]-p[0]));
  c.restore()
}
function disclosure(c,t,paint){
  if(t<=0)return;
  if(t>=1){paint();return}
  // Moving edge of the paint on a stationary sheet. The book and camera never stretch.
  c.save();
  for(let j=0;j<5;j++){
    c.save();c.beginPath();c.moveTo(348,1080);c.lineTo(348,0);
    for(let y=0;y<=1104;y+=12)c.lineTo(335+t*1260-j*31+.079*y+14*Math.sin(y*.023+6*t)+5*Math.cos(y*.094),y);
    c.closePath();c.clip();c.globalAlpha*=[.16,.26,.43,.65,1][j];paint();c.restore()
  }
  c.restore()
}
window.SkyView=class extends SpreadView{
  constructor(ctx,data){
    super(ctx,data);
    this.p=data.chapters;this.images={};this.tactile=false;
    this.instruments=new SkyInstruments(this)
  }
  get small(){return this.tactile&&window.innerWidth<1000}
  async ready(){
    // The jacket only needs the sky cat and resting Nib. Load a chapter on request.
    this.tiles=new Map();this.inFlight=new Map();this.reading=null;this.plan='';
    for(const [set,value] of Object.entries(this.p)){
      if(!value.files)continue;
      this.images[set]={};
      for(const [key,file] of Object.entries(value.files))this.tiles.set(set+'.'+key,{set,key,file})
    }
    await super.ready()
  }
  shelve(){
    // A prefetched tile can finish after the player has put the chapter down.
    // acquire() checks wanted before installing it.
    this.wanted=new Set();this.plan='';this.reading=null;
    for(const layer of Object.values(this.images)){
      for(const [key,image] of Object.entries(layer)){
        image.close?.();delete layer[key]
      }
    }
  }
  acquire(id){
    if(this.inFlight.has(id))return this.inFlight.get(id);
    const {set,key,file}=this.tiles.get(id);
    const task=SpreadView.stamp(file).then(img=>{
      if(this.wanted.has(id))this.images[set][key]=img;
      else img.close?.();
    }).finally(()=>this.inFlight.delete(id));
    this.inFlight.set(id,task);return task
  }
  reserve(g){
    const where=g.scene;
    const stage=['den','trace'].includes(where)?'desk':where==='spread'?(g.bearing?'return':g.t>.53||g.x>.59?'east':'west'):
      ['lens','dome','bearing'].includes(where)?'dome':['garden','stair','landing'].includes(where)?'visit':where;
    const name=stage+(g.risen?'':'-wake')+(g.choice||'');
    if(this.plan===name)return this.reading;
    this.plan=name;
    const shared=['acting.touch','manor.ink'],atlas=['finale.atlas'];
    const desk=['workshop',...atlas],shelf=['exterior'];
    const dome=['observatory','acting.scope','finale.bank',...atlas];
    const house=['manor.page','manor.gate'];
    const visit=['manor.windows','manor.garden','manor.landing','manor.stair','stairs'];
    const reply=['finale.bank','acting.answer',g.choice?'finale.'+g.choice:'finale.reading',...(!g.choice?['finale.lantern']:[])];
    const end=['manor.home','stamps',...atlas];
    const [now,next]={
      desk:[desk,shelf],west:[shelf,desk],east:[shelf,dome],dome:[dome,shelf],
      return:[shelf,house],house:[house,visit],visit:[visit,reply],reply:[reply,end],atlas:[end,desk]
    }[stage];
    if(!g.risen)now.push('acting.wake');
    else if(stage==='atlas')next.push('acting.wake');
    const has=(key,list)=>list.some(n=>key.startsWith(n));
    const immediate=[...shared,...now];
    this.wanted=new Set([...this.tiles.keys()].filter(k=>has(k,immediate)||has(k,next)));
    const jobs=[];
    for(const [id,{set,key}] of this.tiles){
      const target=this.images[set],img=target[key];
      if(!this.wanted.has(id)){
        if(img){img.close?.();delete target[key]}
      }else if(!img){
        const pending=this.acquire(id);
        if(has(id,immediate))jobs.push(pending);
        else pending.catch(()=>{}); // Retry a missing prefetched image on actual entry.
      }
    }
    this.reading=jobs.length?Promise.all(jobs).finally(()=>{if(this.plan===name)this.reading=null}):null;
    return this.reading
  }
  full(set,k){this.c.drawImage(this.images[set][k],0,0)}
  layer(set,k,opts={}){
    const [f,sx,sy,w,h,x,y]=this.p[set].parts[k];
    const c=this.c,img=this.images[set][f];
    if(!opts.p&&!opts.dx&&!opts.dy&&!opts.size&&!opts.angle){
      c.drawImage(img,sx,sy,w,h,x,y,w,h);return
    }
    const [u,v]=opts.p||[x+w/2,y+h/2];
    c.save();c.translate(u+(opts.dx||0),v+(opts.dy||0));
    if(opts.angle)c.rotate(opts.angle);
    c.scale(opts.size||1,opts.size||1);c.drawImage(img,sx,sy,w,h,x-u,y-v,w,h);c.restore()
  }
  alpha(a,paint){
    if(a<=0)return;
    if(a>=1){paint();return}
    this.c.save();this.c.globalAlpha*=a;paint();this.c.restore()
  }
  houseInk(x,y,k,count=7){
    const c=this.c;
    c.save();c.translate(x,y);c.scale(k,k);c.translate(-960,-486);
    for(let i=0;i<Math.ceil(count);i++)this.alpha(count-i,()=>this.layer('manor','ink'+i));
    c.restore()
  }
  actor(g,x=g.x*W,y=g.page?.floor||823,k=g.page?.scale||1,dir=g.facing,pose=g.pose,angle=0){
    const c=this.c,a=this.a;
    let f,drift=0,phase=0,extra=this.p.acting;
    if(g.scene==='reply'){
      if(g.ending>=3.88){pose='Answer';phase=(g.ending-3.88)/1.667}
      else {pose='Settle';phase=g.ending/.84}
    }
    if(pose==='Sleep')phase=g.rising;
    if(pose==='Touch')phase=g.transition?.kind==='gate'?Math.sin(PI*clamp(g.transitionT*3.25)):
      g.transition?.kind==='open'?smooth(g.transitionT*1.53):Math.sin(PI*clamp(g.transitionT*1.49));
    if(pose==='Glass'){
      if(g.transition?.kind==='approach')phase=smooth(g.transitionT*1.37);
      else{pose='Sight';phase=(g.lens+1)/2}
    }
    const clip=extra.actions[pose];
    if(clip)f=clip[Math.round(clamp(phase)*(clip.length-1))];
    else{
      const projected=Object.create(g);projected.pose=pose;
      [f,drift]=SpreadView.frame(a,projected)
    }
    c.save();c.translate(x+k*drift*dir,y);c.rotate(angle);c.scale(k*dir,k);
    const contact=(u,v,rx,ry,alpha)=>{
      c.save();c.translate(u,v);c.scale(rx,ry);
      wash(c,0,0,1,'#4e2f29',alpha);c.restore()
    };
    contact(0,0,78,10,.17);
    for(const [px,py,pz] of f.paws)if(pz<10)contact(px+1,-py*.19+.31,17,4.5,.65*(1-pz/10));
    if(clip){
      const [sheet,sx,sy,w,h,u,v]=extra.parts[f.name],scale=1/extra.scale;
      c.drawImage(this.images.acting[sheet],sx,sy,w,h,u*scale-extra.anchor[0],v*scale-extra.anchor[1],w*scale,h*scale)
    }else{
      const [sheet,sx,sy]=f.sprite,[w,h]=a.cell,scale=1/a.scale;
      c.drawImage(this.sheets[sheet],sx,sy,w,h,-a.anchor[0]*scale,-a.anchor[1]*scale,w*scale,h*scale)
    }
    c.restore()
  }
  prompt(g){
    const n=g.focus,d=prompts[n];
    if(!d||g.transition)return null;
    let [label,x,y]=d;
    if(n==='door'&&!g.hasTrace)label='Door';
    if(n==='sleeping'&&g.time-g.lastHint<2.85&&g.notice==='door')return null;
    if(n==='door'&&g.time-g.lastHint<3&&g.notice==='desk')return null;
    if(g.windingHere)label='Hold';
    return {label,x,y}
  }
  guidance(g){
    if(g.instrument)return g.aligned?'Press E to match':g.scene==='trace'?'Slide the tracing with the arrows':'Sweep the sky with the arrows';
    if(g.scene==='atlas')return this.small?'The end':'Read again or try the other window';
    if(g.scene==='reply')return '';
    if(g.scene==='bearing')return 'Press E to return to the wheel';
    if(g.scene==='den')return g.hasTrace?(g.x*W<1534?'To the door →':'← To the door'):(g.x*W<892?'Walk to the atlas →':'← Walk to the atlas');
    if(g.scene==='dome')return g.x*W<this.p.dome.stations.glass[0]?'Find the eyepiece →':'← Find the eyepiece';
    if(g.scene==='garden')return '← Stairs    ·    Reading room →';
    if(g.scene==='landing')return 'Walk to the lantern →';
    if(g.scene==='stair')return '← Up    ·    Down →';
    if(g.scene==='spread')return g.returned?'Turn the page':g.bearing?'Return the stars':g.t===1?'Walk to the dome →':'Borrow the stars';
    return ''
  }
  den(g){
    const c=this.c,d=this.p.workshop,t=g.time;
    this.full('workshop','back');
    const end=g.transition?.kind==='door'?g.transitionT:0;
    this.layer('workshop','door'+Math.round(6*smooth(end*1.36)));
    this.layer('workshop','orrery',{p:d.planets,angle:.05*Math.sin(t*.56)});
    this.layer('workshop','lamp',{p:d.lamp,angle:.016*Math.sin(t*1.43)});
    wash(c,809,448,134,'#ffcd583b',.84+.12*Math.sin(t*1.84));
    const pearTime=t-g.lastPear;
    const fruit=smooth(pearTime/.76)-smooth((pearTime-1.44)/.63);
    this.layer('workshop','fruit',{p:d.pear,angle:fruit*3.2,dx:105*fruit,dy:-21*fruit-25*Math.sin(fruit*PI)});
    if(pearTime>.76&&pearTime<1.06)this.flash(647,767,(pearTime-.76)/.30,'#97512b');
    const [ax,ay]=d.window;
    this.alpha(1-smooth((t-.21)/.8),()=>this.houseInk(ax,ay+5,.134));
    lancet(c,ax,ay-57,108,g.hasTrace?'#954c24':'#6c422d',g.hasTrace?'#ffd16b66':'#faebca',2.06,g.hasTrace?'#d18a27':'#a4773c',!g.hasTrace);
    const curl=t<1.04?Math.sin(PI*clamp((t-.06)/.95))**1.45:0;
    const fold=Math.round(8*curl);
    if(fold)this.layer('workshop','lift'+fold);
    if(g.hasTrace){
      crescent(c,934,545,12,'#ffc24b','#652b22');
      light(c,1529,636,t,21)
    }else if(t<.59){
      this.alpha(1-smooth((t-.11)/.48),()=>light(c,ax-7,ay-31,t,31))
    }else if(t>1.66){
      light(c,ax,ay-29,t,21);
    }
    const waking=!g.risen,progress=g.rising,deck=823-(waking?67*(1-smooth((progress-.63)/.37)):0);
    this.actor(g,g.x*W,deck,undefined,undefined,waking?'Sleep':g.pose);
    if(t<1.83&&!g.hasTrace&&!g.risen){
      const a=smooth((t-.11)/1.18);
      const clip=this.p.acting.actions.Sleep,frame=clip[Math.round(progress*(clip.length-1))];
      const aim=[g.x*W+frame.nose[0]*g.page.scale*g.facing,deck+frame.nose[1]*g.page.scale];
      const q=route(ax,ay-34,...aim,73,a);
      this.alpha((1-smooth((t-1.31)/.49))*(g.quickWake?1-smooth(progress*1.6):1),()=>{
        journeyLine(c,[ax,ay-34],aim,73,a);flick(c,...q,t,1.01,PI-.17)
      })
    }
    if(g.notice==='desk'&&t-g.lastHint<3){
      cue(c,[1529,632],[ax,ay],(t-g.lastHint)/1.56,119);
      bubble(c,971,351,'Atlas first','soft',null,this.small)
    }else if(!g.hasTrace&&t>2.1&&!['bench','door'].includes(g.focus)){
      if(!g.started||g.idle>3.5)cue(c,[g.x*W+91,650],[ax,ay],t/2.75,121);
    }else if(g.hasTrace&&g.x<.694)cue(c,[ax,ay],[1529,641],t/2.31,62);
    if(!g.started&&t>2.2&&!g.hasTrace)bubble(c,949,957,this.tactile?'Walk':'Walk  ·  A / D','move',null,this.small)
  }
  spread(g){
    const c=this.c,m=this.m,t=g.time,{links,tailEnd}=g.mechanism;
    c.drawImage(this.back,0,0);
    const doors=this.p.exterior;
    for(const key of ['home','dome']){
      const leaving=g.transition?.kind===key,coming=g.arrival===key&&g.seconds<.86;
      if(leaving||coming){
        const i=Math.round(6*(leaving?clamp(g.transitionT*1.56):clamp(1-(g.seconds-.21)/.65)));
        if(i)this.layer('exterior',key+i)
      }
    }
    this.alpha(.63,()=>this.layer('exterior','smoke',{p:doors.smoke,angle:.046*Math.sin(t*1.19)}));
    this.sky(g.skyEye);this.thread(tailEnd);
    this.bridge(links);this.hardware(g);this.leaf(g);
    if(g.bearing){
      const count=g.returned?7:g.stage==='return'?(1-g.t)*7:0;
      for(let i=0;i<7;i++){
        const [a,b]=m.sockets[i];
        this.alpha(.63*(1-smooth(count-(6-i))),()=>journeyLine(c,[a*W,b*H+16],[960+(i-3)*38,873+(i%3)*27],-14,1,'#945d31'))
      }
      const reveal=g.returned?smooth((t-g.returnedAt)/.82):0;
      const k=.309+.162*reveal,cy=921-124*reveal;
      this.alpha(.14,()=>this.houseInk(960,cy,k));
      this.houseInk(960,cy,k,count)
    }
    this.exchange(g,links);
    if(t-g.lastFoot<.33){
      const x=g.lastFootX*W,y=at(m.deck,g.lastFootX)*H;
      const f=(t-g.lastFoot)/.33;
      this.alpha(1-smooth(f),()=>{
        wash(c,x,y,29,'#f8cd597a');path(c,[[x-9-18*f,y+1],[x+12+21*f,y-1]],'#ffe78c',3.3)
      })
    }
    if(g.stage==='cross'&&!g.bearing&&g.x>.64){
      const asked=g.notice==='door'&&t-g.lastHint<3;
      cue(c,[1340,792],[1598,782],(t+(asked?.5:0))/1.78,53);
      if(asked){
        arrow(c,1361,641,1,1.12);bubble(c,1610,530,'Enter','action',null,this.small)
      }
    }
    if(g.bearing&&!g.returned&&g.stage==='cross'&&g.x>=.69)light(c,1374,729,t,29);
    if(g.returned){
      const f=smooth((t-g.returnedAt)/.8);
      this.alpha(f,()=>{
        const x=1678,y=792-114*f;
        c.save();c.translate(x,y);c.rotate(-.05);
        c.fillStyle='#b9392c';c.strokeStyle=ink;c.lineWidth=2.2;
        const tab=new Path2D('M-19 34 Q-37 -31 7 -60 Q43 -77 49 -33 L21 -15 L17 -34 Q-4 6 13 33 L32 68 Q5 94 -19 34Z');
        c.fill(tab);c.stroke(tab);
        path(c,[[-14,34],[-20,1],[-15,-30],[3,-50],[27,-58]],'#e7ad54',2.2);c.restore();
        flick(c,x+22,y-41,t,1.04,-.3)
      })
    }
    this.cat(g);
    if(!g.returned&&!g.bearing&&g.t===0&&g.x<.19){
      light(c,565,730,t,20);
      if(g.focus!=='home')cue(c,[352,753],[561,726],g.seconds/1.71,52)
    }
  }
  dome(g,glance=false){
    const c=this.c,t=g.time,s=this.p.observatory;
    this.full('observatory','back');
    const lens=this.p.lens,angle=-(g.lens-lens.start)*lens.swing;
    const opening=glance?1:clamp(g.seconds/.98);
    if(opening<1)this.layer('observatory','roof'+Math.floor(opening*8));
    const dy=angle*876;
    path(c,[s.pulley,[s.weight[0],s.weight[1]+dy-67]],'#67472e',3.26);
    this.layer('observatory','weight',{dy});
    this.layer('observatory','sun',{p:s.planets,angle:t*.105});
    this.layer('observatory','barrel',{p:s.axis,angle});
    this.layer('observatory','wheel',{p:s.gear,angle:angle*6});
    this.layer('observatory','small',{p:s.pinion,angle:-angle*12});
    this.layer('observatory','cap');
    const dx=s.eye[0]-s.axis[0],diff=s.eye[1]-s.axis[1];
    const x=s.axis[0]+Math.cos(angle)*dx-Math.sin(angle)*diff,y=s.axis[1]+Math.sin(angle)*dx+Math.cos(angle)*diff;
    if(!glance)light(c,x-11,y+6,t,33);
    if(glance){
      this.actor(g,this.p.dome.stations.glass[0],this.p.dome.floor,this.p.dome.scale,1,'Glass')
    }else{
      this.actor(g);
      if(g.showChart)this.instruments.chart();
      else if(g.focus!=='glass'&&!g.bearing&&(g.idle>.46||g.x*W>1001))cue(c,[g.x*W,568],[x,y],g.seconds/2.28,104)
    }
  }
  house(g){
    const c=this.c,p=this.p.manor,t=g.seconds;
    this.full('manor','page');
    this.alpha(1-smooth((t-1.34)/.55),()=>this.houseInk(960,486,1));
    for(let i=0;i<3;i++)disclosure(c,smooth((t-.26-i*.39)/.84),()=>this.layer('manor','wash'+i));
    const gate=g.transition?.kind==='gate'?g.transitionT:0;
    const index=Math.round(9*clamp(gate/.55));
    if(index)this.layer('manor','gate'+index);
    const [x,y]=p.gate;
    this.alpha(smooth((t-1.17)/.69),()=>{
      if(!gate)light(c,x,y-38,g.time,22);
      const approach=smooth((gate-.34)/.54);
      this.actor(g,W*g.x,938-23*approach,.79-.11*approach,g.facing,g.pose);
      if(index&&approach>.7){
        // The near gate leaf and pilaster screen the hindquarters as the path recedes.
        c.save();c.beginPath();c.rect(x+28,793,61,160);c.clip();
        this.alpha(smooth((approach-.7)/.3),()=>this.layer('manor','gate'+index));c.restore()
      }
    });
  }
  garden(g){
    const c=this.c,t=g.time,low=g.scene==='garden',p=this.p.manor;
    this.full('manor',low?'garden':'landing');
    const [x,y]=low?p.window:p.upper,h=low?514:463;
    const chosen=g.focus===(low?'read':'light'),lit=g.transition?.kind==='light';
    if(chosen&&!lit){
      this.alpha(.68+.13*Math.sin(4*t),()=>lancet(c,x,y-h*.5,h,'#ffcf56','#ffc95c13',4.46,'#ffd463'))
    }
    if(lit){
      const f=g.transitionT,a=smooth((f-.28)/.24);
      this.alpha(a,()=>this.layer('manor',(low?'read':'lamp')+Math.round(10*clamp((f-.30)/.49))));
      this.alpha(smooth((f-.17)/.1)*(1-a),()=>flick(c,...route(g.x*W+g.facing*103,g.page.floor-106,x,y-h*.21,106,a),t,1.25,-.76));
      wash(c,x,y,246,'#ffb74b46',Math.sin(f*PI))
    }else if(!g.focus){
      if(low){
        this.alpha(.89,()=>{
          arrow(c,806+Math.sin(t*3)*10,782,-1,.91);
          arrow(c,1110-Math.sin(t*3)*10,782,1,.91)
        });
        bubble(c,956,963,'Choose a window','move',null,this.small)
      }else if(g.idle>.65)cue(c,[g.x*W,625],[x,y],t/2.87,117);
    }
    if(!lit){
      light(c,x-34,y-h*.23,t,44);
      if(low)light(c,578,647,t,27)
    }
    this.actor(g)
  }
  stair(g){
    const model=this.p.stairs,q=g.up?g.stair:1-g.stair;
    this.full('manor','stair');
    const key=(g.up?'up':'down')+String(Math.round(q*model.count)).padStart(3,'0');
    this.layer('stairs',key)
  }
  reply(g){
    const p=this.p.finale;
    this.full('finale',g.choice);
    this.drawSkyEye(g.skyEye,...p.skyEye,p.skyScale,()=>this.layer('finale','awake'));
    this.actor(g,1411,852,2.08,-1,g.pose)
  }
  end(g){
    const c=this.c,s=smooth(g.seconds/1.25);
    this.full('finale','atlas');
    const stamp=(key,x,y,k,angle)=>{
      pivot(c,x,y,angle,k,()=>{c.translate(-312.5,-176);this.layer('stamps',key)})
    };
    text(c,'The Cat Who',584,263,49,blue,'normal');
    text(c,'Borrowed the Sky',584,333,63,red);
    text(c,'The House Beyond the Stars',584,396,29,blue);
    stamp('Den',466,543,.63,-.032);
    stamp('Dome',692,684,.67,.042);
    const [bk,sx,sy,w,h]=this.p.manor.parts[g.choice+'Home'];
    c.drawImage(this.images.manor[bk],sx,sy,w,h,1303-w*.318,488-h*.318,w*.636,h*.636);
    const [u,v]=g.choice==='reading'?this.p.manor.read:this.p.manor.lantern;
    const tx=1303+(u-958.5)*.636,ty=488+(v-488.5)*.636;
    wash(c,tx,ty-24,44,'#ffbe32b5',.79+.14*Math.sin(g.seconds*1.42));
    text(c,g.choice==='reading'?'The reading room':'The lantern room',1300,812,33,blue);
    path(c,[[948,113],[974,115],[981,842],[995,897+112*s],[969,882+112*s],[949,915+113*s],[948,828]],'#762421',2.52,'#b93328');
    path(c,[[955,117],[957,829],[957,882+102*s]],'#f5ba64',2.08);
    if(this.tactile&&innerHeight>innerWidth)return;
    printButton(c,593,950,382,'Read again',!g.altSelected);
    printButton(c,1236,950,498,'Try the other window',g.altSelected)
  }
  draw(g){
    const c=this.c,t=g.time;
    c.save();
    if(g.scene==='trace')this.instruments.trace(g);
    else if(g.scene==='lens'||g.scene==='bearing')this.instruments.lens(g);
    else if(g.scene==='garden'||g.scene==='landing')this.garden(g);
    else if(g.scene==='atlas')this.end(g);
    else this[g.scene](g);
    const q=this.prompt(g);
    if(q){
      const progress=g.windingHere?g.progress:null;
      if(g.winding>=0){
        const [x,y]=this.m.wheel[g.winding];
        loop(c,x*W,y*H,78,'#8953336e',2.23);
        loop(c,x*W,y*H,78,'#bd7521',4.72,-PI/2,-PI/2+tau*progress);
        loop(c,x*W,y*H,74,'#ffe49d',2.26,-PI/2,-PI/2+tau*progress)
      }else bubble(c,q.x,q.y,q.label,'action',progress,this.small);
    }
    if(g.transition){
      const f=g.transitionT,k=g.transition.kind;
      if(k==='page'){
        const left=1920*(1-smooth(f));
        c.beginPath();c.moveTo(left+55,-12);c.quadraticCurveTo(left-68,352,left-112,1098);
        c.lineTo(1942,1097);c.lineTo(1942,-11);c.closePath();
        c.fillStyle='#fff9ed';c.fill();c.strokeStyle='#a37043';c.lineWidth=2;c.stroke();
        c.beginPath();c.moveTo(left+63,-11);c.quadraticCurveTo(left-60,360,left-104,1098);
        c.strokeStyle='#dec18b';c.lineWidth=6;c.stroke()
      }else if(!['found','traced'].includes(k)){
        this.alpha(smooth((f-.69)/.31),()=>{c.fillStyle='#fff9ed';c.fillRect(0,0,W,H)})
      }
    }
    if(g.scene!=='den'||g.time>1){
      this.alpha(1-smooth(g.seconds/.26),()=>{c.fillStyle='#fff9ed';c.fillRect(0,0,W,H)})
    }
    c.restore()
  }
}
})();
