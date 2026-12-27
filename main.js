// The player uses a monotonic clock. Slow devices skip ahead instead of
// stretching the animation. Audio takes over the clock after the first tap.
(() => {
 const art=document.getElementById('art'),c=art.getContext('2d',{alpha:false});
 const song=document.getElementById('song'),choose=document.getElementById('choose');
 const status=document.getElementById('status');
 let start=0,pausedAt=0,paused=false,music=false,ready=false,token=0;
 let zoom=1,panX=0,panY=0,drag=null,skipClick=false;
 let W,H,scale,quality=1,previous=0,slow=0;
 function resize(){
   let w=innerWidth||1,h=innerHeight||1;
   H=max(1920,1056*h/w); W=H*w/h;
   const dpr=min(devicePixelRatio||1,1440/h,1920/w)*quality;
   art.width=round(w*dpr);art.height=round(h*dpr);scale=art.height/H;
   if(ready&&paused)show(pausedAt)
 }
 function show(t){
   const y=(H-1920)*.5;
   c.setTransform(art.width/W,0,0,scale,0,0);
   if(y>0)c.drawImage(heavens,0,0,W,H);
   c.save();
   c.translate(W/2+panX,y+960+panY);c.scale(zoom,zoom);c.translate(-W/2,-960);
   paint(c,t,W);c.restore();
   if(y>0){
     rect(c,0,0,W,y+110,linear(c,y-1,y+110,'#08051a','#08051a00'));
     rect(c,0,H-y-110,W,y+110,linear(c,H-y-110,H-y+1,'#08051a00','#08051a'))
   }
   if(t>12)rect(c,0,H-212,W,212,linear(c,H-212,H,'#06031300','#0603139c'));
   const fade=max(smooth(19.58,20,t),1-smooth(0,.22,t));
   if(fade>0)rect(c,0,0,W,H,'rgba(7,3,17,'+fade+')')
 }
 function now(){
   if(paused)return pausedAt;
   if(music&&!song.paused)return song.currentTime%lengthSeconds;
   return ((performance.now()-start)*.001)%lengthSeconds
 }
 function tick(ms){
   if(!paused&&ready){
     if(previous&&ms-previous>51&&quality>.55)slow++;
     if(slow>6){quality*=.8;slow=0;resize()}
     show(now());previous=ms
   }
   requestAnimationFrame(tick)
 }
 async function play(){
   try{await song.play()}catch{
     music=false;status.textContent='Tap to play sound';
     setTimeout(()=>{status.textContent=''},1800)
   }
 }
 function sound(){
   if(!ready)return;
   const time=now();music=!music;
   if(music){song.currentTime=time;if(!paused)play()}
   else{song.pause();start=performance.now()-time*1000}
 }
 function toggle(){
   if(paused){
     start=performance.now()-pausedAt*1000;paused=false;previous=0;
     if(music)play()
   }else{
     pausedAt=now();paused=true;song.pause()
   }
 }
 function restart(){
   zoom=1;panX=panY=0;start=performance.now();song.currentTime=0;paused=false;previous=0;
   if(music)play()
 }
 async function install(file){
   const id=++token,image=new Image(),url=file?URL.createObjectURL(file):null;
   try{
     const suns=new Image(),wingsImage=new Image();
     suns.src=sunURL;wingsImage.src=wingURL;if(file)image.src=url;
     await Promise.all([file?image.decode():null,suns.decode(),wingsImage.decode()]);
     if(id!==token)return;
     initGarden(suns,wingsImage);makeLight();usePortraitCache=true;setPortrait(image,!!file);
     ready=true;status.textContent='';restart()
   }catch(error){
     status.textContent='Could not load the portrait. Try a JPEG or PNG.';
     if(ready)setTimeout(()=>{status.textContent=''},3000);
     console.error(error)
   }finally{if(file)URL.revokeObjectURL(url)}
 }
 // Scrub, then continue from the chosen moment. A vertical drag changes magnification.
 function seek(time){
   pausedAt=max(0,min(lengthSeconds-.1,time));start=performance.now()-pausedAt*1000;
   if(music)song.currentTime=pausedAt;
   if(paused)show(pausedAt)
 }
 function magnify(v,dx=0,dy=0){
   zoom=max(1,min(3.6,v));
   panX=max(-W*(zoom-1)/2,min(W*(zoom-1)/2,dx*(1-zoom)));
   panY=max(-960*(zoom-1),min(960*(zoom-1),dy*(1-zoom)));
   if(paused)show(pausedAt)
 }
 art.addEventListener('pointerdown',e=>{
   if(!ready||!e.isPrimary||e.button!==0)return;
   skipClick=false;
   drag={x:e.clientX,y:e.clientY,time:now(),wasPaused:paused,zoom,axis:null};
   art.setPointerCapture(e.pointerId)
 });
 art.addEventListener('pointermove',e=>{
   if(!drag||!e.isPrimary)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y;
   if(!drag.axis){
     if(Math.hypot(x,y)<9)return;
     drag.axis=abs(x)>abs(y)?'time':'zoom';skipClick=true;
     if(drag.axis==='time'&&!paused)toggle()
   }
   if(drag.axis==='time')seek(drag.time+x/innerWidth*lengthSeconds);
   else magnify(drag.zoom*Math.exp(-y/innerHeight*2.5),W*(drag.x/innerWidth-.5),H*(drag.y/innerHeight-.5))
 });
 function finish(e){
   if(!drag||!e.isPrimary)return;
   if(drag.axis==='time'&&!drag.wasPaused&&paused)toggle();
   drag=null
 }
 art.addEventListener('pointerup',finish);
 art.addEventListener('pointercancel',finish);
 art.addEventListener('wheel',e=>{
   if(!ready||e.ctrlKey)return;
   e.preventDefault();
   magnify(zoom*Math.exp(-e.deltaY*.0014),W*(e.clientX/innerWidth-.5),H*(e.clientY/innerHeight-.5))
 },{passive:false});
 art.addEventListener('click',()=>{if(!skipClick)sound();skipClick=false});
 addEventListener('keydown',e=>{
   if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
   if(e.code==='KeyO'){choose.value='';choose.click();return}
   if(!ready)return;
   if(e.code==='Space'){e.preventDefault();toggle()}
   if(e.code==='KeyR')restart();
   if(e.code==='KeyM')sound();
   if(e.code==='Digit0')magnify(1);
   if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
     e.preventDefault();seek(now()+(e.code==='ArrowLeft'?-1:1)*(e.shiftKey?1/30:1))
   }
   if(e.code==='Escape')install()
 });
 choose.onchange=()=>{if(choose.files[0])install(choose.files[0])};
 addEventListener('dragover',e=>e.preventDefault());
 addEventListener('drop',e=>{
   e.preventDefault();const file=e.dataTransfer.files[0];
   if(file&&file.type.startsWith('image/'))install(file)
 });
 addEventListener('resize',resize);resize();install();requestAnimationFrame(tick)
})();
