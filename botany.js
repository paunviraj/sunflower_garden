'use strict';
const {sin,cos,abs,pow,sqrt,min,max,round,floor,PI}=Math,TAU=2*PI;
const clamp=x=>min(1,max(0,x)),mix=(a,b,p)=>a+(b-a)*p;
function smooth(a,b,x){const p=clamp((x-a)/(b-a));return p*p*(3-2*p)}
function rand(i){return ()=>((i=Math.imul(1664525,i)+1013904223>>>0)/4294967296)}
function layer(w,h=w){let el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d')}
function grad(g,...stops){stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
function linear(c,y,h,...stops){return grad(c.createLinearGradient(0,y,0,h),...stops)}
function circle(c,x,y,r,col,ry=r){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);c.fill()}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function draw(c,d,col,stroke=0){let p=new Path2D(d);if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}}
function glow(c,x,y,r,col,a=1){
 if(a<=0||r<.01)return;let temp=c.globalAlpha;c.globalAlpha*=clamp(a);
 let g=grad(c.createRadialGradient(x,y,0,x,y,r),col,col+'84',col+'2f',col+'0b',col+'00');
 rect(c,x-r,y-r,2*r,2*r,g);c.globalAlpha=temp
}
function star(c,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r,r);
 draw(c,'M0 -1.4Q.05 -.06 1 0Q.04 .04 0 1.4Q-.04 .04 -1 0Q-.04 -.04 0 -1.4',col);
 c.restore()
}
const sparks={};
function spark(c,x,y,r,col='#ffb442',a=1){
 if(a<=.01||r<.2)return;
 if(!sparks[col]){
  let p=layer(96);glow(p,48,48,48,col,.87);glow(p,48,48,19,col);circle(p,48,48,5.2,'#fffce3');sparks[col]=p.canvas
 }
 let prev=c.globalAlpha;c.globalAlpha*=min(1,a);c.drawImage(sparks[col],x-r,y-r,r*2,r*2);c.globalAlpha=prev
}
// Botanical textures. Each wing has its own hinge at the thorax.
const flowers=[],thumbs=[],tiny=[],wings=[],fog=[];
let stem;
function initGarden(suns,atlas){
 if(flowers.length)return;

 for(let n=0;n<4;n++){
  const g=layer(320),w=atlas.width/4;
  g.drawImage(atlas,n*w+2,0,w-4,atlas.height,0,0,320,320);
  wings.push(g.canvas)
 }
 // Separate the three sunflower heads and the stemmed side view.
 for(let j=0;j<4;j++){
   const w=suns.width/2;
   const g=layer(640);
   g.drawImage(suns,(j%2)*w+2,j>1?w-6:1,w-5,w-10,0,0,640,640);
   const im=g.getImageData(0,0,640,640);
   for(let i=0;i<640*640;i++){
     const x=i%640,y=floor(i/640);
     let m=smooth(0,5,min(x,y,639-x,639-y));
     if(j<3)m*=smooth(337,306,Math.hypot(x-320,y-314));
     im.data[4*i+3]=255*m*smooth(58,203,im.data[4*i+3])
   }
   g.putImageData(im,0,0);
   if(j===3){stem=g.canvas;break}
   flowers.push(g.canvas);
   for(let [arr,size] of [[thumbs,134],[tiny,38],[fog,24]]){
     let b=layer(size);b.imageSmoothingQuality='high';b.drawImage(g.canvas,0,0,size,size);arr.push(b.canvas)
   }
 }
 bakeSun()
}
const colors=['#ff9834','#36bfff','#ff3298','#ffd49b'];
function butterfly(c,x,y,d,dir,phase,key){
 if(d<2)return;
 const f=.16+.84*abs(cos(phase)),h=.65+.25*f;
 c.save();c.translate(x,y);c.rotate(dir);c.scale(d/320,d/320);
 spark(c,0,-7,230,colors[key],.34);
 for(let k of [-1,1]){
  c.save();c.transform(k*f,sin(phase)*.22,0,h,0,0);
  if(k===1)c.drawImage(wings[key],160,0,160,320,-3,-152,160,320);
  else{c.translate(157,0);c.scale(-1,1);c.drawImage(wings[key],0,0,160,320,0,-152,160,320)}
  c.restore()
 }
 circle(c,0,1,6,'#311220',32);circle(c,-1,-5,2.2,'#ffbf67',24);
 c.restore()
}
function sprite(c,x,y,d,p,a,h=1){
 c.save();c.translate(x,y);c.scale(1,h);c.rotate(a);c.drawImage(p,-d/2,-d/2,d,d);c.restore()
}

// A sunflower consists of curved rays in three whorls around a domed disk.
// Only the disk texture is shared. The individual rays turn in depth.
const rayTextures=Array.from({length:6},(_,k)=>{
 const g=layer(112,344),r=rand(9402+k);
 g.translate(55,339);
 let tip=k%3*7-8;
 const path=new Path2D('M0 0 C-9 -51 -53 -166 -42 -227 Q-39 -282 '+tip+' -331 Q41 -299 40 -225 C57 -169 16 -74 0 0');
 g.fillStyle=linear(g,0,-328,'#702009','#e06704','#ffbc00',k%2?'#ffdb15':'#ffd211','#ffeb71');g.fill(path);
 g.clip(path);
 for(let i=0;i<102;i++){
  const u=r()-.5;
  let q=108*u;
  draw(g,'M0 0 Q'+q*.8+' -142 '+q+' -218 Q'+q+' -270 '+(tip+u*25)+' -336',i%3?'#ff620322':'#fffabc55',.5+r()*2.4)
 }
 draw(g,'M-4 -5 Q-8 -231 '+tip+' -337 Q-58 -214 -4 -5','#ff690632');
 draw(g,'M6 -62 Q31 -208 '+tip+' -337 Q46 -260 6 -62','#ffffa456');
 g.lineWidth=4;g.strokeStyle='#fff6b4c0';g.stroke(path);
 for(let i=0;i<8;i++){
  let x=54*r()-27,y=-222+r()*112,a=1+3*r();
  circle(g,x,y,a,'#88340170');circle(g,x-.6,y-.9,a*.85,'#ffc53e');circle(g,x-1.1,y-1.1,a*.38,'#fffcea')
 }
 return g.canvas
});
const disk=(()=>{
 const g=layer(470),r=rand(412);g.translate(235,235);
 circle(g,0,0,223,grad(g.createRadialGradient(0,0,0,0,0,223),'#26101a','#43150f','#6d2505','#db6811'));
 for(let i=0;i<2130;i++){
   let u=sqrt(i/2130),a=i*2.399963,x=222*u*cos(a),y=222*u*sin(a);
   let d=3.7+r()*2.95+1.55*u;
   circle(g,x,y,d+1,'#2a0e137b');
   circle(g,x,y,d,[['#371417','#240d14','#4e200a'],['#5d1b08','#742b06','#30110f'],['#c4590e','#9e3f0b','#64220f'],['#e28407','#ffaf0c','#f79e0a']][u<.52?0:u<.81?1:u<.93?2:3][floor(r()*3)]);
   circle(g,x-1.2,y-1.94,d*.54,u<.8?'#ffc94a54':'#ffe15bd0');
   if(i%7===0)circle(g,x-1.3,y-2.5,1.35,'#ffe299')
 }
 glow(g,-123,-103,161,'#ff8610',.22);return g.canvas
})();
function helianthus(c,x,y,d,yaw,pitch,time,bloom=1){
 if(d<1)return;
 c.save();c.translate(x,y);c.scale(d/620,d/620);
 const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
 // Local head coordinates projected along a rotating normal.
 function proj(u,v,w){
   let h=v*cp-w*sp,z=v*sp+w*cp;
   let k=1590/(1590+u*sy-z*cy);
   return [(u*cy+z*sy)*k,h*k]
 }
 const r=rand(524);
 for(let j=0;j<3;j++)for(let i=0;i<34-j*3;i++){
   const a=TAU*i/(34-j*3)+j*.53+.043*sin(time+i)+.06*r();
   const s=sin(a),q=cos(a),length=(281+25*r()-16*j);
   let delta=sin(i*34+time*1.9)*.046+.03*r()+.09*j;
   let h=length*(.49+.51*bloom);
   const base=proj(q*95,s*95,0),end=proj(h*cos(a+delta),h*sin(a+delta),-21+24*j+21*sin(i*14+time)+130*(1-bloom));
   let w=(67-5*j)*(.81+r()*.4);
   c.save();c.transform((-s*cy+q*sp*sy)*w/112,q*cp*w/112,(base[0]-end[0])/344,(base[1]-end[1])/344,base[0],base[1]);
   c.drawImage(rayTextures[(i+j)%6],-56,-344);
   c.restore()
 }
 c.transform(cy,0,sy*sp,cp,sy*10,-sp*10);
 c.drawImage(disk,-136,-136,272,272);
 c.restore()
}
function bakeSun(){
 let g=layer(512);helianthus(g,256,256,493,0,.02,0);
 flowers[3]=g.canvas;
 for(let [a,w] of [[thumbs,104],[tiny,36],[fog,32]]){
  const m=layer(w);m.drawImage(g.canvas,0,0,w,w);a[3]=m.canvas
 }
}
// Bright-pass bloom, separable three-scale scatter on a smaller light buffer.
// Only the light is soft. The focused artwork stays at native resolution.
let glowBuffer;
function scatter(c,W,t){
 const target=c.canvas,ratio=target.width/W;
 const h=round(target.height/7),w=round(target.width/7);
 if(!glowBuffer||glowBuffer.canvas.width!==w||glowBuffer.canvas.height!==h)glowBuffer=layer(w,h);
 let g=glowBuffer;g.clearRect(0,0,w,h);g.drawImage(target,0,0,w,h);
 const pixels=g.getImageData(0,0,w,h),p=pixels.data;
 for(let i=0;i<p.length;i+=4){
    let e=max(0,(p[i]*.39+p[i+1]*.46+p[i+2]*.15-128)/132);
    p[i]*=e;p[i+1]*=e;p[i+2]*=e
 }
 g.putImageData(pixels,0,0);
 c.save();c.resetTransform();c.globalCompositeOperation='screen';
 for(let i=0;i<11;i++){
   let d=(4+2.65*i)*ratio;
   c.globalAlpha=(.046-i*.0032)*(1-.82*smooth(9.8,12,t));
   c.drawImage(g.canvas,d*cos(i*2.4),d*sin(i*2.4),target.width,target.height)
 }
 c.restore()
}
