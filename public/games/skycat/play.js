// Input edges belong to the active chapter. Never let a physical hold leak across a page.
(()=>{
 'use strict';
 const $=id=>document.getElementById(id),body=document.body;
 const canvas=$('chart'),ctx=canvas.getContext('2d',{alpha:false});
 const speaker=new SkySound.Voice(),controls=new Map();
 const sound=(...a)=>speaker.event(...a);
 const story=new SkyCore.Journey(SkyData.layout,sound,SkyData.chapters);
 let storage=null;try{storage=window.localStorage}catch{}
 const walk=new SkyWalk.Walk(SkyData,sound,storage);
 const viewer=new SkyView(ctx,SkyData),world=new SkyWorld(ctx,viewer,WorldArt);
 const buttons=[...document.querySelectorAll('[data-act]')],act=buttons.at(-1);
 const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyE:'wind',Escape:'back'};
 let game=story,then=null,ready=false,last='',style='',mode='cover',first=false,walked=false,generation=0,fault=false;
 const display=(id,v)=>{$(id).hidden=!v};
 function held(){
   const down=new Set(controls.values());
   return {left:down.has('left'),right:down.has('right'),wind:down.has('wind'),back:down.has('back')};
 }
 function update(){
   const now=held();game.input(now);
   for(const b of buttons)b.classList.toggle('held',now[b.dataset.act]&&!game.blocked[b.dataset.act]);
 }
 function release(){
   controls.clear();game.release();then=null;
   for(const b of buttons)b.classList.remove('held');
 }
 function blur(){release();speaker.pause();world.pause()}
 function restart(){
   if(mode==='walk'){release();display('restartBox',true);world.pause();$('stay').focus();return}
   release();story.reset();last=style='';sync()
 }
 function cancelRestart(){release();display('restartBox',false);canvas.focus()}
 function mute(){
   speaker.mute(!speaker.muted);
   const label=speaker.muted?'Unmute (M)':'Mute (M)';
   $('mute').setAttribute('aria-pressed',String(speaker.muted));
   $('mute').setAttribute('aria-label',label);$('mute').title=label;
 }
 function touch(){body.classList.add('tactile');viewer.tactile=true}
 function back(){game.input({...held(),back:true});game.input(held());sync()}
 function cover(){
   release();world.shelve();viewer.shelve();generation++;speaker.pause();style=last='';
   mode='cover';body.classList.remove('exploring','ended');body.classList.add('at-cover');
   $('firstName').textContent=first?'Continue Story':'Begin the Story';
   display('resume',!!(walked&&walk.protagonist||walk.read()?.visited.includes('gardenCottage')));
   $('coverNote').textContent=walked&&!walk.hasStorage?'Your walk is saved for this visit only.':'Sio & Nib';
   $('cover').inert=false;delete $('cover').dataset.opening;
   display('cover',true);display('restartBox',false);display('loading',false);
   $('chapter').focus({preventScroll:true})
 }
 walk.closeBook=cover;
 function choose(name,visit=false){
   if(!ready)return;
   release();speaker.start();speaker.event('page',0);
   mode=name;game=mode==='walk'?walk:story;
   if(game===walk)viewer.shelve();else world.shelve();
   if(game===walk){
     if(!walked){walk.start(true);walk.active=true;walked=true}
     if(visit&&walk.protagonist)walk.setWhere('gardenCottage',.57,1);
   }else first=true;
   style=last='';generation++;then=null;
   // Keep the illustration visible while the first spread decodes.
   if(!viewer.prepared){
     $('cover').inert=true;$('coverNote').textContent='Opening the atlas…';
     $('cover').dataset.opening=visit?'resume':name==='walk'?'explore':'chapter';
   }else display('cover',false);
   body.classList.remove('at-cover');body.classList.toggle('exploring',game===walk);
   canvas.focus({preventScroll:true});sync()
 }
 $('chapter').onclick=()=>choose('story');$('explore').onclick=()=>choose('walk');
 $('resume').onclick=()=>choose('walk',true);$('fromEnd').onclick=()=>choose('walk');
 $('shelf').onclick=cover;$('chartKey').onclick=()=>{walk.openMap();sync()};
 $('retryMove').onclick=()=>{walk.retry();sync()};
 $('skip').onclick=()=>{walk.seenIntro=true;sync()};
 $('stay').onclick=cancelRestart;$('fresh').onclick=()=>{walk.resetWalk();cancelRestart();sync()};
 function announce(msg){if(msg!==last){last=msg;$('status').textContent=msg}}
 function sync(){
   const w=game===walk;
   display('routeUI',w);body.classList.toggle('ended',!w&&story.endingDone);
   display('end',!w&&story.endingDone);
   if(w){
     const g=walk,p=g.puzzle,txt=g.guidance,choices=g.choices;
     const signature=[g.where,!!g.transition,g.focus,txt,g.choice,g.sheet,g.intro,p?.id,p?.phase,p?.done,
       g.flags.clock,g.flags.leaf,g.flags.map,g.flags.seat,g.flags.home,g.stage,g.skyBank].join('|');
     if(signature===style)return;
     style=signature;
     canvas.dataset.scene=g.where;canvas.dataset.task=p?.id||'';canvas.dataset.phase=p?.phase??'';
     canvas.dataset.stage=g.stage;
     canvas.dataset.complete=Object.keys(g.flags).filter(k=>g.flags[k]).join(' ');
     display('back',g.canBack);display('chartKey',!g.canBack&&!g.transition);
     display('skip',g.intro);display('retryMove',p&&!p.done&&p.id!=='seat');
     $('compassNote').textContent=txt;
     const seat=p?.id==='seat'&&!p.done;
     display('tools',!seat||p.phase!==3);
     if(seat&&p.phase===3)display('back',false);
     display('touch',!g.transition&&(!seat||g.focus!=='')&&!g.sheet&&!choices.length);
     act.textContent=g.focus||'E';act.title=g.focus==='Hold'?'Hold E':'E · '+g.focus;
     act.setAttribute('aria-label',g.focus||'Interact');
     for(const b of buttons.slice(0,2))b.hidden=!!(seat||p?.done||p?.id==='bind'&&p.phase===2)||!!choices.length;
     display('choices',choices.length>0);
     const tray=$('choices');
     if(tray.dataset.section!==(choices.length?g.where:'')){
       tray.replaceChildren();tray.dataset.section=choices.length?g.where:'';
       choices.forEach((title,i)=>{
         const b=document.createElement('button');b.textContent=title;b.onclick=()=>{g.choice=i;g.act();sync()};
         tray.appendChild(b)
       })
     }
     Array.from(tray.children).forEach((b,i)=>b.setAttribute('aria-current',String(i===g.choice)));
     announce([txt,choices[g.choice],g.focus].filter(Boolean).join(' · '));return
   }
   display('tools',true);buttons.forEach(b=>b.hidden=false);
   const prompt=viewer.prompt(game);
   const msg=game.windingHere?(game.bearing?'Hold to return the stars':'Hold to borrow the stars'):
     prompt?.label||viewer.guidance(game)||'';
   announce(msg);
   const key=[game.focus,game.canBack,game.endingDone,game.scene,game.transition?.kind].join('.');
   if(style===key)return;
   style=key;canvas.dataset.scene=game.scene;canvas.dataset.task='';canvas.dataset.stage=game.stage;
   canvas.dataset.complete=game.endingDone?'story':'';
   const wind=game.windingHere||game.winding>=0;
   act.textContent=wind?'Hold':'E';act.classList.toggle('hold',wind);
   act.setAttribute('aria-label',wind?'Hold to turn wheel':msg||'Interact');
   display('back',game.canBack&&!game.transition);display('touch',game.scene!=='reply');
 }
 if(navigator.maxTouchPoints>0||matchMedia('(pointer: coarse)').matches)touch();
 window.addEventListener('keydown',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||!ready||e.repeat)return;
   const k=e.code;
   if(!$('restartBox').hidden){if(k==='Escape'||k==='KeyR'){e.preventDefault();cancelRestart()}return}
   if(mode==='cover'){
     if(['ArrowUp','ArrowLeft','KeyA','ArrowDown','ArrowRight','KeyD'].includes(k)){
       e.preventDefault();$(/Up|Left|KeyA/.test(k)?'chapter':'explore').focus();return
     }
     const focused=document.activeElement?.closest('#chapters button');
     if(k==='KeyE'||(k==='Enter'||k==='NumpadEnter')&&(focused||document.activeElement===body)){
       e.preventDefault();(focused||$('chapter')).click()
     }
     return
   }
   if(mode==='walk'&&(k==='Tab'&&!e.shiftKey&&document.activeElement===canvas||k==='KeyQ')){
     if(!walk.puzzle){e.preventDefault();walk.openMap();sync()}return
   }
   if(!keys[k]&&k!=='KeyM'&&k!=='KeyR')return;
   e.preventDefault();if(controls.has(k))return;
   speaker.start();
   if(k==='KeyM')mute();
   else if(k==='KeyR')restart();
   else{controls.set(k,keys[k]);update()}
 });
 window.addEventListener('keyup',e=>{if(controls.delete(e.code))update()});
 window.addEventListener('blur',blur);window.addEventListener('pagehide',blur);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)blur();else then=null});
 window.addEventListener('pointerdown',e=>{
   if(e.pointerType==='touch'||e.pointerType==='pen')touch();
   if(ready)speaker.start()
 },{passive:true});
 window.addEventListener('contextmenu',e=>e.preventDefault());
 for(const b of buttons){
   b.addEventListener('pointerdown',e=>{
     if(!ready||e.button!==0)return;
     e.preventDefault();speaker.start();b.setPointerCapture(e.pointerId);
     controls.set(e.pointerId,b.dataset.act);update()
   });
   for(const evt of ['pointerup','pointercancel','lostpointercapture']){
     b.addEventListener(evt,e=>{if(controls.delete(e.pointerId))update()})
   }
   b.addEventListener('click',e=>{
     if(e.detail===0&&ready){speaker.start();controls.set('button',b.dataset.act);update();controls.delete('button');update()}
   });
 }
 canvas.addEventListener('pointerdown',e=>{
   if(mode!=='walk'||!ready||e.button!==0||walk.transition)return;
   const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*1920/r.width,y=(e.clientY-r.top)*1080/r.height;
   const key=world.pick(walk,x,y);
   if(key){e.preventDefault();canvas.setPointerCapture(e.pointerId);controls.set(e.pointerId,key);update()}
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture']){
   canvas.addEventListener(evt,e=>{if(controls.delete(e.pointerId))update()})
 }
 $('mute').addEventListener('click',mute);$('reset').addEventListener('click',restart);
 $('again').addEventListener('click',restart);
 $('other').addEventListener('click',()=>{release();game.alternate();sync()});
 $('back').addEventListener('click',back);$('retry').addEventListener('click',()=>location.reload());
 function tick(ms){
   if(fault)return;
   if(!document.hidden&&$('restartBox').hidden){
     if(mode==='cover'){world.cover($('sky'),ms/1000);then=null}
     else{
       game.step(then===null?0:(ms-then)/1000,held());then=ms;
       const common=viewer.prepare(),local=game===walk?world.reserve(game):viewer.reserve(game);
       const pending=common&&local?Promise.all([common,local]):common||local;
       if(pending){
         const current=generation;
         const notice=setTimeout(()=>{if(current===generation)display('loading',true)},235);
         return pending.then(()=>{
           clearTimeout(notice);display('loading',false);then=null;
           requestAnimationFrame(tick)
         }).catch(e=>{clearTimeout(notice);failed(e)})
       }
       if(mode==='walk')world.draw(game);else if(mode==='story')viewer.draw(game);
       if(!$('cover').hidden)display('cover',false);
       sync()
     }
   }
   requestAnimationFrame(tick)
 }
 function failed(e){
   fault=true;ready=false;release();display('cover',false);body.classList.remove('at-cover');display('loading',true);
   body.classList.add('missing');
   $('loading').querySelector('span').textContent='This page couldn’t open. Check that the book is still running and try again.';
   display('retry',true);console.error(e)
 }
 speaker.prime();
 for(const b of $('chapters').children)b.disabled=true;
 Promise.all([viewer.ready(),world.load(WorldArt.sio.image)]).then(()=>{
   ready=true;for(const b of $('chapters').children)b.disabled=false;
   canvas.dataset.ready='yes';display('loading',false);cover();
   requestAnimationFrame(tick)
 }).catch(failed);
})();
