// Coordinates are in print units. Intervals determine the spacing of the counterpoint.
export function geometry(canvas, seed, events) {
  let state=seed>>>0;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const ctx=canvas.getContext('2d');
  ctx.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);
  ctx.fillStyle='#e9dfc7'; ctx.fillRect(0,0,960,540);
  const ink='#283138', red='#b64b36', ochre='#d7a544', blue='#627e88';
  const disk=(x,y,r,color)=>{
    ctx.fillStyle=color; ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  };
  const line=(x,y,u,v,width,color)=>{
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
  };
  ctx.save();
  ctx.translate(255+random()*65,195+random()*45);
  const accent=Math.max(...events.map(e=>e.pressure));
  const r=96+random()*25+accent*33;
  disk(0,0,r+9,ochre);disk(0,0,r,ink);disk(-11,-9,r*.618,'#484953');
  ctx.restore();
  ctx.fillStyle=red;ctx.beginPath();ctx.moveTo(348,425);ctx.lineTo(614,102);ctx.lineTo(477,397);ctx.fill();
  line(107,410,799,198,2,ink);line(180,423,623,164,1,ink);
  ctx.save();ctx.translate(565,305);ctx.rotate(-.31);
  let x=0;
  for(const ratio of [1,1.125,1.25,4/3,1.5,5/3,1.875,2]){
    line(x,-45*ratio,x,22,ratio<1.5?1:2,ink);
    x+=13*ratio;
  }
  for(let i=0;i<4;i++)line(-20,-36+i*11,x+18,-36+i*11,1,ink);
  ctx.restore();
  for(let i=0;i<8;i++){
    const gesture=events[i*44];
    const x=358+i*42+gesture.pressure*26,y=330-60*Math.sin(i*.91)-gesture.pressure*48;
    ctx.beginPath();ctx.strokeStyle=i%3?ink:blue;ctx.lineWidth=i%3?1.3:5;
    ctx.arc(x,y,9+random()*20,Math.PI,Math.PI*2);ctx.stroke();
  }
  disk(727,143,18,blue);disk(766,131,5,red);
  // Fibres and ink flecks break up the large flat fields at print scale.
  for(let i=0;i<98000;i++){
    ctx.fillStyle=i%2?'rgba(255,250,230,.12)':'rgba(57,39,33,.09)';
    ctx.fillRect(random()*960,random()*540,.25+random()*1.4,.3+random()*.55);
  }
}
