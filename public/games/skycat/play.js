// Input edge handling for keyboard, mouse, pen and multi-touch. No time-based auto-play.
(()=>{
 'use strict';
 const $=id=>document.getElementById(id),body=document.body;
 const canvas=$('chart'),ctx=canvas.getContext('2d',{alpha:false});
 const speaker=new SkySound.Voice(),controls=new Map();
 const game=new SkyCore.Journey(SkyData.layout,(...a)=>speaker.event(...a),SkyData.chapters);
 const viewer=new SkyView(ctx,SkyData);
 const buttons=[...document.querySelectorAll('[data-act]')],act=buttons.at(-1);
 const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyE:'wind',Escape:'back'};
 let then=null,ready=false,last='',style='';
 function held(){
   const down=new Set(controls.values());
   return {left:down.has('left'),right:down.has('right'),wind:down.has('wind'),back:down.has('back')};
 }
 function update(){
   const now=held();game.input(now);
   for(const b of buttons)b.classList.toggle('held',now[b.dataset.act]&&!game.blocked[b.dataset.act]);
 }
 function release(){
   controls.clear();game.release();update();then=null;speaker.pause();
 }
 function restart(){
   release();game.reset();last=style='';sync();
 }
 function mute(){
   speaker.mute(!speaker.muted);
   const label=speaker.muted?'Unmute (M)':'Mute (M)';
   $('mute').setAttribute('aria-pressed',String(speaker.muted));
   $('mute').setAttribute('aria-label',label);$('mute').title=label;
 }
 function touch(){body.classList.add('tactile');viewer.tactile=true}
 function back(){game.input({...held(),back:true});game.input(held());sync()}
 function sync(){
   const prompt=viewer.prompt(game);
   const msg=game.windingHere?(game.bearing?'Hold to return the stars':'Hold to borrow the stars'):
     prompt?.label||viewer.guidance(game)||'';
   if(msg!==last){last=msg;$('status').textContent=last}
   const key=[game.focus,game.canBack,game.endingDone,game.scene,game.transition?.kind].join('.');
   if(style===key)return;
   style=key;
   const wind=game.windingHere||game.winding>=0;
   act.textContent=wind?'Hold':'E';act.classList.toggle('hold',wind);
   act.setAttribute('aria-label',wind?'Hold to turn wheel':msg||'Interact');
   $('back').hidden=!game.canBack||!!game.transition;
   $('end').hidden=!game.endingDone;body.classList.toggle('ended',game.endingDone);
   $('touch').hidden=game.scene==='reply';
   for(const b of buttons)b.classList.toggle('held',held()[b.dataset.act]&&!game.blocked[b.dataset.act]);
 }
 if(navigator.maxTouchPoints>0||matchMedia('(pointer: coarse)').matches)touch();
 window.addEventListener('keydown',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||!ready)return;
   const k=e.code;
   if(!keys[k]&&k!=='KeyM'&&k!=='KeyR')return;
   e.preventDefault();
   if(e.repeat||controls.has(k))return;
   speaker.start();
   if(k==='KeyM')mute();
   else if(k==='KeyR')restart();
   else{controls.set(k,keys[k]);update()}
 });
 window.addEventListener('keyup',e=>{if(controls.delete(e.code))update()});
 window.addEventListener('blur',release);window.addEventListener('pagehide',release);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release();else then=null});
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
 $('mute').addEventListener('click',mute);$('reset').addEventListener('click',restart);
 $('again').addEventListener('click',restart);
 $('other').addEventListener('click',()=>{release();game.alternate();sync()});
 $('back').addEventListener('click',back);
 $('retry').addEventListener('click',()=>location.reload());
 function tick(ms){
   if(!document.hidden){
     game.step(then===null?0:(ms-then)/1000,held());then=ms;
     const pending=viewer.reserve(game);
     if(pending){
       const notice=setTimeout(()=>{$('loading').hidden=false},220);
       return pending.then(()=>{
         clearTimeout(notice);$('loading').hidden=true;then=ms;
         if(viewer.reserve(game))return tick(ms);
         viewer.draw(game);sync();requestAnimationFrame(tick)
       }).catch(e=>{clearTimeout(notice);failed(e)})
     }
     viewer.draw(game);sync()
   }
   requestAnimationFrame(tick)
 }
 function failed(e){
   ready=false;release();$('loading').hidden=false;
   $('loading').querySelector('span').textContent='A page is missing. Keep the art folder beside the game and reopen the atlas.';
   $('retry').hidden=false;
   console.error(e)
 }
 speaker.prime();
 viewer.ready().then(()=>{
   viewer.draw(game);sync();ready=true;
   canvas.dataset.ready='yes';$('loading').hidden=true;
   requestAnimationFrame(tick)
 }).catch(failed);
})();
