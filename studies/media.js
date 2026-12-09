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
function liquid(c,events,r,light,colors){
  const pigments=colors===palette?[[78,138,155],[153,105,115],[52,92,122]]:colors.slice(0,3).map(channels);
  const phase=r()*6.28;
  for(let glaze=0;glaze<3;glaze++){
  const tint=pigments[glaze];
  const w=480,h=270,n=w*h,water=new Float32Array(n),grain=new Float32Array(n);
  const dye=new Float32Array(n),dry=new Float32Array(n),extent=new Float32Array(n);
  let next=new Float32Array(n),mobile=new Float32Array(n);
  for(let p=0;p<n;p++)grain[p]=r();
  for(let tick=0;tick<events.length+100;tick+=2){
    const sample=events[tick];
    const e=sample && {...sample,x:sample.x+glaze*15*Math.sin(sample.t+phase),
      y:sample.y+(glaze-1)*29+glaze*13*Math.cos(sample.t*2+phase)};
    if(e && e.pressure>.02){
      const rad=(19+38*Math.sqrt(e.pressure))*(1-.24*glaze);
      for(let y=Math.floor(e.y/2-rad);y<=e.y/2+rad;y++)
        for(let x=Math.floor(e.x/2-rad);x<=e.x/2+rad;x++){
          const distance=Math.hypot(x-e.x/2,y-e.y/2);
          const rough=2.5*Math.sin(x*.31+y*.19)+2*Math.cos(x*.14-y*.26);
          const a=Math.min(1,Math.max(0,(rad+rough-distance)/3));
          const p=y*w+x;extent[p]=Math.max(extent[p],a);water[p]+=a*.45;dye[p]+=a*.11;
        }
    }
    next.fill(0);mobile.fill(0);
    for(let p=w+1;p<n-w-1;p++){
      if(water[p]<.00005){dry[p]+=dye[p];continue;}
      let remaining=water[p],pigment=dye[p];
      for(const q of [p-1,p+1,p-w,p+w]){
        const moved=Math.max(0,water[p]-water[q])*(.12+.065*grain[q]);
        const carried=dye[p]*moved/water[p];
        next[q]+=moved;mobile[q]+=carried;remaining-=moved;pigment-=carried;
      }
      const loss=Math.min(remaining,.016+.012*grain[p]);
      const fixed=pigment*Math.min(1,loss/Math.max(.00001,remaining)*1.4);
      next[p]+=remaining-loss;dry[p]+=fixed;mobile[p]+=pigment-fixed;
    }
    water.set(next);dye.set(mobile);
  }
  const layer=document.createElement('canvas');layer.width=w;layer.height=h;
  const g=layer.getContext('2d'),im=g.createImageData(w,h);
  for(let p=0;p<n;p++){
    const front=Math.max(0,extent[p]-Math.min(extent[p-1]||0,extent[p+1]||0,extent[p-w]||0,extent[p+w]||0));
    const a=1-Math.exp(-(dry[p]+dye[p])*(.25+.24*grain[p])-front*(.15+.65*grain[p])*Math.max(0,Math.sin((p%w)*.05+phase)));
    im.data.set([tint[0]+28*a,tint[1]-34*a,tint[2]-30*a,255*a*(grain[p]>.95 && extent[p]<.85?.24:.79)],p*4);
  }
  g.putImageData(im,0,0);c.drawImage(layer,0,0,960,540);
  }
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
  c.fillStyle=ground;c.fillRect(0,0,960,540);
  ({action,flow,liquid,impasto})[name](c,events,r,light,colors);
}
