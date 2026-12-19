(()=>{
const el=id=>document.getElementById(id);
const preview=el('listen'),battle=el('battle'), result=el('result');
const songs=['After Hours','Blue Orbit'];
let ctx,buffer,current=-1,paused=0,started=0,source,round=1,votes=[0,0],heard=new Set();
const rate=24000,seconds=16;
function compose(which){
  const b=ctx.createBuffer(1,seconds*rate,rate),out=b.getChannelData(0);
  const pitch=n=>440*2**((n-69)/12);
  function tone(at,d,n,amp,shape){
    let f=pitch(n),tau=Math.PI*2;
    for(let i=0;i<d*rate;i++){
      let t=i/rate,j=Math.floor(at*rate)+i;
      if(j>=out.length)break;
      let angle=tau*f*t;
      let wave=shape==='kick'?Math.sin(tau*(49*t+1.4*(1-Math.exp(-t*32)))):shape==='air'?Math.random()*2-1:Math.sin(angle+.35*Math.sin(angle*2)*Math.exp(-6*t))+.14*Math.sin(2*angle);
      let env=Math.min(1,t*200)*Math.min(1,(d-t)*55)*Math.exp(-t*(shape==='air'?42:shape==='kick'?13:2.4/d));
      out[j]+=amp*wave*env;
    }
  }
  for(let bar=0;bar<8;bar++){
    let base=bar*2,n=(which?[45,41,48,43]:[38,34,41,36])[(bar+round-1)%4];
    const chord=[0,bar%4===0?3:4,7,14];
    chord.forEach((v,i)=>tone(base+i*.025,1.96,n+12+v,.065));
    for(let t of (which?[0,.875,1.5]:[0,.75,1.25])){tone(base+t,.29,36,.38,'kick');tone(base+t,.4,n,.19)}
    for(let i=0;i<8;i++){
      let t=base+i*.25+(i%2?.022:0);
      tone(t,.11,50,i%2?.047:.019,'air');
      if(i%4===2)tone(t,.19,50,.14,'air');
      if((i+bar)%3!==1){
        let key=n+24+chord[(i*(which?3:1)+bar+round)%4];
        tone(t,.42,key,.087);
        tone(t+.375,.32,key,.028);
      }
    }
  }
  for(let i=0;i<out.length;i++)out[i]=Math.tanh(out[i])*Math.min(1,(out.length-i)/2500);
  return b;
}
function stop(){
  if(source){source.onended=null;source.stop();source.disconnect();source=null}
  preview.textContent='▶  Play mix';
  el('feature').classList.remove('playing');
  document.querySelectorAll('[data-track]').forEach(b=>b.textContent='▶ Listen');
}
function play(i){
  if(!ctx)ctx=new AudioContext();
  ctx.resume();
  if(source&&i===current){paused=(ctx.currentTime-started)%seconds;stop();return}
  stop();
  if(current!==i){paused=0;buffer=compose(i)}
  current=i;
  heard.add(i);
  source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);
  started=ctx.currentTime-paused;source.start(0,paused);
  source.onended=()=>{source=null;paused=0;stop();el('seek').value=0};
  preview.textContent='Ⅱ  Pause';
  el('feature').classList.add('playing');
  el('song').textContent=songs[i];
  el('thumb').src=i?'blue.png':'night.png';
  document.querySelector('[data-track="'+i+'"]').textContent='Ⅱ Pause';
  if(heard.size===2&&round<=3){document.querySelectorAll('[data-vote]').forEach(b=>b.disabled=false);result.textContent='Pick your favorite for this round.'}
}
setInterval(()=>{
 const time=source?Math.min(seconds,ctx.currentTime-started):paused;
 el('seek').value=time;el('clock').textContent='0:'+String(Math.floor(time)).padStart(2,'0')+' / 0:16';
},150);
el('seek').oninput=e=>{
 const t=Number(e.target.value),running=!!source;stop();
 if(current<0){current=0;ctx=new AudioContext();buffer=compose(0)}
 paused=t;if(running)play(current);
};
preview.onclick=()=>play(current<0?0:current);
el('next').onclick=()=>play(current===0?1:0);
el('enter').onclick=()=>{battle.hidden=!battle.hidden;el('enter').setAttribute('aria-expanded',String(!battle.hidden));if(!battle.hidden)battle.scrollIntoView({block:'nearest'})};
function refresh(){
 stop();current=-1;paused=0;heard.clear();
 el('song').textContent=songs[0];el('thumb').src='night.png';
 el('score').textContent=votes.join('  :  ');
 el('round').textContent=round<=3?'Round '+round+' / 3':'Final score';
 result.textContent=round<=3?'Listen to both mixes to unlock voting.':songs[votes[0]>votes[1]?0:1]+' wins your battle.';
 document.querySelectorAll('[data-vote]').forEach(b=>b.disabled=true);
}
document.querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>play(Number(b.dataset.track)));
document.querySelectorAll('[data-vote]').forEach(b=>b.onclick=()=>{if(round>3||heard.size!==2)return;votes[Number(b.dataset.vote)]++;round++;refresh()});
el('restart').onclick=()=>{round=1;votes=[0,0];refresh()};
})();
