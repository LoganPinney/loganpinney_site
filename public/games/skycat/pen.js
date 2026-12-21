// The small moving marks are drawn in the same 1920 × 1080 plane as the Blender prints.
(()=>{
'use strict';
const {smooth,blend,clamp}=SkyCore;
const tau=Math.PI*2,ink='#462e2c',red='#972e23',gold='#c58632',cream='#fff8e5',blue='#253049';
const moon=new Path2D('M.46 -.856 C-.46 -1.312 -1.23 -.566 -.97 .311 C-.74 1.212 .556 1.286 .943 .181 C.437 .868 -.378 .532 -.314 -.07 C-.243 -.59 .172 -.36 .037 -.142 C.434 -.208 .502 -.808 -.032 -.784 C.102 -.84 .27 -.864 .46 -.856Z');
const stroke=new Path2D('M-24 4 Q-12 4 -5 -4 Q6 -15 21 -6 Q13 -7 10 2 Q5 12 -7 8 Q-18 4 -24 6Z');
const tape=new Path2D('M-149 -8 Q-144 -41 -112 -39 Q-31 -41 76 -38 Q139 -41 143 -27 Q168 6 139 30 Q124 40 83 39 L-99 40 Q-158 41 -149 -8Z');
function loop(c,x,y,r,col,width=1,start=0,end=tau){
  c.beginPath();c.arc(x,y,r,start,end);
  if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  else{c.fillStyle=col;c.fill()}
}
function path(c,points,col,w,fill){
  c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
}
function text(c,msg,x,y,size=36,col=ink,style='italic',align='center'){
  c.font=style+' '+size+'px Georgia, "Times New Roman", serif';
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(msg,x,y)
}
function pivot(c,x,y,angle,size,fn,dy=1){
  c.save();c.translate(x,y);if(angle)c.rotate(angle);
  c.scale(size,size*dy);fn();c.restore()
}
function wash(c,x,y,r,colour,amount=1){
  c.save();c.globalAlpha*=clamp(amount);
  const a=c.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,colour);a.addColorStop(1,colour.slice(0,7)+'00');
  c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function crescent(c,x,y,r,k='#ffc34e',edge=ink,weight=1.8){
  pivot(c,x,y,0,r,()=>{
    if(k){c.fillStyle=k;c.fill(moon)}
    if(edge){c.lineWidth=weight/r;c.strokeStyle=edge;c.stroke(moon)}
  })
}
function lancet(c,x,y,h,colour,fill,width=3,moonFill=null,partial=false){
  const l=SkyData.chapters.lancet;
  pivot(c,x,y,0,h,()=>{
    const r=l.w/2,m=l.moon,t=l.transom;
    c.beginPath();c.moveTo(-r,1);c.lineTo(-r,1-l.shoulder);
    c.bezierCurveTo(-r,.209,-.131,.088,0,0);c.bezierCurveTo(.131,.088,r,.209,r,1-l.shoulder);
    c.lineTo(r,1);if(!partial)c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}
    c.lineWidth=width/h;c.strokeStyle=colour;c.stroke();
    c.beginPath();c.moveTo(-r,t);c.lineTo(r,t);
    c.moveTo(m[0],t);c.lineTo(m[0],m[1]+m[2]*.8);
    for(const d of [-1,1]){
      c.moveTo(m[0],t);c.bezierCurveTo(m[0]+d*.14,t-.014,d*.65*r,t-.11,d*.9*r,t-.147);
    }
    c.stroke();crescent(c,m[0],m[1],m[2],moonFill,colour,width/h);
  })
}
function flick(c,x,y,t,size=1,angle=0){
  pivot(c,x,y,angle+.19*Math.sin(t*5),size,()=>{
    wash(c,0,0,52,'#ffc34abb',.85);
    c.lineWidth=2.12;c.strokeStyle='#ab5522';c.fillStyle='#ffb82e';
    c.fill(stroke);c.stroke(stroke);
    c.beginPath();c.moveTo(-9,3);c.quadraticCurveTo(0,-3,9,-4);c.lineWidth=2.32;c.strokeStyle='#fff4ad';c.stroke()
  })
}
function light(c,x,y,t,r=24){
  const a=1+.09*Math.sin(t*4.81);
  pivot(c,x,y,.095,a,()=>{
    wash(c,0,0,r*2.23,'#ffcd5cb5');
    loop(c,0,0,r+5.5*Math.sin(t*2.9),'#b9742a',1.77);
    loop(c,0,0,r-4,'#fff7c6',1.85,-1.81,3.45);
  })
}
function compass(c,x,y,r,focus=false){
  c.save();c.translate(x,y);
  for(let i=0;i<4;i++)loop(c,0,0,r*[.69,.83,.94,1][i],i===2?'#965938':'#b98c57',i===2?1.8:1.06);
  for(let j=0;j<60;j++){
    c.rotate(tau/60);
    path(c,[[0,-r*.94],[0,-r*(j%5?.883:.829)]],'#925733',j%5?1.04:1.93)
  }
  for(let i=0;i<8;i++){
    const h=i%2?.48:.77,w=i%2?.053:.112;
    path(c,[[-w*r,0],[0,-r*h],[0,0]],ink,1.5,focus?'#a73e2e':'#b88947');
    path(c,[[0,0],[0,-r*h],[w*r,0]],ink,1.5,'#ffefba');
    c.rotate(tau/8)
  }
  loop(c,0,0,r*.12,'#dfaf54',0);loop(c,0,0,r*.12,ink,1.93);c.restore()
}
function arrow(c,x,y,dir=1,scale=1,colour=red){
  c.save();c.translate(x,y);c.scale(dir*scale,scale);
  c.strokeStyle=colour;c.lineWidth=3.42;
  c.beginPath();c.moveTo(-25,2);c.quadraticCurveTo(3,-1,25,0);
  c.moveTo(9,-13);c.quadraticCurveTo(19,-2,25,0);c.lineTo(9,14);c.stroke();c.restore()
}
function bubble(c,x,y,label,mode='action',progress=null,small=false){
  const font=small?44:34;
  c.font='italic '+font+'px Georgia, "Times New Roman", serif';
  const tw=c.measureText(label).width;
  const w=Math.ceil(tw+(mode==='move'?147:mode==='action'?114:61))*.5,h=small?44:36;
  x=clamp(x,w+16,1920-w-16);
  pivot(c,x,y,-.022,1,()=>{
    c.beginPath();c.moveTo(-w+h,-h);
    c.bezierCurveTo(-w-h*.23,-h,-w-h*.32,h,-w+h,h);
    if(mode==='action'){c.lineTo(-11,h);c.lineTo(0,h+16);c.lineTo(12,h)}
    c.quadraticCurveTo(w*.3,h+1,w-h,h-1);
    c.bezierCurveTo(w+h*.39,h-3,w+h*.24,-h+1,w-h,-h);
    c.quadraticCurveTo(12,-h+1,-w+h,-h);c.closePath();
    c.fillStyle='#fff8e6f7';c.fill();c.lineWidth=2.53;c.strokeStyle=ink;c.stroke();
    if(mode==='action'){
      const hold=label==='Hold',u=hold?w-h-6:-w+h+6;
      loop(c,u,0,h-8,'#c08a46',1.45);
      if(progress!=null)loop(c,u,0,h-5,'#9b3328',5.3,-Math.PI*.5,-Math.PI*.5+tau*progress);
      text(c,'E',u-1,2,font+2,red,'italic bold');
      text(c,label,hold?-34:34,1,font,blue)
    }else if(mode==='move'){
      arrow(c,-w+42,0,-1,.81);arrow(c,w-42,0,1,.81);text(c,label,0,1,font,blue)
    }else text(c,label,0,1,font,mode==='soft'?red:blue);
  });
}
function constellation(c,pts,col='#c39a64',r=4){
  path(c,pts,col,1.96);
  for(let i=0;i<pts.length;i++){
    const [x,y]=pts[i];
    loop(c,x,y,r*(i%3===0?1.46:1),col,0);
    loop(c,x-1,y-1,r*.49,'#fff4cb',0)
  }
}
function printButton(c,x,y,w,str,selected){
  c.save();c.translate(x,y);c.scale(w/300,1.08);
  c.fillStyle=selected?'#27304a':'#fff7e5';c.fill(tape);
  c.strokeStyle=selected?'#202437':'#714230';c.lineWidth=2.35;c.stroke(tape);
  c.scale(.979,.864);c.strokeStyle='#cb9651';c.lineWidth=1.39;c.stroke(tape);c.restore();
  text(c,str,x,y+1,40,selected?cream:blue)
}
window.SkyPen={loop,path,text,pivot,wash,crescent,lancet,flick,light,compass,arrow,bubble,constellation,printButton,ink,red,gold,cream,blue,tau};
})();
