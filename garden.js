// Fractal value noise, used for the night sky and the lunar surface.
const lengthSeconds=20;
const cloudNoise=(()=>{
 const r=rand(86),a=Float32Array.from({length:65536},()=>r());
 return (x,y)=>{
   const i=floor(x),j=floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);
   let k=(i+256*j)&65535;
   return mix(mix(a[k],a[(k+1)&65535],u),mix(a[(k+256)&65535],a[(k+257)&65535],u),v)
 }
})();
function mist(x,y){
 let n=0;for(let i=0;i<6;i++){n+=cloudNoise(x,y)*.50**(i+1);let p=x;x=y*1.55+x*1.52+24;y=y*1.52-p*1.55}
 return n
}
const heavens=(()=>{
 let g=layer(1536),b=g.createImageData(1536,1536),r=rand(898);
 for(let y=0;y<1536;y++)for(let x=0;x<1536;x++){
   const i=(y*1536+x)*4,n=mist(x/294,y/324),z=(y+x*.58-1126)/636;
   const spine=Math.exp(-((2.7*z+n-.62)**2));
   const k=spine*pow(.32+n,4),blue=.55+.45*sin(x*.006+n*5);
   b.data[i]=3+k*(37-20*blue)+n*6;b.data[i+1]=4+k*(5+13*blue)+n*8;b.data[i+2]=18+54*k+n*16;b.data[i+3]=255
 }
 g.putImageData(b,0,0);
 for(let i=0;i<5900;i++){
   let x=1536*r(),y=1536*r(),d=.26+1.24*r()**6;
   circle(g,x,y,d,'rgba(250,244,255,'+(.07+.68*r())+')')
 }
 return g.canvas
})();
function firmament(c,t,W){
 c.drawImage(heavens,-max(W/2,960),-960,max(W,1920),1920);
 const r=rand(42);
 for(let i=0;i<286;i++){
  let x=(r()-.5)*1600,y=(r()-.5)*1840,l=.5+.5*sin(i+t*(1+3*r()));
  if(i%9===0)star(c,x,y,2+5*l,'#ffefcb');
  spark(c,x,y,3+11*l,i%4?'#ffc078':'#ab8cff',.26+.6*l)
 }
 for(let [start,x,y] of [[1.3,423,-306],[5.48,347,-686],[11.64,276,-744],[15,637,-713]]){
  let u=(t-start)/.93;if(u<0||u>1)continue;
  const a=x-u*715,b=y+u*308;
  c.save();c.globalAlpha=sin(u*PI);
  draw(c,'M'+a+' '+b+'l179 -77',grad(c.createLinearGradient(a,b,a+179,b-77),'#fff5bd','#ffbe9000'),2);
  spark(c,a,b,28,'#ffe993');c.restore()
 }
}
function curve(a){
 return [sin(a)**3,-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2)/16]
}
// A continuous crane move from the heart into its winding central aisle.
// The camera, flowers and butterflies all live in the same world coordinates.
const aisle=z=>47*sin(z*.0102)+21*sin(z*.019+1);
const leaf=(()=>{
 const l=layer(128);l.translate(6,115);
 draw(l,'M0 0 Q4 -28 20 -63 Q45 -107 114 -108 Q94 -38 65 -28 Q20 -23 0 0',linear(l,-108,0,'#c6e478','#308561','#043734','#041223'));
 draw(l,'M0 0 Q8 -59 112 -106 Q63 -72 0 0','#75b96f63');
 for(let j=0;j<10;j++)draw(l,'M'+j*8+' '+(-j*10)+'q2 -18 11 -25','#cefaca68',1.4);
 draw(l,'M0 0Q41 -63 112 -106','#b8df8a96',2.2);
 return l.canvas
})();
function plantHeart(){
 const r=rand(7031),out=[];
 const shape=Array.from({length:296},(_,i)=>curve(i*TAU/296));
 function plant(x,z,h,d,j,rim=false){
   out.push({x,z,h,d,j,rim,phase:r()*TAU,id:out.length,s:r()})
 }
 function inside(x,z){
   let hit=false;
   for(let i=0;i<296;i++){
    const [a,b]=shape[i],[u,v]=shape[(i+1)%296];
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)hit=!hit
   }return hit
 }
 for(let i=0;i<2700;){
   let x=2*r()-1,z=2*r()-1;
   if(!inside(x,z))continue;
   x*=549;z*=-549;
   let off=abs(x-aisle(z)),bank=smooth(30,130,off);
   let h=-23+50*r()+10*cos(x*.032+z*.023)+bank*21;
   let d=22+32*r()**1.6;
   if(off<38){h-=52;d*=.67}
   let n=mist(x/122+10,z/93-19)+.22*(r()-.5);
   let j=n<.34?5:n<.42?4:n<.54?1:n<.61?0:n<.69?2:6;
   if(r()<.27)j=floor(r()*7);
   plant(x,z,h,d,j);i++
 }
 for(let i=0;i<388;i++){
   let [x,y]=curve(TAU*i/388);
   plant(586*x,-586*y,47+7*sin(i*.12),45+r()*8,3,true)
 }
 for(let side of [-1,1])for(let i=0;i<92;i++){
   let z=i*10-494;
   plant(aisle(z)+side*(53+43*r()),z,12+39*r()+19*cos(z*.027+side),29+23*r(),[4,1,0,2,6,1,3,5][floor(r()*8)])
 }
 // A tall, backlit sunflower that the blue butterfly lands on.
 for(let p of out)if(p.z>107&&p.z<304&&abs(p.x-aisle(291))<56)p.h=min(-19,p.h);
 plant(aisle(291)-5,291,62,99,0);
 return out
}
const field=plantHeart();
const honey=['#ffad22','#ff691a','#ffdf78','#ffecb9','#ff5277','#cc6aff','#ff91a1'];
let sunArt;
function makeLight(){
 if(sunArt)return;
 sunArt=[];
 // Retain the veins and seed structure of the sunflower varieties.
 for(let [idx,hi,lo] of [[0,[255,214,49],[227,66,4]],[1,[255,186,45],[197,20,4]],[2,[255,237,136],[246,106,19]],[0,[255,254,239],[255,160,76]],[1,[255,141,143],[178,5,47]],[0,[236,163,255],[111,20,112]],[2,[255,195,192],[248,26,77]]]){
   let g=layer(440),w=440;g.drawImage(flowers[idx],0,0,w,w);
   let buf=g.getImageData(0,0,w,w),b=buf.data;
   for(let i=0;i<w*w;i++){
     let x=i%w-220,y=floor(i/w)-220,r=Math.hypot(x,y)/w,j=i*4;
     const l=(b[j]*.26+b[j+1]*.57+b[j+2]*.17)/255, v=smooth(.21,.86,l);
     let u=smooth(idx===2?.131:.174,idx===2?.17:.212,r);
     for(let k=0;k<3;k++){
       let petal=mix(lo[k],hi[k],v)*(.33+.91*l)+max(0,l-.72)*385;
       b[j+k]=mix(b[j+k]*1.23,petal,u)+u*max(0,1-abs(r-.44)*16)*[38,28,18][k]
     }
   }
   g.putImageData(buf,0,0);
   let m=layer(112),f=layer(40);m.drawImage(g.canvas,0,0,112,112);f.drawImage(m.canvas,0,0,40,40);
   sunArt.push([f.canvas,m.canvas,g.canvas])
 }
 // Illuminated wing edges made from the alpha boundary and coloured scales.
 for(let k=0;k<4;k++){
  const g=layer(320);g.drawImage(wings[k],0,0);
  let buf=g.getImageData(0,0,320,320),b=buf.data,raw=b.slice();
  for(let i=0;i<320*320;i++){
    let j=i*4,edge=0;
    for(let q of [-3,3,-960,960])if(raw[j+3+4*q]<100)edge=1;
    let l=(raw[j]+raw[j+1]+raw[j+2])/765;
    for(let n=0;n<3;n++)b[j+n]=b[j+n]*1.38+edge*174+47*l+9
  }
  g.putImageData(buf,0,0);wings[k]=g.canvas
 }
}
const moon=(()=>{
 let g=layer(360),buf=g.createImageData(360,360),b=buf.data;
 for(let x=0;x<360;x++)for(let y=0;y<360;y++){
  let d=Math.hypot(x-180,y-180)/177,k=4*(x+y*360);
  if(d>1)continue;
  let n=mist(6+x/64,7+y/57),l=224+107*(n-.41)+25*smooth(.82,1,d);
  b[k]=l+28;b[k+1]=l+13;b[k+2]=l+7;b[k+3]=255
 }
 g.putImageData(buf,0,0);return g.canvas
})();
function cam(t){
 let p=smooth(.07,2.84,t),fall=smooth(.0,2.58,t),cruise=smooth(1.74,7.11,t);
 const z=-24-485*p+630*cruise;
 const x=aisle(z)*p+12*sin(t*2.2)*p;
 const yaw=(Math.atan2(aisle(z+174)-aisle(z),174)+.026*sin(t*2.8))*p;
 const rise=smooth(6.97,8.73,t);
 return {x,z,yaw,h:1438-1320*fall-38*smooth(2.4,3.96,t)+21*sin(t*2.25)*p+rise*79,
 pitch:1.564-1.236*p-.143*smooth(2.67,4.23,t)+.077*cos(2.07*t)*p-.96*rise,
 roll:.21*(1-p)-.29*sin(PI*p)+.067*sin(2.11*t)*p+.3*rise}
}
function projection(cam){
 const {x,z,h,pitch,yaw}=cam,cs=cos(pitch),sn=sin(pitch),u=cos(yaw),v=sin(yaw);
 return (a,b,e)=>{
   const along=(a-x)*v+(b-z)*u,rel=h-e,depth=along*cs+rel*sn;
   const f=1000/max(depth,1);
   return {x:((a-x)*u-(b-z)*v)*f,y:(rel*cs-along*sn)*f,f,depth}
 }
}
function skyLight(c,t,W,C){
 let h=-1000*Math.tan(C.pitch);
 if(h< -1730)return;
 const alpha=1-smooth(7.62,9.24,t);
 c.save();c.globalAlpha=alpha;
 const x=281-425*C.yaw-140*smooth(4.74,7.87,t),y=h-335;
 rect(c,-W,h-695,W*2,1250,linear(c,h-695,h+460,'#29065600','#63246184','#150d2b','#040c13'));
 glow(c,x,y,534,'#c690ff',.32);glow(c,x,y,259,'#ffffec',.5);
 c.drawImage(moon,x-80,y-80,160,160);
 glow(c,x,y,131,'#ffe9c9',.74);
 glow(c,-330,h-47,588,'#fb5188',.27);
 for(let i=0;i<4;i++){
   let d=57+37*i;
   c.beginPath();c.moveTo(-W,h+490);
   for(let u=-W;u<=W+20;u+=18)c.lineTo(u,h-68+i*35-113*mist((u+466*C.yaw)/212,d));
   c.lineTo(W,h+490);c.fillStyle=['#442048','#381938','#21142e','#100c21'][i];c.fill()
 }
 c.restore()
}
function fairy(c,x,y,d,k,t,dir){
 if(d<6)return;
 c.save();c.globalCompositeOperation='lighter';spark(c,x,y,d*.85,colors[k],.51);c.restore();
 butterfly(c,x,y,d,dir,t,k);
 let f=.17+.83*abs(cos(t));
 c.save();c.translate(x,y);c.rotate(dir);c.globalCompositeOperation='lighter';
 for(let q of [-1,1]){
  spark(c,q*d*f*.34,-d*(.18+.07*f)+q*d*sin(t)*.076,d*.21,colors[k],.82);
  star(c,q*d*f*.316,-d*(.18+.07*f)+q*d*sin(t)*.076,d*.042,'#fffdec')
 }
 spark(c,0,0,d*.2,'#ffe8bb',.5);c.restore()
}
function bloom(c,o,t,dive){
 const {x,y,d,p,f}=o,k=p.j;
 if(d<49||(usePortraitCache&&d<78)){
   const img=sunArt[k][d<35?0:1];c.drawImage(img,x-.5*d,y-.5*d,d,d);
   if(p.rim||sin(4.8*t+.012*p.x-.033*p.z)>.93)spark(c,x,y,d*.94,honey[k],.56);
   return
 }
 const yaw=.16*sin(t*1.4+p.phase)+.32*cos(p.phase);
 const tilt=1-dive*(.11+.22*p.s+.068*sin(p.phase+t*1.57));
 const wave=.5+.5*cos(t*4.2-.026*p.z+.014*p.x);
 const q=wave**5, intensity=.12+.81*q+.13*sin(p.phase+t*3.72);
 const a=p.phase+.084*sin(t*1.54+p.phase);
 let e=honey[k];
 // A lower leaf, main petiole and stem bend together with the blossom.
 if(d>45&&dive>.08&&t<7.85){
   const l=dive*min(2000,f*(188+p.h))*(1-smooth(7.31,7.85,t)),dx=-12*f*sin(t*1.43+p.phase);
   c.strokeStyle='#155448';c.lineWidth=max(1.5,2.8*f);c.beginPath();c.moveTo(x,y);
   c.quadraticCurveTo(x+dx,y+.34*l,x+dx*.62,y+l);c.stroke();
   c.strokeStyle='#477742';c.lineWidth=max(.8,f);c.stroke();
   if(t<7.8)for(let j=0;j<2;j++){
    c.save();c.translate(x+dx*.4,y+d*(.84+.46*j));c.scale((j===0?-1:1)*(1-smooth(7.31,7.8,t)),1-smooth(7.31,7.8,t));c.rotate(.23*cos(a+j)+.16);
    c.drawImage(leaf,0,-.57*d,d*.87,.78*d);c.restore()
   }
 }
 if(d>60)circle(c,x+1,y+d*.061,d*.48,'#10041c77',.45*d*tilt);
 if(d>60&&intensity>.52)spark(c,x,y,d*.93,e,.27+intensity*.21);
 const pic=sunArt[k][d<47?0:d<132?1:2];
 c.save();c.translate(x,y);c.rotate(yaw*dive);c.scale(1,tilt);c.rotate(a);
 c.drawImage(pic,-d/2,-d/2,d,d);
 if(d>42){
   spark(c,0,0,d*.48,e,.07+.48*q);
   if(d>(usePortraitCache?125:83)){
     for(let j=0;j<10;j++){
       const theta=TAU*j/10+.22*sin(t+p.phase);
       const b=.5+.5*sin(j*13.7+p.phase+t*3.3);
       const r=d*(.236+.193*b),u=cos(theta)*r,v=sin(theta)*r;
       const diam=d*(.033+.086*b+.087*q);
       spark(c,u,v,diam,e,.38+.6*b);
       if(b>.887)star(c,u,v,d*.034*b,'#fff8d5')
     }
   }
 }
 if(p.id===field.length-1&&t>5.82){
   const v=smooth(5.82,6.55,t)*(1-smooth(7.55,8.29,t));
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=v;
   for(let i=0;i<28;i++){
     let a=TAU*i/28+t*.72,r=d*(.31+.053*sin(i*7+t*4.71)+.039*cos(i*53-t*3));
     const twinkle=.5+.5*cos(i*11.3+t*7);
     spark(c,cos(a)*r,sin(a)*r,d*(.045+.11*twinkle),'#ffd969',.59+.38*twinkle);
     if(i%3===0)star(c,cos(a)*r,sin(a)*r,d*.026*twinkle,'#fffada')
   }
   c.restore()
 }
 if(p.rim||q>.67)spark(c,0,0,d*.92,e,.051+intensity*.17);
 c.restore()
}
function flyThrough(c,t,W=1080){
 makeLight();
 const C=cam(t),proj=projection(C),dive=smooth(.25,2.8,t);
 c.save();c.rotate(C.roll);
 skyLight(c,t,W,C);
 let view=[],lift=smooth(7.3,8.9,t);
 for(let p of field){
   const wind=t*1.9+p.z*.017+p.x*.011;
   let air=smooth(p.s*.35,.61+p.s*.34,lift);
   
   const o=proj(p.x+4*sin(wind)+air*201*sin(p.phase+t*2),p.z+2*cos(wind),p.h+3*sin(wind+p.phase)+air*(43+188*p.s));
   if(o.depth<26)continue;
   let d=o.f*p.d*smooth(26,72,o.depth)*(1-.92*air);
   if(d<2||abs(o.x)>W/2+245+d||o.y>1190+d||o.y< -1190-d*2)continue;
   view.push({...o,d,p})
 }
 let r=rand(734);
 for(let i=0;i<188;i++){
   const phase=TAU*r(),z=1118*r()-481+62*sin(t+phase);
   let x=503*(r()*2-1)+35*sin(phase+t*2),h=91+158*r()+24*sin(phase+t*2.26);
   let o=proj(x,z,h);
   const d=(17+22*r())*o.f*smooth(72,188,o.depth),key=i%4;
   if(usePortraitCache&&i%2===0&&d<60)continue;
   if(o.depth<72||abs(o.x)>W/2+221+d||abs(o.y)>1050+d)continue;
   view.push({...o,d,key,phase})
 }
 view.sort((a,b)=>b.depth-a.depth);
 for(let o of view){
   if(o.p)bloom(c,o,t,dive);
   else fairy(c,o.x,o.y,o.d,o.key,t*6.4+o.phase,.56*cos(o.phase+t*3))
 }
 // A pulse of warm pin lights travels from stem to stem along the aisle.
 c.globalCompositeOperation='lighter';
 for(const o of view){
   if(!o.p||o.d<25||o.d>520||o.y>830)continue;
   let phase=.032*o.p.z+.018*abs(o.p.x)-t*4.32;
   const v=(.5+.5*cos(phase))**12;
   if(v<.13)continue;
   const x=o.x+o.d*.28*cos(o.p.phase),y=o.y-o.d*.24;
   spark(c,x,y,7+o.d*.37,'#ffb94b',v*.8);
   if(o.p.s>.58)star(c,x,y,v*(5+o.d*.057),'#fffce9')
 }
 c.restore()
}
function flight(c,t){
 if(t<8.95){
  function track(s){
    const C=cam(s),o=projection(C)(field.at(-1).x+4*sin(s*1.9+291*.017+field.at(-1).x*.011),291,85);
    const u=smooth(4.94,6.39,s)*(1-smooth(6.88,7.81,s));
    return [mix(243*sin(1.9*s)+67*cos(3.16*s),o.x*cos(C.roll)-o.y*sin(C.roll),u),
      mix(-97+121*cos(2.45*s)+48*sin(3*s),o.x*sin(C.roll)+o.y*cos(C.roll),u)-808*smooth(7.21,8.91,s)]
  }
  for(let i=58;i>0;i--){
    const [x,y]=track(t-i*.011),v=1-i/59;
    spark(c,x+sin(i*9)*i,y+cos(i*19)*i,7+12*v,'#64f7ff',v);
    if(i%4===0)star(c,x+cos(i*7)*i,y,5*v,'#f0fffa')
  }
  let [x,y]=track(t);
  fairy(c,x,y,124+104*smooth(.56,3.6,t),1,t*5.62,.32*sin(t*3.1)-.16)
 }
}
function pollen(c,t,W){
 let r=rand(349);
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<385;i++){
  let seed=r(),a=r()*PI*2,dx=(r()-.5)*max(1300,W),y=970-((r()*1960+t*(21+seed*125))%1960);
  let x=dx+44*cos(a+t),z=r()**5,f=.36+.54*(.5+.5*cos(i+t*3));
  if(abs(x)<312&&abs(y)<411&&t>9.6)f*=.09;
  if(i%13===0)circle(c,x,y,3+z*26,'rgba(255,186,145,'+f*.11+')');
  spark(c,x,y,4+z*26,i%5?'#ffae55':'#ff65b3',f)
 }
 c.restore()
}
function gleam(c,t){
 if(t<7.15)return;

 const r=rand(93),high=1-smooth(2.34,5.58,t);
 for(let j=0;j<62;j++){
  const u=r(),a=r()*TAU+t*(j%2?1:-1)*(.21+.28*u),phase=r()*TAU;
  const rad=444+r()*406+43*cos(phase+t*1.3);
  let x=mix(rad*cos(a),1112*sin(a*1.23)+90*cos(phase+t),high);
  let y=mix(rad*sin(a)*1.19, -290+183*sin(phase+t*1.25)+139*cos(a),high);
  let hide=smooth(9,11,t)*(1-smooth(350,525,abs(x)))*(1-smooth(403,640,abs(y)));
  let d=smooth(7.15,8.6,t)*(26+104*u**3)*(1+.6*high)*(1-.77*smooth(6.62,8,t)+.69*smooth(10,12,t))*(1-hide);
  if(t<2.3&&abs(x)<354&&y>-254)d*=smooth(1.28,2.3,t);
  let key=[3,0,1,3,0,2][j%6];
  c.save();c.globalCompositeOperation='lighter';
  spark(c,x,y,d*1.18,colors[key],.44);c.restore();
  fairy(c,x,y,d,key,t*(6+u*4)+j,.56*cos(t*2+phase))
 }
  if(t>11.25){
   const stay=smooth(11.8,14.4,t)*(1-smooth(15.15,17.9,t));
   const x=784-478*stay+138*sin(3*t)*(1-stay),y=75-179*stay+298*cos(1.85*t)*(1-stay);
   butterfly(c,x,y,(159-37*stay)*smooth(11.25,12.09,t),-.48+.11*sin(3*t),6*t-2.7*stay,0);
   if(t<15.3&&t>13.45)spark(c,x-18,y+30,74*sin(PI*(t-13.45)/1.85),'#ffd260')
 }
}
