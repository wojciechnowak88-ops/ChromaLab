// A score is sampled at 60 Hz. Each medium receives the same time, position,
// pressure and interval for each sample, including the rests between gestures.
export function score(sequence) {
  return Array.from({length:360},(_,i)=>{
    const t=i/60, burst=sequence==='burst';
    const pressure=burst ? (t<1.6?0:Math.exp(-(t-1.6)*1.15)) :
      .36*Math.max(0, Math.cos(t*3.3)-.32);
    return {t,pressure,x:145+t*102+54*Math.sin(t*4.5),
      y:285-76*Math.sin(t*1.3)+58*Math.cos(t*3.6),
      interval:[1,1.25,1.5,2][Math.floor(t)%4]};
  });
}
export function randomSource(seed){
  let s=seed>>>0;
  return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
}
const palette=['#182e38','#507a78','#be5c3c','#d4af62'];
function action(c,events,r,light,colors){
  for(let pass=0;pass<13;pass++){
    let x=events[0].x,y=events[0].y,vx=0,vy=0;
    const phase=r()*6.28,drag=.87+r()*.07,spread=10+r()*65;
    c.strokeStyle=c.fillStyle=colors[pass%4]; c.lineCap='round';
    for(const e of events){
      const px=x,py=y;
      vx=drag*vx+.023*(e.x+spread*Math.sin(e.t*3+phase)-x);
      vy=drag*vy+.023*(e.y+spread*Math.cos(e.t*2+phase)-y);
      x+=vx;y+=vy;
      if(e.pressure<.03)continue;
      c.lineWidth=(1+e.pressure*10)/(1+.09*Math.hypot(vx,vy));
      c.beginPath();c.moveTo(px,py);c.lineTo(x,y);c.stroke();
      if(r()<e.pressure*.14){
        c.beginPath();c.arc(x+vx*r()*8,y+vy*r()*8,.5+r()*2.3,0,Math.PI*2);c.fill();
      }
    }
  }
}
function flow(c,events,r,light,colors){
  const phase=r()*Math.PI*2;
  for(let i=0;i<events.length;i+=3){
    const e=events[i];
    for(let k=0;k<e.pressure*58;k++){
      let x=e.x+(r()-.5)*32,y=e.y+(r()-.5)*76;
      c.beginPath();c.moveTo(x,y);
      for(let j=0;j<105;j++){
        // Rotated gradient of a multiscale trigonometric stream function.
        const u=1.6*Math.cos(y/67+phase)+.45*Math.cos((x+y)/27);
        const v=1.8*Math.sin(x/95-phase)-.45*Math.cos((x+y)/27);
        x+=u+1.1;y+=v;c.lineTo(x,y);
      }
      c.lineWidth=.3+r()*.65;c.strokeStyle=colors[i%4];c.globalAlpha=.30;c.stroke();
    }
  }
  c.globalAlpha=1;
}
// Reserve the channel between the two strongest separated phrases. Each wash
// has its own dry edge, water load and local granulation, in print coordinates.
function liquid(c,events,r,light,colors){
  const groups=Array.from({length:8},(_,i)=>{
    const segment=events.slice(Math.floor(i*events.length/8),Math.floor((i+1)*events.length/8));
    return {i,energy:segment.reduce((sum,e)=>sum+e.pressure**2,0)/(segment.length||1)};
  }).sort((a,b)=>b.energy-a.energy);
  const main=groups[0],echo=groups.find(e=>Math.abs(e.i-main.i)>2);
  if(!main.energy)return;
  const pigments=colors===palette?[[167,84,43],[34,94,135],[30,53,76]]:colors.map(channels);
  let wetBed=null;
  function wash(cx,cy,length,width,angle,pigment,load){
    const phase=r()*6.28;
    c.save();c.translate(cx,cy);c.rotate(angle);
    const path=new Path2D();
    for(let side=0;side<2;side++){
      for(let i=0;i<=100;i++){
        const u=side?1-i/100:i/100;
        const spread=width*Math.sin(Math.PI*u)**.68*(.61+.25*Math.sin(7*u+phase)+.14*Math.cos(16*u+phase));
        const y=width*.38*Math.sin(5*u+phase)+(side?1:-1)*spread+
          Math.sin(Math.PI*u)*(1+3*u)*(r()-.5);
        const x=(u-.5)*length;
        if(!side && !i)path.moveTo(x,y);else path.lineTo(x,y);
      }
    }
    path.closePath();c.clip(path);
    const tint=pigment.map(v=>Math.round(v*.73+22));
    const rgba=a=>'rgba('+tint.join(',')+','+a+')';
    const grad=c.createLinearGradient(-length/2,0,length/2,width);
    grad.addColorStop(0,rgba(.03));grad.addColorStop(.30,rgba(load*.48));
    grad.addColorStop(.72,rgba(load));grad.addColorStop(1,rgba(load*.19));
    c.fillStyle=grad;c.fillRect(-length,-width*2,2*length,4*width);
    // Pigment catches only on short sections of the receding front.
    for(let j=0;j<4;j++){
      c.save();const x=(r()-.5)*length*.8;
      c.beginPath();c.rect(x,-2*width,8+r()*length*.12,4*width);c.clip();
      c.strokeStyle=rgba(.32*load);c.lineWidth=.8+r()*2;c.stroke(path);c.restore();
    }
    for(let k=0;k<9;k++){
      const x=(r()-.5)*length,y=(r()-.5)*width,rad=width*(.30+r());
      const bloom=c.createRadialGradient(x,y,0,x,y,rad);
      bloom.addColorStop(0,rgba(load*.18));bloom.addColorStop(1,rgba(0));
      c.fillStyle=bloom;c.fillRect(x-rad,y-rad,rad*2,rad*2);
    }
    for(let k=0;k<length*width*.17;k++){
      const u=r(),x=(u-.5)*length,y=(r()-.5)*width*2.5;
      c.fillStyle=u<.42?'rgba(250,246,232,.45)':rgba(.12);
      c.fillRect(x,y,.35+r(),.28+r()*.55);
    }
    c.restore();
    const footprint=new Path2D();
    footprint.addPath(path,new DOMMatrix().translate(cx,cy).rotate(angle*180/Math.PI));
    if(wetBed){
      c.save();c.clip(wetBed);
      // Pigment from the new brush migrates beyond its own edge only on damp paper.
      c.translate(cx,cy);c.rotate(angle);
      for(let k=0;k<20;k++){
        const u=r(),x=(u-.5)*length,y=width*(r()-.5);
        const radius=(.42+r()*.8)*width;
        const plume=c.createRadialGradient(x,y,0,x,y,radius);
        plume.addColorStop(0,rgba(.21));plume.addColorStop(.68,rgba(.09));plume.addColorStop(1,rgba(0));
        c.fillStyle=plume;c.fillRect(x-radius,y-radius,2*radius,2*radius);
      }
      c.restore();
    }
    wetBed=footprint;
  }
  const theta=(main.i/7-.5)*1.85;
  const x=195+main.i*68,y=140+main.i*26;
  const echoX=195+echo.i*68,echoY=370-main.i*11;
  wash(echoX,echoY,210+echo.energy*175,33,-theta-.27,pigments[1],.54);
  wash(x,y,310+120*main.energy,47,theta,pigments[0],.70);
  const balance=echo.energy/Math.max(.001,main.energy);
  const bridge=(echo.i-main.i)/7;
  wash(x+bridge*62,y+balance*29,180+88*balance,12+18*balance,theta+bridge*.6,pigments[1],.58);
  wash(x+50,y+13,120,7,theta+.14,pigments[2].map(v=>v*.38),.94);
}
function impasto(c,events,r,light,colors){
  const w=960,h=540,z=new Float32Array(w*h),paint=new Uint8Array(w*h);
  for(let pass=0;pass<9;pass++){
    const offset=(r()-.5)*76,tilt=r()*1.2-.6,phase=r()*6.28;
    for(const e of events){
      if(e.pressure<.025)continue;
      const a=(5+29*Math.sqrt(e.pressure))*(.85+.29*Math.sin(e.t*4+phase));
      const cx=Math.round(e.x+17*Math.cos(e.t*2+phase)),cy=Math.round(e.y+offset+18*Math.sin(e.t*2.7+phase));
      for(let j=-Math.ceil(a);j<=a;j++)for(let i=-5;i<=5;i++){
        const p=(cy+j)*w+cx+i+Math.round(j*tilt);
        const ridge=.5+.5*Math.cos(j*(.8+.25*Math.sin(e.t+phase))+pass+1.8*Math.sin(e.t*3+j*.08));
        z[p]=Math.max(z[p]*.68, (.4+.6*ridge)*Math.sqrt(1-Math.min(1,(j/a)**2))*(1+e.pressure)*3);
        paint[p]=pass%4;
      }
    }
  }
  const layer=document.createElement('canvas');layer.width=w;layer.height=h;
  const g=layer.getContext('2d'),im=g.createImageData(w,h);
  const pigments=colors!==palette?colors.map(channels):[[26,56,59],[75,119,114],[176,81,52],[192,155,86]];
  for(let p=w;p<w*h-w;p++){
    if(!z[p])continue;
    const slope=light*((z[p-1]-z[p+1])*.28+(z[p-w]-z[p+w])*.42);
    const rgb=pigments[paint[p]];
    for(let k=0;k<3;k++)im.data[p*4+k]=rgb[k]*(1+slope)+Math.max(0,slope)*40;
    im.data[p*4+3]=255;
  }
  g.putImageData(im,0,0);c.drawImage(layer,0,0);
}
function channels(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
export function medium(canvas,name,seed,events,light=1,colors=palette,ground='#e9dfc7'){
  const c=canvas.getContext('2d'),r=randomSource(seed);
  c.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);
  if(ground){c.fillStyle=ground;c.fillRect(0,0,960,540);}
  ({action,flow,liquid,impasto})[name](c,events,r,light,colors);
}
