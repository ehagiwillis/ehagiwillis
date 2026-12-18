const $=id=>document.getElementById(id);
const files=[['Brand guide.pdf',2.4],['Launch film.mp4',18.2],['App icon.png',0.8]];
let timer,step=0;
const picks=[...document.querySelectorAll('#items input')];
function selection(){
  clearInterval(timer);
  step=0;
  const list=files.filter((_,i)=>picks[i].checked);
  $('send').disabled=!list.length;
  $('send').textContent='Simulate transfer';
  $('bar').value=0;
  $('status').textContent=list.length+' selected · '+list.reduce((t,f)=>t+f[1],0).toFixed(1)+' MB';
}
picks.forEach(el=>el.onchange=selection);
$('peer').onchange=selection;
$('send').onclick=()=>{
  if(step===100){selection();return}
  if(timer && step>0 && $('send').textContent==='Pause'){
    clearInterval(timer);
    $('send').textContent='Resume';
    $('status').textContent='Paused at '+step+'%';
    return;
  }
  $('send').textContent='Pause';
  const tick=()=>{
    step=Math.min(100,step+2);
    $('bar').value=step;
    $('status').textContent=step+'% · Sending to '+$('peer').value;
    if(step===100){
      clearInterval(timer);
      $('status').textContent='Simulation complete · '+$('peer').value;
      $('send').textContent='Reset demo';
    }
  };
  tick();
  if(step<100)timer=setInterval(tick,115);
};
selection();
const c=$('art'),ctx=c.getContext('2d');
function render(){
  const sky=ctx.createLinearGradient(0,0,0,600);
  sky.addColorStop(0,'#30215d');sky.addColorStop(.55,'#fb835f');sky.addColorStop(1,'#ffddb3');
  ctx.fillStyle=sky;ctx.fillRect(0,0,900,600);
  ctx.fillStyle='#ffedac';ctx.beginPath();ctx.arc(630,245,106,0,Math.PI*2);ctx.fill();
  for(let i=0;i<5;i++){
    ctx.fillStyle=['#af5663','#823e65','#512c59','#292248','#12152c'][i];
    ctx.beginPath();ctx.moveTo(0,600);
    for(let x=0;x<=900;x++)ctx.lineTo(x,306+i*56+Math.sin(x/125+2*i)*58+Math.sin(x/52+i)*16);
    ctx.lineTo(900,600);ctx.fill();
  }
  ctx.save();
  ctx.globalAlpha=Number($('opacity').value)/100;
  $('level').textContent=$('opacity').value+'%';
  ctx.font='bold 40px sans-serif';ctx.fillStyle='white';
  const right=$('place').value==='right';
  ctx.textAlign=right?'right':'left';
  ctx.fillText($('mark').value.trim(),right?862:38,550,815);
  ctx.restore();
}
for(const id of ['mark','opacity','place'])$(id).oninput=render;
$('save').onclick=()=>{
  const a=document.createElement('a');
  a.download='alpha-sunset.png';a.href=c.toDataURL('image/png');a.click();
};
render();
