(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const canvas=$('chart'),ctx=canvas.getContext('2d',{alpha:false});
 ctx.fillStyle='#fff9ed';ctx.fillRect(0,0,canvas.width,canvas.height);
 const speaker=new SkySound.Voice();
 const controls=new Map();
 const play=new SkyCore.Journey(SkyData.layout,(...args)=>speaker.event(...args));
 const viewer=new SkyView(ctx,SkyData);
 const touch=Array.from(document.querySelectorAll('[data-act]'));
 const actions={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyE:'wind'};
 const keys=()=>{const held=new Set(controls.values());return {left:held.has('left'),right:held.has('right'),wind:held.has('wind')}};
 let then=null,lastStatus='';
 function refresh(){
   for(const b of touch)b.classList.toggle('held',Array.from(controls.values()).includes(b.dataset.act));
 }
 function release(){
   controls.clear();refresh();then=null;speaker.pause();
 }
 function restart(){
   release();speaker.start();play.reset();lastStatus='';$('status').textContent='';
   document.body.classList.remove('ended');
 }
 function mute(){
   speaker.mute(!speaker.muted);$('mute').setAttribute('aria-pressed',String(speaker.muted));
   $('mute').setAttribute('aria-label',speaker.muted?'Unmute (M)':'Mute (M)');
   $('mute').title=speaker.muted?'Unmute (M)':'Mute (M)';
 }
 function gesture(){speaker.start()}
 function tactile(){document.body.classList.add('tactile')}
 if(navigator.maxTouchPoints>0 || matchMedia('(pointer: coarse)').matches)tactile();
 window.addEventListener('keydown',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey)return;
   const k=e.code;
   if(!actions[k]&&k!=='KeyM'&&k!=='KeyR')return;
   e.preventDefault();
   if(e.repeat)return;
   gesture();
   if(k==='KeyM')mute();
   else if(k==='KeyR')restart();
   else controls.set(k,actions[k]);
 });
 window.addEventListener('keyup',e=>controls.delete(e.code));
 window.addEventListener('blur',release);
 window.addEventListener('pagehide',release);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release();else then=null});
 window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')tactile();gesture()},{passive:true});
 window.addEventListener('contextmenu',e=>e.preventDefault());
 for(const b of touch){
   b.addEventListener('pointerdown',e=>{
     if(e.button!==0)return;
     e.preventDefault();gesture();b.setPointerCapture(e.pointerId);
     controls.set(e.pointerId,b.dataset.act);refresh();
   });
   for(const evt of ['pointerup','pointercancel','lostpointercapture']){
     b.addEventListener(evt,e=>{controls.delete(e.pointerId);refresh()});
   }
 }
 $('mute').addEventListener('click',mute);$('reset').addEventListener('click',restart);
 function tick(ms){
   if(!document.hidden){
     play.step(then===null?0:(ms-then)/1000,keys());
     then=ms;
     viewer.draw(play);
     const status=play.endingDone?(document.body.classList.contains('tactile')?'Tap ↶ to begin again':'R  ·  Begin again'):'';
     if(lastStatus!==status){lastStatus=status;$('status').textContent=status;document.body.classList.toggle('ended',!!status)}
   }
   requestAnimationFrame(tick);
 }
 viewer.ready().then(()=>{
   viewer.draw(play);
   speaker.prime();
   canvas.dataset.ready='yes';requestAnimationFrame(tick);
 })
   .catch(err=>{console.error(err);$('status').textContent='The chart could not open. Keep the art folder beside index.html.'});
})();
