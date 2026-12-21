// Original procedural sounds. All takes use the same partials and envelopes.
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.SkySound=factory();
})(globalThis,()=>{
  "use strict";
  const rate=48000,pi=Math.PI;
  const steps=[293.6648,369.9944,439.997,493.883,587.33,739.989,880];
  function sound(type,id=0){
    const length=({start:.44,lock:1.46,dust:.25,paw:.12,wake:2.7,purr:3.25,return:3.8})[type]||.25;
    const a=new Float32Array(Math.round(rate*length));
    let seed=237+id*891,grain=0,slow=0,warm=0,breath=0;
    for(let i=0;i<a.length;i++){
      const t=i/rate, damp=r=>Math.exp(-t*r);
      const wine=(freq,phase=0)=>Math.sin(2*pi*freq*t+phase);
      const env=(r,attack=.006)=>Math.min(1,t/attack)*damp(r);
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const noise=seed/2147483648-1;
      grain+=.16*(noise-grain);slow+=.028*(noise-slow);
      warm+=.036*(slow-warm);breath+=.007*(warm-breath);
      const click=type==='lock'||type==='start'?(wine(840-2800*t)*.067+wine(425-510*t)*.093+grain*.41)*env(72,.001):0;
      const bell=f=>.161*(wine(f)+.29*wine(f*2.004)+.102*wine(f*3.972)+.052*wine(f*6.151))*env(3.35,.012);
      let sample=0;
      if(type==='lock')sample=click+bell(steps[id]);
      if(type==='start'){
        const stroke=(grain-slow)*.093*env(5.8,.054)*(.57+.22*wine(8,-2.3)+.14*wine(37)+.07*wine(76));
        sample=click*.32+stroke+.052*(wine(367)+.31*wine(706))*env(48,.004);
      }
      if(type==='paw')sample=(slow*.096+grain*.075+.028*wine(id?204:133))*env(45,.005);
      if(type==='wake')sample=bell(587.33)*.5+.052*(wine(293.665)+.625*wine(440)+.75*wine(739.989))*env(1.62,.25);
      if(type==='purr'){
        // A gently rising trill with two breaths. Filter the air before pulsing it.
        const rush=.48+.32*wine(.743,-1.12)+.12*wine(1.54,.4);
        const phase=2*pi*24.72*t+1.42*wine(.72)+.28*wine(1.81)+.065*wine(10);
        const motor=.54+.23*Math.sin(phase)+.095*Math.sin(2*phase-.86);
        const voice=.034*Math.sin(4*phase)+.019*Math.sin(5*phase+1.6)+.011*Math.sin(7*phase);
        sample=(voice+.517*(warm-.74*breath))*motor*(.42+.94*rush)*env(.35,.35)*Math.min(1,(length-t)/.53);
      }
      if(type==='return')sample=(.061*wine(146.832)+.056*wine(220)+.049*wine(369.994)+.03*wine(440)+.021*wine(880))*env(.86,.15);
      a[i]=sample*Math.min(1,(length-t)/.042);
    }
    return a;
  }
  class Voice{
    constructor(){this.muted=false;this.cache=new Map();this.ctx=null;this.active=new Set();this.pcm=new Map()}
    prime(){
      // Only compute sample values at load. AudioContext is created in the input gesture.
      for(const [name,n] of [['start',2],['lock',7],['paw',2],['wake',1],['purr',1],['return',1]]){
        for(let i=0;i<n;i++)this.pcm.set(name+'-'+i,sound(name,i));
      }
    }
    start(){
      if(this.muted)return;
      try{
        if(!this.ctx){const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;this.ctx=new AC()}
        if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
      }catch(_){this.ctx=null}
    }
    pause(){for(const n of this.active){try{n.stop()}catch(_){}}this.active.clear()}
    mute(on){this.muted=on;if(on)this.pause();else this.start()}
    event(name,id){
      const c=this.ctx;
      if(!c||this.muted)return;
      const key=name+'-'+id;
      if(!this.cache.has(key)){
        const data=this.pcm.get(key)||sound(name,id),b=c.createBuffer(1,data.length,rate);
        b.copyToChannel(data,0);this.cache.set(key,b);
        this.pcm.delete(key);
      }
      const n=c.createBufferSource();n.buffer=this.cache.get(key);n.connect(c.destination);this.active.add(n);
      n.onended=()=>this.active.delete(n);n.start();
    }
  }
  return {Voice,sound,rate,steps};
});
