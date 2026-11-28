import { signs } from './signs.js';

function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
let cachedNebula;
function nebula() {
  if (cachedNebula) return cachedNebula;
  const texture = document.createElement('canvas');
  const w = texture.width = 420, h = texture.height = 240;
  const ctx = texture.getContext('2d');
  if (!ctx) return null;
  const image = ctx.createImageData(w,h);
  const random = randomGenerator(42);
  const table = Array.from({length:4096},random);
  const interpolate = (a,b,t) => a + (b-a)*t*t*(3-2*t);
  function noise(x,y) {
    const ix=Math.floor(x),iy=Math.floor(y);
    const cell=(a,b)=>table[((a&63)+(b&63)*64)];
    return interpolate(interpolate(cell(ix,iy),cell(ix+1,iy),x-ix),
      interpolate(cell(ix,iy+1),cell(ix+1,iy+1),x-ix),y-iy);
  }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const nx=x/w,ny=y/h,ridge=ny-(.89-.55*nx+.1*Math.sin(nx*8));
    const cloud=Math.exp(-ridge*ridge*24)*Math.min(1,nx*1.65);
    const detail=noise(nx*6,ny*6)*.5+noise(nx*15,ny*15)*.27+noise(nx*33,ny*33)*.15+noise(nx*77,ny*77)*.08;
    const intensity=Math.pow(detail,2.7)*cloud,i=(y*w+x)*4;
    image.data[i]=8+intensity*(110+nx*50); image.data[i+1]=9+intensity*76;
    image.data[i+2]=19+intensity*(155+50*(1-nx));image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);return cachedNebula=texture;
}
export function drawSky(canvas,motion) {
  const ctx=canvas?.getContext('2d');if(!ctx)return;
  const observatory=canvas.classList.contains('sky'),texture=observatory?null:nebula();
  const random=randomGenerator(19);
  const stars=Array.from({length:560},()=>({x:random(),y:random(),size:Math.pow(random(),4)*1.55+.24,light:random()*.62+.16,phase:random()*Math.PI*2}));
  let w=0,h=0,frame=0,visible=false,limit=560,px=0,py=0;
  if(observatory) {
    canvas.parentElement.addEventListener('pointermove',event=>{const b=canvas.getBoundingClientRect();px=(event.clientX-b.left)/b.width-.5;py=(event.clientY-b.top)/b.height-.5;});
    canvas.parentElement.addEventListener('pointerleave',()=>{px=py=0;});
  }
  function draw(time=0){
    if(texture)ctx.drawImage(texture,0,0,w,h);else ctx.clearRect(0,0,w,h);
    ctx.fillStyle='rgb(232,221,247)';
    for(let i=0;i<limit;i++){
      const s=stars[i],alpha=motion.matches?s.light:s.light*(.86+.14*Math.sin(time*.0008+s.phase));
      ctx.globalAlpha=alpha;ctx.beginPath();
      const drift=motion.matches?0:1+s.size*4;
      ctx.arc(s.x*w+px*drift,s.y*h+py*drift,s.size,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function start(){cancelAnimationFrame(frame);let last=0;
    if(visible&&!motion.matches&&!document.hidden)frame=requestAnimationFrame(function tick(time){if(time-last>=65){draw(time);last=time;}frame=requestAnimationFrame(tick);});
    else if(w&&h)draw();
  }
  new ResizeObserver(()=>{const compact=canvas.clientWidth<700,dpr=Math.min(devicePixelRatio,compact?1.15:1.5);limit=compact?90:175;w=canvas.width=Math.round(canvas.clientWidth*dpr);h=canvas.height=Math.round(canvas.clientHeight*dpr);if(w&&h)draw();}).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start();}).observe(canvas);
  motion.addEventListener('change',start);document.addEventListener('visibilitychange',start);
}

const TAU=Math.PI*2;
export function mountNebulae(wheel,motion) {
  const container=document.createElement('div');container.className='nebulae';container.setAttribute('aria-hidden','true');
  const colours=['#7755b7','#4488cc','#d4af77'];
  for(let i=0;i<3;i++){const cloud=document.createElement('canvas');cloud.className='nebula-cloud';container.append(cloud);
    const ctx=cloud.getContext('2d');if(!ctx)continue;
    cloud.width=380;cloud.height=330;
    const seed=314+i*941,rand=randomGenerator(seed);
    for(let j=0;j<125;j++){const a=rand()*TAU,r=Math.sqrt(rand()),x=190+Math.cos(a)*r*135,y=165+Math.sin(a)*r*113,rad=4+rand()*27,grad=ctx.createRadialGradient(x,y,0,x,y,rad);grad.addColorStop(0,colours[i]+'22');grad.addColorStop(1,colours[i]+'00');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(x,y,rad,0,TAU);ctx.fill();}
  }
  wheel.prepend(container);
  let frame=0,visible=true,phase=0;
  const resize=()=>{const d=Math.min(devicePixelRatio||1,1.25);container.style.setProperty('--nebula-scale',d);};
  new ResizeObserver(resize).observe(wheel);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible&&!motion.matches)loop();else cancelAnimationFrame(frame);});io.observe(wheel);
  const loop=()=>{if(!visible||motion.matches||document.hidden)return;phase=(phase+.002)%TAU;container.style.setProperty('--nebula-phase',phase);frame=requestAnimationFrame(loop);};
  motion.addEventListener('change',()=>{cancelAnimationFrame(frame);if(!motion.matches)loop();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)loop();else cancelAnimationFrame(frame);});loop();
  return ()=>{cancelAnimationFrame(frame);io.disconnect();container.remove();};
}

