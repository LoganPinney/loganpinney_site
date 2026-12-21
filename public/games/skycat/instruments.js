// Interactive drawings inside the two instruments. All bearings remain reversible.
(()=>{
'use strict';
const {smooth,clamp}=SkyCore;
const {loop,path,text,pivot,wash,crescent,lancet,flick,light,compass,arrow,bubble,constellation,ink,red,gold,cream,blue,tau}=SkyPen;
const pear=[[-13,-121],[-51,-101],[-60,-39],[-96,15],[-91,67],[-46,112],[20,121],[74,97],[97,39],[73,-16],[41,-52],[36,-106],[-13,-121],[-4,-165],[36,-194]];
const leaf=[[-1,-156],[-51,-187],[-100,-175],[-78,-154],[-56,-142],[-1,-156]];
const fragment=[[19,-27],[85,-87],[117,-36],[191,-82],[231,-34]];
function pearMark(c,x,y,size=1,colour='#f8cf75'){
  pivot(c,x,y,-.12,size,()=>{
    constellation(c,pear,colour,5.42);constellation(c,leaf,colour,3.63);
    c.lineWidth=2;c.strokeStyle=colour+'88';
    c.stroke(new Path2D('M-17 -130C-82 -123 -53 -66 -99 -7 C-172 107 28 187 93 87 C137 17 68 -28 59 -79 Q44 -140 -17 -130Z'));
  })
}
function skiff(c,x,y,size=1,k='#fff2cf'){
  pivot(c,x,y,-.057,size,()=>{
    const edge='#73432f';
    path(c,[[-131,-4],[-12,-133],[116,-7]],edge,3,'#c9d8d7');
    path(c,[[-11,-134],[-47,22],[87,11]],edge,2.42,k);
    path(c,[[-164,-47],[-109,54],[102,54],[170,-48],[0,4]],edge,3,'#e3c193');
    path(c,[[-164,-47],[0,4],[102,54],[-109,54]],edge,2.3,k);
    path(c,[[-101,47],[62,46],[-32,36]],'#ab6a41',1.52);
    path(c,[[0,4],[44,-7],[150,-39]],'#f7e1b4',1.62);
    for(let j=0;j<13;j++)path(c,[[21+j*8,3-j*2],[42+j*6,18-j]],'#996342',1.3);
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(-162+j*24,71+j*13);c.bezierCurveTo(-81,93+j*9,3,52+j*11,143-j*24,74+j*12);
      c.strokeStyle='#ffe8aa88';c.lineWidth=2.1;c.stroke()
    }
  })
}
function skyBand(){
  const sheet=document.createElement('canvas');sheet.width=3696;sheet.height=810;
  const c=sheet.getContext('2d');let seed=761033;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const g=c.createLinearGradient(0,0,0,810);g.addColorStop(0,'#1b223c');g.addColorStop(.6,'#30486a');g.addColorStop(1,'#719697');
  c.fillStyle=g;c.fillRect(0,0,3696,810);
  for(let k=0;k<106;k++){
    const x=rand()*3696,y=rand()*810;
    wash(c,x,y,40+rand()*286,k%3?'#657fac39':'#19223e64');
  }
  for(let j=0;j<1230;j++){
    const x=rand()*3696,y=rand()*810,r=.37+1.73*rand();
    loop(c,x,y,r,'#fff0c4'+['95','79','bb','e3'][j%4],0)
  }
  for(let j=0;j<12;j++){
    const q=125+j*249;
    c.strokeStyle='#e4d8b438';c.lineWidth=1.3;
    c.beginPath();c.ellipse(q,455,433+j*3,826,j*.18,.2,tau);c.stroke()
  }
  for(let j=0;j<19;j++){
    const x=rand()*3696,y=rand()*810;
    const q=fragment.map(([a,b])=>[x+a*.86,y+b*(j%2?-1:1)]);
    constellation(c,q,'#b6cad676',2.4)
  }
  for(let j=0;j<9;j++){
    const pts=[];for(let i=0;i<=184;i++)pts.push([i*21,685+j*21+22*Math.sin(i*.23)+13*Math.sin(i*.54+j*.226)]);
    path(c,pts.concat([[3710,814],[0,815]]),'#e0ecda6e',1.7,j%2?'#7dabb236':'#d7c79e16')
  }
  return sheet;
}
window.SkyInstruments=class{
  constructor(view){this.v=view;this.c=view.c;this.band=skyBand()}
  chart(){
    const {v,c}=this;
    v.full('finale','atlas');
    compass(c,579,511,233);
    for(let i=0;i<4;i++){
      const t=i*tau/4;
      text(c,['N','E','S','W'][i],579+263*Math.sin(t),515-262*Math.cos(t),32,red,'normal')
    }
    const q=[[1104,540],[1241,313],[1426,556]];
    c.setLineDash([6,9]);path(c,q,'#8f6040',2.54);c.setLineDash([]);
    pearMark(c,1104,540,.58,'#80673f');skiff(c,1241,311,.43);
    lancet(c,1426,447,197,'#754531','#ffeba5',3,'#dc802c');
    for(const [x,y] of q)loop(c,x,y,110,'#9f794d',1.48);
    text(c,'Three bearings',1263,740,41,blue);
    bubble(c,960,980,'Close','action',null,v.small)
  }
  trace(g){
    const {v,c}=this;
    v.full('finale','atlas');
    const x=1219,y=292,h=423,shift=g.trace*358,answer=g.aligned;
    // The front elevation of the missing house is a line pass of the actual model.
    c.save();c.globalAlpha=.63;v.houseInk(560,497,.519,7);c.restore();
    for(const r of [216,232])loop(c,556,542,r,'#af8a53',1.32,3.35,5.82);
    compass(c,605,752,41);
    c.save();c.setLineDash([4,7]);
    path(c,[[x-224,y],[x+261,y]],'#a98554',1.45);
    path(c,[[x-236,y+h],[x+251,y+h]],'#b3936b',1.53);
    path(c,[[x,y-57],[x,y+h+78]],'#a8885f',1.73);c.restore();
    for(let j=0;j<=24;j++){
      const a=x-197+j*16.5;
      path(c,[[a,y+h+28],[a,y+h+(j%4?38:52)]],'#805434',1.32)
    }
    // The heavy sepia mark is deliberately incomplete. Its gilt echo is the tracing.
    c.save();c.setLineDash([12,7]);lancet(c,x,y,h,'#693d31','#ffedb337',4.36,'#ad764133',true);c.restore();
    if(answer)wash(c,x,y+.37*h,218,'#ffce636e');
    pivot(c,x+shift,y,0,1,()=>{
      c.beginPath();c.moveTo(-161,-25);c.quadraticCurveTo(-41,-47,166,-31);
      c.lineTo(171,h+5);c.lineTo(141,h+41);c.lineTo(-164,h+36);c.closePath();
      c.fillStyle=answer?'#fff59436':'#fffbdf62';c.fill();
      c.lineWidth=2.07;c.strokeStyle=answer?'#ac6e27':'#99826e';c.stroke();
      path(c,[[141,h+41],[141,h+5],[171,h+5]],'#976742',1.64,'#edce8a8c');
      for(const [u,j] of [[-132,-14],[135,-14],[-132,h+17]]){
        loop(c,u,j,8,'#886443',1.7);loop(c,u,j,4,'#bb8f47',0)
      }
      if(answer)lancet(c,0,0,h,'#633c23','#ffe78b74',9,'#f5b739');
      lancet(c,0,0,h,answer?'#f5bd42':'#315966',null,answer?4.8:5.7,answer?'#ffc548':'#78b4b044')
    });
    if(!answer){
      const d=-Math.sign(shift);arrow(c,x+shift+d*207,y+220,d,1.04,red);
      if(g.seconds>3||g.notice==='align')flick(c,x+shift*(.54+.39*Math.cos(g.time*2.52)),y-62,g.time,1.17,d<0?Math.PI:0)
    }else if(g.transition)v.flash(x-28,y+115,g.transitionT,'#bf7d2a');
    bubble(c,960,978,answer?(g.transition?'Traced':'Take tracing'):'Slide the tracing',answer?'action':'move',null,v.small)
  }
  lens(g){
    const {c,v}=this,m=v.p.finale;
    v.dome(g,true);
    const [x,y,r]=m.glass;
    const blink=g.scene==='bearing',near=g.aligned||blink;
    const bearing=g.lens,dx=(v.p.lens.target-bearing)*1300;
    c.save();c.beginPath();c.arc(x,y,r+1,0,tau);c.clip();
    c.drawImage(this.band,x-1848-bearing*1300,y-405);
    if(blink){
      wash(c,x,y,520,'#fff6d2ef');loop(c,x,y,r+2,'#fff0dcbc',0);
      v.houseInk(x,y-37,.648,7);
      const tx=x-46,ty=y+172;
      wash(c,tx,ty,42,'#fbc545b0');
      lancet(c,tx,ty-44,82,red,'#ffcc5e',2.36,'#fff5b3');
      for(let j=0;j<7;j++){
        c.setLineDash([4,8]);
        path(c,[[x+(j-3)*68,y+264],[x+(j-3)*46,y+117-(j%4)*51]],'#9a643c',1.86);c.setLineDash([]);
        loop(c,x+(j-3)*68,y+264,12,'#975531',2.3);loop(c,x+(j-3)*68,y+264,6,'#ebbb5a',0)
      }
    }else{
      pearMark(c,x+(v.p.lens.pear-bearing)*1300,y+19,1.21);
      skiff(c,x+(v.p.lens.skiff-bearing)*1300,y+38,1.26);
      const top=y-190;
      wash(c,x+dx,y-51,211,'#ffe48c5d');
      lancet(c,x+dx,top,381,'#fff1af','#ffc75f32',5.74,'#fdd580');
      c.save();c.setLineDash(near?[]:[14,7]);
      if(near)lancet(c,x,top,381,'#fff9e1','#fff8ab42',11);
      lancet(c,x,top,381,near?'#e79924':'#a7f2f1',null,near?5.86:4.76);
      c.restore();
      if(near)wash(c,x-26,top+103,84,'#fbc54596');
      if(!near&&(g.seconds>3.4||g.notice==='align'||Math.abs(bearing)>.995)){
        const side=Math.sign(dx),u=x+side*(229+31*Math.sin(4*g.seconds));
        flick(c,u,y-128,g.time,1.23,side<0?Math.PI:0);arrow(c,u,y-76,side,.79,'#ffdc75')
      }
      for(let j=0;j<4;j++){
        const a=j*Math.PI*.5;
        pivot(c,x,y,a,1,()=>path(c,[[0,361],[0,303]],near?'#ffce4d':'#fff2ca',2.07))
      }
    }
    c.restore();v.layer('finale','lens');
    if(near)loop(c,x,y,r+1,'#ffe480',5);
    if(g.transition?.kind==='found')v.flash(x-26,y-86,g.transitionT,'#fff9ab');
    const msg=blink?'Return to wheel':near?(g.transition?'Found':'Set bearing'):'Sweep the sky';
    bubble(c,x,976,msg,near?'action':'move',null,v.small);
  }
}
})();
