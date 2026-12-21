// Draw only on selection or resize. The order form never waits for WebGL.
const canvas=document.getElementById('world');
const colors=['ffd594','ec3726','b4a0ff','6331ff','b6ceff','ad87dc','6290ff'];
const tone=i=>colors[i].match(/../g).map(x=>parseInt(x,16)/255);
let paint,frame,visible;
function draw(){
 frame=0;
 if(!visible||!paint)return;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const chosen=Number(canvas.dataset.index);
 const solo=chosen>=0;
 const bodies=solo?[{x:w*.5,y:h*.5,size:w*.77,i:chosen,color:tone(chosen)}]:
 colors.map((_,i)=>{
  const a=i*2*Math.PI/7+.16;
  return {x:w*(.5+.39*Math.sin(a)),y:h*(.49+.32*Math.cos(a)),size:Math.min(w,h)*(.17+.035*Math.cos(a)),i,color:tone(i)};
 });
 paint(bodies,w,h,5,{fieldW:w,fieldH:h,left:0,topPad:0,approach:0,push:0,dock:0,solo:true});
 canvas.classList.add('painted');
}
function queue(){if(!frame)frame=requestAnimationFrame(draw)}
new MutationObserver(queue).observe(canvas,{attributes:true,attributeFilter:['data-index']});
new ResizeObserver(queue).observe(canvas);
canvas.addEventListener('webglcontextlost',()=>{paint=null;canvas.classList.remove('painted')});
let started=false;
new IntersectionObserver(async ([entry])=>{
 visible=entry.isIntersecting;
 if(visible&&!started){
  started=true;
  try{const {planets}=await import('./planets.js?v=atelier2');paint=planets(canvas)}
  catch{return}
 }
 queue();
}).observe(canvas);
