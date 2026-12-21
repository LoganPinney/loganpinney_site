// Original procedural sounds. All takes use the same partials and envelopes.
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.SkySound=factory();
})(globalThis,()=>{
  "use strict";
  const rate=48000,pi=Math.PI;
  const steps=[293.6648,369.9944,439.997,493.883,587.33,739.989,880];
  const durations={start:.44,lock:1.46,paw:.147,step:.225,wake:2.7,purr:3.25,return:3.8,
    tap:.19,pear:1.12,paper:.61,page:.87,register:1.15,brass:.64,tune:.85,door:.72,latch:.47,
    gleam:.66,found:2.05,touch:1.68,breath:1.95,feather:.68,fold:.57};
  function synth(type,id=0){
    const length=durations[type]||.25;
    const a=new Float32Array(Math.round(rate*length));
    const pads=[.79,.44,.68,.30,.82,.49,.63,.34], pitches=[182,197,172,212,184,209,168,194];
    const pad=pads[id%8],stone=pitches[id%8],board=(id&1?193:133)+[0,12,-7,6][id>>1];
    let seed=237+id*891,grain=0,slow=0,warm=0,breath=0;
    let i=0;
    return function render(count=a.length){
      const end=Math.min(i+count,a.length);
      for(;i<end;i++){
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
        // Muffle the pads. The inner paw just brushes the tread and the outside paw takes weight.
        if(type==='paw'){
          const pressure=[.9,.72,1,.66][id>>1];
          sample=(warm*.154+slow*.068+grain*.026+.022*wine(board)*env(12,.004))*env(38,.009)*pressure;
        }
        if(type==='step'){
          const tap=(.011*wine(stone)+.004*wine(stone*1.49))*env(24,.011);
          const hush=(warm*.071+slow*.033+(grain-slow)*.008)*env(18,.026);
          sample=(tap+hush)*pad;
        }
        // A dry vellum stroke, then a quieter rub where the sheet lands on the binding.
        if(type==='paper'||type==='page'||type==='fold'){
          const u=t/length,turn=type==='page';
          const brush=Math.exp(-((u-.34)**2)/.043)+.73*Math.exp(-((u-.71)**2)/.0052);
          const fibres=.69+.085*wine(8)+.13*wine(28)+.08*wine(105)+.10*wine(218);
          const rustle=(grain*.26-slow*.11+noise*.019)*brush*fibres;
          const flutter=wine(78+112*u)*Math.exp(-((u-.73)**2)/.0032)*.042;
          sample=(rustle+flutter)*(turn?1:.79)*Math.min(1,t/.086)*(type==='fold'?.49:1);
        }
        if(type==='tap'||type==='door'||type==='latch'||type==='brass'||type==='register'){
          const wood=type==='door'||type==='tap';
          const first=wood?196:534;
          const thud=(wine(first)*.057+wine(first*1.56)*.041+grain*.21)*env(56,.0014);
          const delay=type==='latch'?.143:type==='register'?.208:.094;
          const u=t-delay;
          const second=u<=0?0:(grain*.175+.053*wine(326)+.031*wine(853))*Math.min(1,u/.0013)*Math.exp(-u*52);
          sample=thud+second*.88;
          if(type==='brass'||type==='latch'){
            sample+=(.025*wine(1197)+.020*wine(1616)+.009*wine(2739))*env(9.6,.0023);
            if(type==='brass')sample+=.098*(warm-grain*.42)*env(5,.106)*(.77+.31*wine(26));
          }
          if(type==='door'){
            const squeak=wine(227+44*t+1.27*wine(3),.63*wine(43))+.32*wine(533-21*t);
            sample+=((warm-slow)*.16+squeak*.012)*Math.sin(pi*t/length)**2
          }
          if(type==='register')sample+=.58*bell(steps[3])+.027*wine(steps[5])*env(4,.09);
        }
        if(type==='gleam')sample=.32*bell(steps[id])+.048*(slow+.32*wine(163))*env(32,.006);
        if(type==='pear')sample=.43*bell(steps[5])+.036*wine(1318.51)*env(6,.006)+.08*grain*env(33);
        if(type==='tune')sample=.048*(wine(578+31*t)+.36*wine(1174.66))*env(5.32,.124);
        if(type==='found')sample=.55*bell(steps[2])+(.057*wine(steps[4])+.032*wine(steps[6]))*env(1.91,.19);
        if(type==='touch')sample=(.047*wine(steps[1])+.017*wine(steps[4])+.037*wine(steps[2]))*env(2.8,.16)+.106*grain*env(19,.011);
        if(type==='feather')sample=.057*(grain-warm)*env(7,.09)+.026*wine(570+39*t)*env(4,.095);
        if(type==='breath')sample=.165*(warm-.83*breath)*Math.sin(pi*t/length)**2*(.73+.18*wine(.79));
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
      return i===a.length?a:null
    }
  }
  function sound(type,id=0){return synth(type,id)()}
  class Voice{
    constructor(){this.muted=false;this.cache=new Map();this.ctx=null;this.active=new Set();this.pcm=new Map()}
    prime(){
      // Precompute in short idle slices, including on direct-file launches.
      // The sound device still opens only in response to a gesture.
      const work=[];
      for(const [name,n] of [['start',2],['lock',7],['paw',8],['step',8],['wake',1],['purr',1],['return',1],
        ['tap',1],['pear',1],['paper',1],['page',1],['register',1],['brass',1],['tune',1],['door',1],
        ['latch',1],['gleam',7],['found',1],['touch',1],['breath',1],['feather',1],['fold',1]]){
        for(let i=0;i<n;i++)work.push([name+'-'+i,synth(name,i)]);
      }
      const enqueue=globalThis.requestIdleCallback?f=>requestIdleCallback(f,{timeout:65}):f=>setTimeout(f,12);
      const prepare=deadline=>{
        const until=performance.now()+Math.min(3.3,deadline?.timeRemaining?.()??3.3);
        do{
          const [key,bake]=work[0];
          if(this.cache.has(key)){work.shift();continue}
          const data=bake(1536);
          if(data){this.pcm.set(key,data);work.shift()}
        }while(work.length&&performance.now()<until);
        if(work.length)enqueue(prepare);
      };
      enqueue(prepare)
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
  return {Voice,sound,rate,steps,durations};
});
