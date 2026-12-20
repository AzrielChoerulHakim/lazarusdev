// A twisted elliptical ribbon with an analytical studio-light reflection.
(()=>{
 const host=document.querySelector('.sculpture'),fold=host.querySelector('.fold');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 if(navigator.connection?.saveData)return;
 // Keep the matching first frame until the visitor engages. Start off the input path.
 fold.classList.add('ambient');
 const intent=['pointerdown','keydown','wheel','touchstart','pointermove'];
 function arm(){
   for(const type of intent)window[reduce.matches?'removeEventListener':'addEventListener'](type,wake,{passive:true});
 }
 function wake(){
   for(const type of intent)removeEventListener(type,wake);
   reduce.removeEventListener('change',arm);
   requestAnimationFrame(()=>setTimeout(start,0));
 }
 arm();
 reduce.addEventListener('change',arm);
 function start(){
 if(reduce.matches){reduce.addEventListener('change',arm);arm();return}
 fold.classList.replace('ambient','passive');
 const canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
 if(!gl)return;
 const program=gl.createProgram();
 function shader(type,src){
   const part=gl.createShader(type);
   gl.shaderSource(part,src);gl.compileShader(part);
   if(!gl.getShaderParameter(part,gl.COMPILE_STATUS))return false;
   gl.attachShader(program,part);gl.deleteShader(part);return true;
 }
 if(!shader(gl.VERTEX_SHADER,`
 attribute vec2 uv;
 uniform float time;
 varying vec3 normal;
 varying float side;
 vec3 surface(float u,float v){
   float a=u+time*.26;
   vec3 radial=vec3(cos(a),sin(a),0.);
   float twist=2.*u+time;
   float r=.65+.095*sin(3.*u-time*.24);
   vec3 p=radial*(r+.23*v*cos(twist));
   p.z=.26*sin(2.*u)+.22*v*sin(twist)+.045*v*v;
   p.yz=mat2(.87,.493,-.493,.87)*p.yz;
   p.xy=mat2(.83,.558,-.558,.83)*p.xy;
   return p;
 }
 void main(){
   vec3 p=surface(uv.x,uv.y);
   normal=normalize(cross(surface(uv.x+.002,uv.y)-p,surface(uv.x,uv.y+.002)-p));
   side=uv.y;
   gl_Position=vec4(p.xy,-p.z*.6,1.-.14*p.z);
 }`)||!shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 normal;
 varying float side;
 void main(){
   vec3 n=normalize(normal);
   vec3 r=reflect(vec3(0.,0.,-1.),n);
   float strip=pow(max(0.,1.-abs(r.y-.28)),14.);
   float rim=smoothstep(.93,1.,abs(side));
   float light=.48+.46*r.x;
   vec3 metal=mix(vec3(.18,.003,.064),vec3(1.,.07,.48),light);
   metal+=vec3(.9,.54,.72)*(strip+.38*rim+.26*pow(1.-abs(n.z),3.));
   gl_FragColor=vec4(metal,1.);
 }`))return;
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
 gl.useProgram(program);
 const data=[];
 for(let j=0;j<12;j++)for(let i=0;i<160;i++)
   for(const [x,y] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]])
     data.push((i+x)*Math.PI/80,(j+y)/6-1);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 const attr=gl.getAttribLocation(program,'uv'),clock=gl.getUniformLocation(program,'time');
 gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 gl.enable(gl.DEPTH_TEST);
 fold.append(canvas);
 let quality=1,id=0,last=0,t=0,slow=0;
 function size(){
   const n=Math.max(1,Math.round(Math.min(innerWidth<800?480:960,fold.clientWidth*devicePixelRatio)*quality));
   if(canvas.width===n&&canvas.height===n)return;
   canvas.width=canvas.height=n;gl.viewport(0,0,n,n);
 }
 function loop(now){
   id=requestAnimationFrame(loop);
   const dt=now-last;
   if(dt<(innerWidth<800?32:24))return;
   if(dt>48&&dt<200&&++slow>20&&quality>.6){quality*=.78;size();slow=0}
   last=now;t+=Math.min(dt,60)*.00024;
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform1f(clock,t);gl.drawArrays(gl.TRIANGLES,0,data.length/2);
 }
 function sync(){
   cancelAnimationFrame(id);
   const enabled=!reduce.matches&&!gl.isContextLost();
   fold.classList.toggle('metal',enabled);
   fold.classList.toggle('passive',!enabled);
   if(enabled&&!document.hidden)id=requestAnimationFrame(loop);
 }
 canvas.addEventListener('webglcontextlost',sync);
 addEventListener('resize',size);
 document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
 size();sync();
 }
})();