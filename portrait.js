// The input photograph guides the colours of individual sunflowers. Only individual
// sunflower sprites enter the final render. No second face or eye texture.
let petalMap,usePortraitCache=false;
const sq=x=>x*x;
function readPalette(image,user){
 const c=layer(1152,1000);
 if(user){
   const scale=max(454/image.width,486/image.height);
   c.drawImage(image,579-scale*image.width/2,637-scale*image.height/2,image.width*scale,image.height*scale)
 }else c.drawImage(image,0,0);
 const p=c.getImageData(0,0,1152,1000).data;
 return (x,y)=>{
   const i=(floor(y)*1152+floor(x))*4;
   const u=x-floor(x),v=y-floor(y);
   const at=j=>mix(mix(p[i+j],p[i+j+4],u),mix(p[i+j+4608],p[i+j+4612],u),v);
   return [at(0),at(1),at(2)]
 }
}
// Pack tinted heads into sheets. Each flower keeps its own centre, petal
// structure and transparent outline. A smaller contrast range at the eyes
// keeps the pattern of brown seeds from changing the eyelid or lash shape.
function tintLibrary(){
 let sheets=[],cache=new Map();
 const px=40,N=42;
 const profiles=flowers.slice(0,3).map(img=>{
   const g=layer(px);g.imageSmoothingQuality='high';g.drawImage(img,0,0,px,px);
   const data=g.getImageData(0,0,px,px).data,L=new Float32Array(px*px);
   let sum=0,wt=0;
   for(let i=0;i<L.length;i++){
     let j=4*i;
     L[i]=(data[j]*.42+data[j+1]*.5+data[j+2]*.08)/255;
     sum+=L[i]*data[j+3];wt+=data[j+3]
   }
   for(let i=0;i<L.length;i++)L[i]=L[i]/(sum/wt)-1;
   return {data,L}
 });
 return (rgb,mode,type)=>{
   let [a,b,c]=rgb.map(x=>round(min(255,max(0,x))/6)*6);
   const key=((a*256+b)*256+c)*16+mode*4+type;
   if(cache.has(key))return cache.get(key);
   let k=cache.size,n=k%(N*N);
   if(!n)sheets.push(layer(px*N));
   let sheet=sheets[sheets.length-1],buf=sheet.createImageData(px,px),p=buf.data;
   const {data,L}=profiles[type];
   let amount=[1.01,.653,.55][mode];
   for(let i=0;i<L.length;i++){
     let j=i*4,v=1+amount*(L[i]+.025);
     let glow=max(0,v-1)*38;
     let dist=Math.hypot(i%40-19.5,floor(i/40)-19.5);
     if(dist<6.3){
       let an=Math.atan2(floor(i/40)-19.5,i%40-19.5);
       glow+=dist>4.5?26+22*cos(an*10):3;
       v*=mode===0?.80:.89;
     }
     p[j]=a*v+glow*1.15;p[j+1]=b*v+glow*.79;p[j+2]=c*v+glow*.38;p[j+3]=data[j+3]
   }
   let spot={img:sheet.canvas,x:px*(n%N),y:px*floor(n/N)};
   sheet.putImageData(buf,spot.x,spot.y);cache.set(key,spot);
   return spot
 }
}
// The default portrait is a planting plan. All its flowers are independent.
// To prepare a new picture from scratch, the local-image path below generates
// a new arrangement. Set template=true for the original pose's contours.
function setPortrait(image,user=false,template=false){
 if(!user&&!template){
   const tint=tintLibrary();
   const cloud=arrangement.map(([x,y,z,d,seed,phase,k,band,edge,r,g,b])=>({
     x,y,z,d,seed,phase,k,band,edge,art:tint([r,g,b],band,k),
     angle:Math.atan2(y,x),rad:Math.hypot(x,y)
   }));
   petalMap={cloud,user:false};return
 }
 const from=readPalette(image,user),tint=tintLibrary(),mask=layer(1152,1000);
 if(user)circle(mask,579,637,208,'#fff',234);
 else draw(mask,'M372 891 Q355 806 411 766 Q401 738 413 713 Q419 655 440 587 C453 507 453 450 542 418 C597 379 661 423 694 484 Q717 530 747 584 Q770 627 774 699 Q767 740 806 767 L831 878 L601 897 Z','#fff');
 const coverage=mask.getImageData(0,0,1152,1000).data,r=rand(4331),cloud=[];
 function seedZone(step,layerIndex){
  for(let row=0;row*step*.89<514;row++){
   for(let ix=0;ix*step<510;ix++){
    let x=344+step*(ix+.5*(row%2)+.85*r()),y=388+step*(.89*row+.76*r());
    if(!coverage[(floor(y)*1152+floor(x))*4+3])continue;
    let X=x-579,Y=y-641;
    const left=x<538,ex=left?506:581,ey=left?615:607;
    const eye=sq((x-ex)/(left?35:42))+sq((y-ey+.155*(x-ex))/16);
    const mouth=sq((x-570)/53)+sq((y-693+.14*(x-570))/25);
    const brow=sq((x-542)/92)+sq((y-587+.12*(x-542))/17);
    const face=sq((x-566)/137)+sq((y-629)/161);
    const hand=sq((x-684)/77)+sq((y-725)/164);
    const earring=sq((x-689)/24)+sq((y-655)/39);
    const nose=sq((x-536)/42)+sq((y-651)/31);
    let fine=user?face*2.6:min(eye,mouth,brow,nose,earring);
    let medium=user?face:min(face,hand,sq((x-619)/73)+sq((y-742)/77));
    const choose=r();
    if(!layerIndex&&(medium<.83||fine<1.12))continue;
    if(layerIndex===1&&((medium>.90+choose*.34&&fine>1.3)||fine<.29))continue;
    if(layerIndex===2&&fine>.25+.83*choose)continue;
    let seed=r(),phase=r()*TAU,type=floor(3*r());
    let fade=1-smooth(802-.0014*X*X+12*sin(X*.049),877-.0014*X*X+7*sin(X*.069),y);
    if(r()*.89>fade)continue;
    const col=from(x,y);
    const light=col[0]*.27+col[1]*.58+col[2]*.15;
    // Convert warm highlights to apricot and rose, dark curls to berry and
    // violet petals. Each tile has a dark seed disc and a bright ray corona.
    const hue=sin(x*.043+y*.022)+.65*cos(y*.065-x*.014)+.86*(seed-.5);
    const dark=smooth(124,28,light);
    const offset=(seed-.5)*[57,25,9][layerIndex];
    let tone=col.map((v,k)=>v*1.06+offset+[0,-24,-8][k]);
    if(light<149){
      let dye=hue>.62?[163,36,77]:hue>-.15?[110,18,102]:hue>-.93?[69,24,120]:[29,58,151];
      const strength=layerIndex===2?.24:.47+.22*seed;
      tone=tone.map((v,k)=>v+dark*dye[k]*strength*.82)
    }else if(layerIndex!==2){
      tone[1]+=hue*14;tone[2]+=(seed-.5)*74-7
    }
    const art=tint(tone,layerIndex,type);
    const z=75*Math.exp(-face)+42*Math.exp(-nose)+25*Math.exp(-hand);
    const d=step*(1.52+seed*.54+layerIndex*.015)*(layerIndex===2?1+smooth(.12,1.4,fine)*.66:1)*(.62+.38*fade);
    cloud.push({x:X,y:Y,z,d,art,seed,phase,k:type,band:layerIndex,rad:Math.hypot(X,Y),
       angle:Math.atan2(Y,X),edge:!layerIndex&&seed>.906&&light<80&&medium>1.15})
   }
  }
 }
 seedZone(12.6,0);seedZone(5.08,1);seedZone(2.45,2);
 petalMap={cloud,user}
}
// A gentle moving camera, with the sampled face kept on its original plane.
// On the approach, each blossom travels on a depth-projected helix.
function swirl(c,t){
 const time=smooth(6.5,7.95,t),tight=smooth(8.9,11.96,t);
 const scale=2.04+.5*tight+.448*smooth(11.12,14.67,t)-.797*smooth(14.67,18.82,t);
 const roll=.021*cos(t*1.32)-.048*(1-tight);
 const center=11*sin(1.86*t)-47-48*smooth(11.8,14.6,t)+9*smooth(16,18,t);
 c.save();c.translate(-7+11*cos(t*.74),center);c.rotate(roll);
 glow(c,0,-95,783,'#ec7622',.37*time);
 glow(c,0,-142,584,'#ffae5f',.57*sin(PI*tight));
 const list=petalMap.cloud,garland=[];
 // On phones, reuse a transparent layer of the settled flowers. The animated
 // garland, fireflies, field, butterflies and camera continue independently.
 const fixed=usePortraitCache&&t>=12;
 if(fixed){
   if(!petalMap.mosaic){
     const m=layer(1600,1600);m.translate(800,800);m.scale(3,3);
     const accents=[];
     for(const p of list){
       const a=p.art,d=p.d;
       m.drawImage(a.img,a.x,a.y,40,40,p.x-d*.5,p.y-d*.5,d,d);
       if(p.edge&&p.rad>141)accents.push(p)
     }
     petalMap.mosaic=m.canvas;petalMap.accents=accents
   }
   const span=1600*scale/3;
   c.drawImage(petalMap.mosaic,-span/2,-span/2,span,span);
   for(const p of petalMap.accents)garland.push({p,x:p.x*scale,y:p.y*scale,d:p.d*scale})
 }
 for(let i=0;!fixed&&i<list.length;i++){
   const p=list[i];
   if(time<.99&&p.seed>time)continue;
   const form=smooth(8.55+.79*p.seed,10.65+p.seed*1.34,t);
   let x=p.x*scale,y=p.y*scale;
   if(!p.band){
     x+=3.6*sin(.021*p.y+t*1.84);y+=3.25*cos(.031*p.x+t*1.98)
   }
   let d=p.d*scale*(1+(.082-.028*p.band)*sin(t*2.31+p.phase));
   // Blooms open in a wave from the earring to the opposite edge.
   const wave=sin(PI*clamp((t-12.28+.0024*x+.00053*y)/1.55))**4;
   d*=1+wave*(.273-.105*p.band);
   if(!p.band&&p.rad>178){
     const breeze=smooth(11.47,13.84,t)*smooth(178,236,p.rad);
     x+=breeze*17*cos(t*1.89+p.phase);y+=breeze*17*sin(t*1.93+p.phase)
   }
   if(form<1){
     const hero=i%3===0||!p.band;
     if(!hero&&form<.23)continue;
     const a=p.phase+(t-7)*(.63+1.38*p.seed);
     const wrap=smooth(6.76,8.34,t),burst=smooth(8.89,10.77,t);
     const [u,v]=curve(p.angle+a*.31);
     const corr=.94+.087*p.seed+.025*sin(p.angle*7+t);
     const r=146+322*sq(cos(a*1.45))+95*burst;
     const x0=r*cos(a*2+8*time),y0=660-1272*time+975*p.seed;
     const tx=mix(x0,u*437*corr,wrap)+cos(a+1.85*t)*(19+439*burst);
     const ty=mix(y0,v*434*corr,wrap)+sin(a+1.85*t)*(19+487*burst);
     const depth=(1-form)*(p.z+160*sin(a*1.38));
     const f=1450/(1450-depth);
     x=mix(tx,x,form)*f;y=mix(ty,y,form)*f;
     d=mix((21+38*p.seed)*(.77+.34*sin(p.phase)**2),d,form)*f;
     if(!hero)d*=smooth(.23,.69,form);
     if(t<8)d*=smooth(p.seed*.66,.82+.16*p.seed,time)
   }
   if(d<.64||abs(x)>1400||abs(y)>1100)continue;
   let a=p.art;
   const h=smooth(.51,.92,form);
   if(h<1)c.drawImage(sunArt[floor(p.phase*1.11)][1],x-d*.5,y-d*.5,d,d);
   if(h>0){
     if(h<1)c.globalAlpha=h;
     c.drawImage(a.img,a.x,a.y,40,40,x-d*.5,y-d*.5,d,d);
     if(p.band<2&&form>.96&&p.seed>.702){
       const v=(.5+.5*cos(3.9*t+p.phase+.032*x+.014*y))**9;
       if(v>.08){
         spark(c,x+d*.24,y-d*.22,d*.54,'#ff8f30',v*.81);
         if(p.band===0)star(c,x+d*.24,y-d*.22,d*.106*v,'#fff2ba')
       }
     }
     if(h<1)c.globalAlpha=1
   }
   if(p.edge&&p.rad>141&&form>.76)garland.push({p,x,y,d:d*smooth(.76,1,form)})
 }
 for(const {p,x,y,d} of garland){
   const w=d*(1.03+.25*sin(2*t+p.phase));
   if(w<1)continue;
   c.drawImage(sunArt[[4,0,5,6,1,4,2][floor(p.phase*1.11)]][1],x-.5*w,y-.5*w,w,w);
   const glint=(.5+.5*cos(4.33*t+.018*y+p.phase))**5;
   spark(c,x,y,w*.69,'#ffaf45',.17+.47*glint);
   if(glint>.15)star(c,x,y,w*.131*glint,'#fff6b9')
 }
 c.restore()
}
// A rush of flowers travels on interlaced paths before tracing a heart.
// Each sample retains its own path through the transition to her face.
function weave(c,t){
 const u=smooth(6.38,8.04,t),fade=1-smooth(9.46,11.58,t);
 if(u*fade<.002)return;
 const r=rand(352);
 c.save();c.globalCompositeOperation='lighter';
 glow(c,0,-45,728,'#ff7528',.39*u*fade);
 for(let j=0;j<4;j++){
   const side=j%2?1:-1;
   for(let i=0;i<246;i++){
      let h=i/245,a=(u-h*.76)*5.59+j*.71+t*1.02;
      let q=1.16*h;
      const b=smooth(7.34,8.64,t);
      let [xx,yy]=curve(side*PI*h);
      const zoom=1+1.25*smooth(8.79,10.9,t);
      let x=side*(80+450*q)*sin(a),y=570-1330*u+1100*q+150*cos(a);
      const w=1+.026*j+.035*sin(5*a);
      x=mix(x,xx*450*w*zoom,b);y=mix(y,(yy*460*w-15)*zoom,b);
      let s=4+36*r()**4,noise=3+sqrt(h)*20+58*(1-fade);
      spark(c,x+(r()-.5)*noise,y+(r()-.5)*noise,s,j<2?'#ffda57':'#ff7841',u*fade*(.38+r()*.43))
   }
 }
 c.restore()
}
// Helianthus heads start turned away from the centre. Their bracts, stems and
// disks tip toward the lit face in a wave as the final line appears.
function follow(t){return mix(-1,1,smooth(14,16,t))}
function closingGarden(c,t,W){
 if(t<12.28)return;
 const u=smooth(12.28,14.14,t);
 const r=rand(72);
 c.save();c.translate(0,(1-u)*763);c.scale(1+.32*(1-u),1);
 for(let i=0;i<133;i++){
    let side=i%2?1:-1,x=side*(349+789*r()),d=(35+105*r()),y=828-379*r()+108*cos(x*.009);
    let j=floor(3*r());
    let v=.48+.45*sin(3*t+i);
    c.globalAlpha=.48+.33*v;
    sprite(c,x+7*sin(t*2+i),y,d,thumbs[j],i+.11*sin(t*1.8+i));
    spark(c,x,y,d*.65,'#ff8625',v*.72)
 }
 c.globalAlpha=1;
 for(let n=2;n>=0;n--)for(let side of [-1,1]){
    const step=follow(t-.18*n-(side>0?.18:0));
    let yaw=-side*(step*.61+.125+.09*cos(t*2+n));
    const x=side*([424,519,338][n]+47*(1-step)+10*cos(n+1.7*t)),y=[337,181,475][n]-19*step+9*cos(2.3*t+n);
    let d=[249,175,165][n];
    glow(c,x,y,d,'#ff790a',.26);
    draw(c,'M'+x+' '+y+'q'+(25*side)+' 178 '+(side*62)+' 591','#225438',10);
    c.save();c.translate(x,y+126);c.scale(-side,1);c.drawImage(leaf,0,-51,115,115);c.restore();
    helianthus(c,x,y,d,yaw,.26+.24*step+.117*sin(t*2+n),t+n,.99);
    spark(c,x+side*.33*d,y-.12*d,d*.54,'#ffb122',.43+.3*sin(t+n))
 }
 c.restore()
}
function air(c,t,W){
 if(t<6.44)return;
 const r=rand(71);
 let wind=smooth(6.44,7.55,t),quiet=smooth(9.35,11,t);
 c.save();
 for(let i=0;i<215;i++){
   let p=r(),f=r(),a=TAU*r()+t*(.19+.56*p),key=floor(3*r());
   const rad=(302+634*f)*(1-quiet*.48)+258*quiet;
   let x=cos(a)*rad,y=sin(a)*rad*1.19+760*(1-wind);
   let d=wind*(11+72*p**6)*(1-.33*quiet);
   let b=.14+.86*abs(cos(t*2.45+i*58));
   if(quiet>.75&&abs(x)<304&&abs(y)<388)continue;
   if(i%4===0)sprite(c,x,y,d,thumbs[key],a+t*.8,b);
   else {
    c.save();c.translate(x,y);c.rotate(a*4);c.scale(b,1);
    c.drawImage(rayTextures[i%6],-d*.24,-d*.6,d*.48,d*1.2);c.restore()
   }
   if(i%5===0)spark(c,x,y,d,'#ff7c2c',.58)
 }
 c.restore()
}

// Two fireflies leave the sunflowers, draw a small golden heart and meet.
function vows(c,t){
 if(t<15.58||t>19.96)return;
 const r=rand(981);
 for(let side of [-1,1]){
  const a=smooth(15.58,17.59,t),b=smooth(17.57,19.02,t),f=1-smooth(19.44,19.96,t);
  c.save();c.globalCompositeOperation='lighter';
  function seek(p){
    const q=p*PI*.5;
    return [side*(388*cos(q)+219*sin(2*q)),310-909*sin(q)+59*sin(3*q)]
  }
  for(let i=0;i<116;i++){
   let p=a-.0019*i;
   if(p<=0)continue;
   let [x,y]=seek(p);
   spark(c,x+i*.27*cos(i*52+t*3),y+i*.29*sin(i+t*2),3+r()*15,'#ff9226',(.93-i*.006)*f*(1-smooth(17.48,17.94,t)))
  }
  let [mx,my]=seek(a);
  for(let i=0;i<158*b;i++){
    let p=PI*(1-i/158);
    const [x,y]=curve(p);
    mx=x*66*side;my=-720+y*66;
    let z=(r()-.5)*9;
    spark(c,mx+z,my+z*sin(i),5+6*r(),'#ff8d1e',.56*f);
    if(i%12===0)spark(c,mx,my,29,'#ff7642',f*.28)
  }
  const p=f*min(1,a*5);
  spark(c,mx,my,62,'#ff9e27',p);star(c,mx,my,12*p,'#fff1b4');c.restore()
 }
}

function paint(c,t,width=1080){
 makeLight();
 c.save();c.translate(width*.5,960);
 firmament(c,t,width);
 if(t<9)flyThrough(c,t,width);
 const clock=t-1.12*(1-smooth(10.85,14.73,t));
 if(clock>6.5)swirl(c,clock);
 weave(c,clock);air(c,clock,width);closingGarden(c,t,width);
 pollen(c,t,width);flight(c,t);gleam(c,t);vows(c,t);c.restore();scatter(c,width,t)
}
