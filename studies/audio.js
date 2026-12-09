// Summarize the full recording into 360 ordered gestures. A decimated mono
// stream feeds a chromatic resonator bank; dynamics include every input sample.
export function analyze(buffer){
  const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i));
  const n=buffer.length,rate=buffer.sampleRate,hop=Math.max(1,Math.floor(rate/5000));
  const notes=Array.from({length:48},(_,i)=>440*2**((i+36-69)/12));
  const coeff=notes.map(f=>2*Math.cos(2*Math.PI*f*hop/rate));
  const frames=[],chroma=new Float64Array(12);
  for(let bin=0;bin<360;bin++){
    const start=Math.floor(bin*n/360),end=Math.floor((bin+1)*n/360);
    let energy=0,samples=0;
    const local=new Float64Array(notes.length);
    for(let block=start;block<end;block+=hop*256){
      const a=new Float64Array(notes.length),b=new Float64Array(notes.length);
      let count=0;
      for(let i=block;i<Math.min(end,block+hop*256);i+=hop){
        let mono=0,weight=0;
        for(let j=i;j<Math.min(i+hop,end,block+hop*256);j++){
          for(const channel of channels){mono+=channel[j];energy+=channel[j]**2;samples++;weight++;}
        }
        mono/=weight;count++;
        for(let k=0;k<notes.length;k++){
          const v=mono+coeff[k]*a[k]-b[k];b[k]=a[k];a[k]=v;
        }
      }
      for(let k=0;k<notes.length;k++)local[k]+=Math.max(0,a[k]**2+b[k]**2-coeff[k]*a[k]*b[k])/count;
    }
    let peak=0;
    for(let k=0;k<local.length;k++){chroma[k%12]+=local[k];if(local[k]>local[peak])peak=k;}
    frames.push({energy:Math.sqrt(energy/Math.max(1,samples)),note:peak%12});
  }
  const order=Array.from(chroma.keys()).sort((a,b)=>chroma[b]-chroma[a]);
  const sorted=frames.map(f=>f.energy).sort((a,b)=>a-b);
  const scale=Math.max(.0001,sorted[342]),floor=sorted[36]*.55;
  let envelope=0,lastAccent=-20,previous=0,accent=0;
  const events=frames.map((f,i)=>{
    const level=Math.max(0,Math.min(1,(f.energy-floor)/Math.max(.0001,scale-floor)));
    if(level-previous>.12 && i-lastAccent>=5){accent=1;lastAccent=i;}
    previous=level;accent*=.84;envelope+=(level-envelope)*.25;
    const t=i/60;
    return {t,pressure:Math.min(1,envelope*.74+accent*.26),interval:2**(f.note/12),
      x:135+i*1.9+42*Math.sin(t*3.5),y:295-92*envelope+58*Math.cos(t*2.2)+accent*24};
  });
  return {events,frequencies:order.slice(0,4).map(k=>261.6255653005986*2**(k/12))};
}
