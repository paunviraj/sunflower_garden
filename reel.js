// Reel-only presentation. The browser player uses the clean scene.
const serif='"Liberation Serif","Times New Roman",serif',sans='Arial,"Liberation Sans",sans-serif',mono='"DejaVu Sans Mono", monospace';
function label(c,text,x,y,font,col,align='center'){
 c.textAlign=align;c.fillStyle=col;c.font=font;c.fillText(text,x,y)
}
function card(c,x,y,w,h,r,bg,line){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=bg;c.fill();if(line){c.strokeStyle=line;c.lineWidth=1.5;c.stroke()}
}
const lines=[
 [0,'const field = plantHeart();'],
 [.15,'const flowers = petalMap.cloud;'],
 [1.19,'function frame(c, t, width) {'],
 [2.16,'  firmament(c, t, width);'],
 [2.95,'  if (t < 9) flyThrough(c, t);'],
 [4.13,'  if (t > 7.62) swirl(c, t);'],
 [5.03,'  flight(c, t);'],
 [5.59,'  vows(c, t);'],
 [6.16,'}']
];
function editor(c,t){
 card(c,31,1392,1018,492,32,'#090916fc','#ffcf826b');
 for(let i=0;i<3;i++)circle(c,75+33*i,1437,10,['#ff6658','#ffbd43','#39d581'][i]);
 label(c,'sunflower.js',540,1446,'bold 27px '+mono,'#fff3f8');
 circle(c,910,1438,6.9,'#76f3ad');label(c,'LIVE',965,1447,'bold 23px '+mono,'#8aeabc');
 rect(c,32,1477,1015,1.3,'#ffffff1e');
 const index=lines.findLastIndex(row=>row[0]<=t);
 c.save();c.beginPath();c.rect(33,1481,1014,347);c.clip();
 let scroll=0;
 for(let j=7;j<lines.length;j++)scroll+=smooth(lines[j][0]-.12,lines[j][0]+.18,t);
 for(let i=0;i<=index;i++){
  let [start,body]=lines[i],next=lines[i+1]?.[0]||6.85;
  let text=i===0?body:body.slice(0,Math.ceil(body.length*clamp((t-start)/max(.1,(next-start)*.85))));
  let y=1522+47*(i-scroll),x=126;
  if(i===index){rect(c,34,y-34,1010,47,'#ffba4716');rect(c,33,y-34,4,47,'#ffd078')}
  label(c,String(i+1),94,y,'25px '+mono,i===index?'#eee7fc':'#686581','right');
  for(let part of text.match(/[A-Za-z]+|[0-9.]+|./g)||[]){
   const col=['const','true','function','if'].includes(part)?'#d699ff':/^\d/.test(part)?'#ffb571':/[A-Z]/.test(part)?'#7fe3ec':part.length>1?'#ffbfd7':'#fff5fb';
   label(c,part,x,y,'31px '+mono,col,'left');x+=c.measureText(part).width
  }
  if(index===i&&sin(13*t)>-.72)rect(c,x+3,y-26,4,32,'#ff8da8')
 }
 c.restore();
 rect(c,32,1829,1015,1,'#ffffff25');
 label(c,'JavaScript',71,1864,'21px '+mono,'#aaa6cc','left');
 label(c,'Ln '+(index+1)+'   UTF-8',998,1864,'21px '+mono,'#aaa6cc','right')
}
function line(c,words,y,font,color,inTime,outTime,t,down=26){
  let alpha=smooth(inTime,inTime+.68,t)*(1-smooth(outTime,outTime+.57,t));
  if(alpha<=.005)return;
  c.save();c.globalAlpha=alpha;
  c.shadowColor='rgba(30,2,6,'+alpha*.89+')';c.shadowBlur=13;
  label(c,words,540,y+(1-alpha)*down,font,color);c.restore()
}
function film(c,t){
 const rise=smooth(6.2,7.88,t);
 rect(c,0,0,1080,1920,'#070512');
 c.save();c.translate(0,-357+rise*300);
 paint(c,t);c.restore();
 const b=1563+rise*300;
 rect(c,0,b-186,1080,1920-b+186,linear(c,b-186,b,'#07051200','#070512'));
 if(t<7.42){
  c.save();c.globalAlpha=1-smooth(6.34,7.42,t);
  rect(c,0,887,1080,1033,linear(c,887,1366,'#07051200','#070512a8','#070512f6','#070512'));c.restore();
  line(c,'She loves sunflowers.',1148,'bold 66px '+sans,'#fffbf3',-.72,6.32,t);
  c.save();c.globalAlpha=1-smooth(6.32,6.87,t);
  label(c,'🌻',929,1147,'64px "Noto Color Emoji"','#ffd66a');c.restore();
  line(c,'I love her smile.',1245,'bold italic 99px '+serif,linear(c,1171,1252,'#ffffed','#ffdc81','#ffac35'),.7,6.35,t);
  const q=smooth(1,2.56,t);
  if(q>0&&q<1){
   spark(c,241+645*q,1208+18*sin(7*q),46*sin(q*PI),'#ffb121');
   star(c,241+645*q,1208+18*sin(7*q),12*sin(q*PI),'#fffed4')
  }
  line(c,'Comment “SUN” for the code',1335,'bold 42px '+sans,'#ffe5b2',1.79,6.22,t);
 }
 if(t<8.62){
   c.save();c.globalAlpha=1-rise;c.translate(0,635*rise);editor(c,t);c.restore()
 }
 if(t>8.46){
   c.save();c.globalAlpha=smooth(8.46,9.38,t);
   rect(c,0,1285,1080,635,linear(c,1285,1830,'#06031200','#06031263','#060312ed'));c.restore();
   line(c,'So I coded both.',1563,'bold italic 93px '+serif,linear(c,1460,1579,'#fffef6','#ffe4b1','#ffb24a'),11.35,20,t);
   const icons=smooth(12.16,13.15,t);
   if(icons>0){
    c.save();c.globalAlpha=icons;c.translate(540,1661+29*(1-icons));
    label(c,'💻',-49,0,'74px "Noto Color Emoji"','#ffdfaa');
    c.translate(46,-26);let pulse=1+.11*pow((1+sin(t*6.7))*.5,4);
    c.scale(pulse,pulse);label(c,'❤️',0,26,'73px "Noto Color Emoji"','#ed2e49');c.restore()
   }
   let p=smooth(13.09,14.8,t);
   if(p>0){
    c.save();c.beginPath();c.rect(165,1567,737*p,46);c.clip();
    draw(c,'M201 1596 Q528 1567 881 1589 Q810 1583 741 1594','#ffc86a',3);c.restore();
    if(p<1){spark(c,201+680*p,1596-58*p+51*p*p,48,'#ffb323');star(c,201+680*p,1596-58*p+51*p*p,10,'#ffffca')}
   }
 }
 if(t>19.58)rect(c,0,0,1080,1920,'rgba(7,3,17,'+smooth(19.58,20,t)*.99+')')
}
