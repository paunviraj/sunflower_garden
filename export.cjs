// Optional offline renderer. Run "npm install" once first. No build is needed for the HTML.
'use strict';
const fs = require('node:fs');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas');
const document={createElement:()=>createCanvas(1,1)};
process.chdir(__dirname);
const read = name=>fs.readFileSync(name+'.js','utf8');
const args=process.argv.slice(2);
const input=args.indexOf('--photo');
const custom=input>=0;
async function frameRange(begin,end){
 const [image,suns,wingsImage]=await Promise.all([custom?loadImage(args[input+1]):null,loadImage('suns.png'),loadImage('wings.png')]);
 const build = new Function('document','Path2D','image','custom','suns','wingsImage',
    ['blooms','botany','garden','portrait','reel'].map(read).join('\n')+
    '\ninitGarden(suns,wingsImage);setPortrait(image,custom);const ctx=layer(1080,1920);return frame=>{film(ctx,frame/30);return ctx.canvas.data()}');
 const render=build(document,Path2D,image,custom,suns,wingsImage);
 for(let n=begin;n<end;n++){
   const frame=render(n);
   if(!process.stdout.write(frame))await once(process.stdout,'drain');
   if(n%8===0)global.gc?.()
 }
}
async function exportFilm(){
 const out=args.indexOf('--out');
 const movie=out>=0?args[out+1]:'Midnight_Sunflowers.mp4';
 if(fs.existsSync(movie))throw new Error('Output already exists. Pass --out another-name.mp4 to keep both.');
 const fps=30,frames=600;
 const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-n','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920',
   '-framerate',String(fps),'-i','-','-i','strings.m4a','-map','0:v','-map','1:a',
   '-vf','scale=out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p','-threads','7',
   '-preset','fast','-crf','14','-maxrate','38M','-bufsize','54M','-c:v','libx264',
   '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','copy','-t','20',
   '-movflags','+faststart',movie],{stdio:['pipe','inherit','inherit']});
 await once(ff,'spawn');
 const done=once(ff,'close');
 // Each batch releases the native Canvas memory before the next one begins.
 try{
   for(let n=0;n<frames;n+=30){
     const sub=spawn(process.execPath,['--expose-gc',__filename,'--frames',String(n),String(n+30),...args],{stdio:['ignore','pipe','inherit']});
     const closed=once(sub,'close');
     sub.stdout.pipe(ff.stdin,{end:false});
     if((await closed)[0]!==0)throw new Error('Could not render the batch at frame '+n);
     console.log((n+30)+' / '+frames)
   }
 }finally{ff.stdin.end()}
 if((await done)[0]!==0)throw new Error('Check FFmpeg output');
 console.log('Saved '+movie)
}
(args[0]==='--frames'?frameRange(Number(args[1]),Number(args[2])):exportFilm()).catch(error=>{console.error(error);process.exitCode=1});
