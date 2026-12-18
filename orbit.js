// A Three.js mesh projected onto a transparent canvas, with no WebGL requirement.
import {Vector3, Euler, Matrix4, Color} from './three.core.min.js';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const pause = document.querySelector('#pause');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 759px)');
const low = navigator.hardwareConcurrency <= 2 || navigator.connection?.saveData;
const css = getComputedStyle(canvas);
const token = key => css.getPropertyValue('--'+key).trim();
const blue = new Color(token('blue')), cyan = new Color(token('cyan')), ice = new Color(token('sky'));
const dot = token('ice');
const palette = Array.from({length:100},(_,i)=>blue.clone().lerp(cyan,i/100).lerp(ice,(i/100)**3).getStyle());
let t=0, last=0, x=0,y=0,tx=0,ty=0,frame=0,visible=true,paused=false;
const coarse = matchMedia('(pointer: coarse)');
let steps, strands, starCount, interval, nextDraw=0;
let touchUntil=0;
const point = new Vector3();
const matrix = new Matrix4(), rotation = new Euler();
const stars = Array.from({length:175},(_,i)=>[Math.sin(i*344)*280, Math.cos(i*127)*266, .3+(i%7)*.11]);
function resize(){
  const small = compact.matches || coarse.matches || low;
  interval = low ? 1000/20 : small ? 1000/30 : 0;
  starCount = low ? 40 : small ? 75 : stars.length;
  steps = small ? 96 : 180;
  strands = small ? 9 : 18;
  canvas.width = canvas.height = Math.round(canvas.clientWidth*Math.min(devicePixelRatio,small?1.25:1.75));
  refresh();
}
function orbit(angle, phase, front){
  ctx.save();
  ctx.rotate(angle);
  ctx.strokeStyle=token('blue');
  ctx.globalAlpha=.48;
  ctx.lineWidth=.85;
  ctx.beginPath();
  ctx.ellipse(0,0,285,96,0,front?0:Math.PI,front?Math.PI:Math.PI*2);
  ctx.stroke();
  for(let i=0;i<3;i++){
    const a=t*.28+phase+i*2.094;
    if((Math.sin(a)>0)!==front)continue;
    ctx.globalAlpha=1;
    ctx.shadowBlur=14;
    ctx.shadowColor=token('cyan');
    ctx.fillStyle=token(i===1?'white':'sky');
    ctx.beginPath();
    ctx.arc(285*Math.cos(a),96*Math.sin(a),i===1?3:2,0,Math.PI*2);
    ctx.fill();
  }
  ctx.restore();
}
function draw(){
  const s=canvas.width/600;
  ctx.setTransform(s,0,0,s,300*s,300*s);
  ctx.clearRect(-300,-300,600,600);
  ctx.fillStyle=token('sky');
  for(let k=0;k<starCount;k++){
    const [a,b,r]=stars[k];
    ctx.globalAlpha=.32+.24*Math.sin(t+a);
    ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
  orbit(-.53,1,false);orbit(.62,3,false);
  // Project a travelling wave around the portrait. The photo stays still.
  rotation.set(.16+y*.4,-.12+x*.4,t*.065);
  matrix.makeRotationFromEuler(rotation);
  for(let j=0;j<strands;j++){
    const phase=j/strands*Math.PI*2;
    ctx.beginPath();
    for(let i=0;i<=steps;i++){
      const angle=i/steps*Math.PI*2;
      const wave=angle*5+phase+t*.55;
      const radius=225+14*Math.sin(wave)+9*Math.cos(3*angle-t*.32);
      point.set(radius*Math.cos(angle),radius*Math.sin(angle),28*Math.cos(wave)).applyMatrix4(matrix);
      const scale=900/(900-point.z);
      const px=point.x*scale, py=point.y*scale;
      ctx.lineTo(px,py);
      if((i+3*j)%17===0){
        ctx.fillStyle=dot;
        ctx.globalAlpha=.82;
        ctx.fillRect(px,py,1.4,1.4);
      }
    }
    ctx.strokeStyle=palette[Math.floor(49+48*Math.cos(phase+t*.35))];
    ctx.globalAlpha=.68;
    ctx.lineWidth=1.15;
    ctx.stroke();
  }
  ctx.globalAlpha=1;
  orbit(-.53,1,true);orbit(.62,3,true);
}
function animate(now){
  frame=requestAnimationFrame(animate);
  if(now+0.5<nextDraw)return;
  // Keep cadence across displays with different refresh rates. Skip missed frames.
  nextDraw=interval ? Math.max(nextDraw+interval,now+interval*.5) : now;
  const dt=last ? Math.min(80,now-last) : 0;
  last=now;
  t+=dt/1000;
  if(touchUntil && now>=touchUntil)resetPointer();
  const ease=1-Math.exp(-dt/190);
  x+=(tx-x)*ease;
  y+=(ty-y)*ease;
  draw();
}
function refresh(){
  cancelAnimationFrame(frame);
  last=nextDraw=0;
  pause.hidden=reduced.matches;
  if(!visible || document.hidden)return;
  if(reduced.matches || paused)draw();
  else frame=requestAnimationFrame(animate);
}
function aim(e){
  if(paused || reduced.matches || !e.isPrimary)return;
  const r=canvas.getBoundingClientRect();
  tx=(e.clientX-r.left)/r.width-.5;
  ty=(e.clientY-r.top)/r.height-.5;
  touchUntil=0;
}
function resetPointer(){tx=ty=touchUntil=0;}
// Briefly hold the tilt on taps. Native scrolling and pinch zoom stay enabled.
canvas.onpointerdown=canvas.onpointermove=aim;
canvas.onpointerup=e=>{
  if(e.pointerType==='touch')touchUntil=performance.now()+450;
};
canvas.onpointerleave=e=>{if(e.pointerType!=='touch')resetPointer()};
canvas.onpointercancel=resetPointer;
pause.onclick=()=>{
  paused=!paused;
  pause.textContent=paused?'▷':'Ⅱ';
  pause.setAttribute('aria-label',paused?'Play animation':'Pause animation');
  refresh();
};
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
new ResizeObserver(resize).observe(canvas);
coarse.addEventListener('change',resize);
compact.addEventListener('change',resize);
reduced.addEventListener('change',refresh);
document.addEventListener('visibilitychange',refresh);
resize();
