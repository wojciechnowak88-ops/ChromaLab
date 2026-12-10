// Coordinates are in print units. Intervals determine the spacing of the counterpoint.
export function geometry(canvas, seed, events, colors, ground='#e9dfc7') {
  let state=seed>>>0;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const ctx=canvas.getContext('2d');
  ctx.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);
  if(ground){ctx.fillStyle=ground; ctx.fillRect(0,0,960,540);}
  const [ink,red,ochre,blue]=colors||['#283138','#b64b36','#d7a544','#627e88'];
  const disk=(x,y,r,color)=>{
    ctx.fillStyle=color; ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  };
  const line=(x,y,u,v,width,color)=>{
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
  };
  ctx.save();
  
  const accent=Math.max(...events.map(e=>e.pressure));
  const peak=events.reduce((best,e)=>e.pressure>best.pressure?e:best);
  const attacks=events.filter((e,i)=>i>0 && e.pressure-events[i-1].pressure>.075);
  const mass=events.reduce((a,e)=>a+e.pressure**3,0);
  const center=events.reduce((a,e)=>a+e.t*e.pressure**3,0)/(mass||1);
  const centerX=145+random()*65+accent*65+peak.t*20+center*23;
  ctx.translate(centerX,170+random()*45+accent*58);
  const r=35+random()*12+accent*105;
  if(accent<.6){
    disk(200,75,r*.62,blue);disk(400,-45,r*.38,ochre);
  }
  disk(0,0,r+9,ochre);disk(0,0,r,ink);disk(-11,-9,r*.618,'#484953');
  ctx.restore();
  ctx.fillStyle=red;ctx.beginPath();ctx.moveTo(348,425);ctx.lineTo(515+accent*145,265-accent*205);ctx.lineTo(396+accent*120,397);ctx.fill();
  line(107,410,799,198,2,ink);line(180,423,623,164,1,ink);
  ctx.save();ctx.translate(530+peak.t*22,305);ctx.rotate(-.14-accent*.48);
  let x=0;
  for(const ratio of [1,1.125,1.25,4/3,1.5,5/3,1.875,2]){
    line(x,-45*ratio,x,22,ratio<1.5?1:2,ink);
    x+=13*ratio;
  }
  for(let i=0;i<4;i++)line(-20,-36+i*11,x+18,-36+i*11,1,ink);
  ctx.restore();
  const echoes=Math.min(10,Math.max(3,attacks.length));
  for(let i=0;i<echoes;i++){
    const gesture=attacks.length?attacks[Math.floor(i*attacks.length/echoes)]:events[Math.floor(i*events.length/echoes)];
    const x=344+gesture.t*52+i*6,y=330-60*Math.sin(i*.91)-gesture.pressure*48;
    ctx.beginPath();ctx.strokeStyle=i%3?ink:blue;ctx.lineWidth=i%3?1.3:5;
    ctx.arc(x,y,9+random()*20,Math.PI,Math.PI*2);ctx.stroke();
  }
  disk(727,143,18,blue);disk(766,131,5,red);
  // Fibres and ink flecks break up the large flat fields at print scale.
  for(let i=0;i<(ground?98000:0);i++){
    ctx.fillStyle=i%2?'rgba(255,250,230,.12)':'rgba(57,39,33,.09)';
    ctx.fillRect(random()*960,random()*540,.25+random()*1.4,.3+random()*.55);
  }
}
