/* IMMERSION rebuild / Three.js r160, one event-driven renderer and continuous world. */
(()=>{'use strict';window.createAscension=function(points){
 const T=window.THREE;if(!T)return null;let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:false})}catch{return null}
 const anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const node=renderer.domElement;node.className='ascension-render';node.setAttribute('aria-hidden','true');renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,30);camera.position.set(0,0,6.1);
 const envScene=new T.Scene();envScene.background=new T.Color(0x24203a);
 const makePanel=(color,intensity,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);envScene.add(m)};
 makePanel(0xe8e4ff,4.6,2.1,5.0,-3.4,3.4,3);makePanel(0xb1ffe2,2.8,2.6,4,4,1,1);makePanel(0x9682ff,3.5,4,1.1,-1,-3,-3);makePanel(0xffffff,5.6,.46,5,1.7,2.4,4.2);makePanel(0x100d24,1,3,4,-1.2,-1.5,4);makePanel(0xf0eaff,2.8,4.7,2.8,-.5,.9,5.0);makePanel(0xc8f6e1,1.8,2.5,3.5,2.6,-1,3.6);
 let env;function refreshEnvironment(){const pmrem=new T.PMREMGenerator(renderer);try{const next=pmrem.fromScene(envScene,.035);env?.dispose();env=next;scene.environment=env.texture}finally{pmrem.dispose()}}refreshEnvironment();
 const group=new T.Group();scene.add(group);
 const geometry=(sign,depth,bevel)=>{const sh=new T.Shape();points.forEach((p,i)=>{const x=p[0]*sign,y=-p[1]*sign;i?sh.lineTo(x,y):sh.moveTo(x,y)});sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:6,curveSegments:8,steps:1});g.translate(0,0,-depth/2);return g};
 const pieces=[];for(const sign of [1,-1]){const material=new T.MeshPhysicalMaterial({color:sign===1?0xc8b9fc:0xb3efd8,metalness:.72,roughness:.27,clearcoat:.78,clearcoatRoughness:.19,envMapIntensity:1.30});const mesh=new T.Mesh(geometry(sign,.29,.075),material);group.add(mesh);const lamina=new T.Mesh(geometry(sign,.035,.018),new T.MeshPhysicalMaterial({color:sign===1?0xe3d6ff:0xc1f6e0,metalness:.65,roughness:.28,envMapIntensity:1.1}));group.add(lamina);pieces.push({sign,mesh,lamina});}
 const key=new T.DirectionalLight(0xf4eeff,3.1);key.position.set(-3,4,5);scene.add(key);const rim=new T.DirectionalLight(0xb0ffe2,3.1);rim.position.set(4,-2,-3);scene.add(rim);scene.add(new T.AmbientLight(0xa89bde,.42));

 // The same stage carries real semantic inputs, their components, and the finished digital layout.
 let narrative=null,narrativeFrame=null;
 function initNarrative(){if(narrative)return;narrative=new T.Group();scene.add(narrative);narrative.visible=false;
 const blend=(a,b,t)=>a+(b-a)*t;
 function materialTexture(c){const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=anisotropy;tx.minFilter=T.LinearMipmapLinearFilter;return tx}
 function documentTexture(i){const c=document.createElement('canvas');c.width=1024;c.height=1360;const g=c.getContext('2d');g.scale(2,2);const palettes=[['#f5f2ff','#31284c'],['#c8f6e1','#275b53'],['#c6baf5','#3b2d63']];const [bg,ink]=palettes[i];g.fillStyle=bg;g.fillRect(0,0,512,680);g.fillStyle=ink;g.font='600 32px sans-serif';g.fillText(['PROFIL','FOTO','KARYA'][i],42,74);g.font='20px sans-serif';g.fillStyle=ink+'30';g.fillRect(42,135,428,2);
 if(i===1){const gr=g.createLinearGradient(42,160,470,410);gr.addColorStop(0,'#537c77');gr.addColorStop(1,'#a3c6a7');g.fillStyle=gr;g.fillRect(42,160,428,250);g.fillStyle='#d9f2c1';g.beginPath();g.arc(350,220,49,0,Math.PI*2);g.fill();g.fillStyle='#365954';g.beginPath();g.moveTo(42,410);g.lineTo(220,245);g.lineTo(470,410);g.fill()}else{g.fillStyle=ink;g.font='bold 54px sans-serif';g.fillText(i===0?'Sela Studio':'Ruang pilihan',42,205);g.font='26px sans-serif';g.fillText(i===0?'Interior & ruang':'Studi cahaya',42,267);g.fillText(i===0?'Rancangan ruang':'Material & bentuk',42,308);g.strokeStyle=ink+'55';g.strokeRect(42,343,428,112)}
 g.fillStyle=ink;g.font='24px sans-serif';g.fillText('SELA STUDIO',42,555);g.font='18px sans-serif';g.fillText('Contoh studi ruang',42,595);const tx=materialTexture(c);const atlas=window.lazarusPrintAtlas;if(atlas){const paint=()=>{if(!atlas.naturalWidth)return;g.drawImage(atlas,i*512,0,512,680,0,0,512,680);tx.needsUpdate=true;invalidate();window.dispatchEvent(new Event("lazarus-render-fallback"))};if(atlas.complete)paint();else atlas.addEventListener("load",paint,{once:true})}return tx}

 // All six layout components move along deterministic paths; no replacement screenshot.
 const documents=[0,1,2].map(i=>{const tex=documentTexture(i),g=new T.Group();narrative.add(g);return{g,strips:[0,1,2].map(j=>{const obj=new T.Group(),geo=new T.PlaneGeometry(1.04,.46),uv=geo.attributes.uv;for(let k=0;k<uv.count;k++)uv.setY(k,(uv.getY(k)+2-j)/3);const backing=new T.Mesh(new T.BoxGeometry(1.04,.46,.04),new T.MeshStandardMaterial({color:[0xe2dcf7,0xa4d8c1,0xb3a5ee][i],roughness:.54})),front=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false}));front.position.z=.024;obj.add(backing,front);g.add(obj);return{obj,backing,front,j}})}});
 const tileSpecs=[
 {kind:'nav',w:3.06,h:.25,x:0,y:.91,ex:0,ey:1.25,col:'#252039'},
 {kind:'title',w:1.39,h:.54,x:-.75,y:.37,ex:-.98,ey:.53,col:'#f3effb'},
 {kind:'image',w:1.40,h:1.02,x:.76,y:.12,ex:1.03,ey:.43,col:'#cfecdf'},
 {kind:'copy',w:1.39,h:.32,x:-.75,y:-.12,ex:-.98,ey:-.12,col:'#f3effb'},
 {kind:'action',w:.83,h:.27,x:-1.03,y:-.50,ex:-.9,ey:-.62,col:'#514388'},
 {kind:'work',w:3.06,h:.48,x:0,y:-.93,ex:0,ey:-1.26,col:'#e5dff4'}];
 function tileTexture(spec){const c=document.createElement('canvas');const w=Math.round(spec.w*300),h=Math.round(spec.h*300);c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.scale(2,2);g.fillStyle=spec.col;g.fillRect(0,0,w,h);g.fillStyle='#241e3c';g.textBaseline='middle';
 if(spec.kind==='nav'){g.fillStyle='#c8f6e1';g.font='bold 26px sans-serif';g.fillText('SELA STUDIO',24,h/2);g.fillStyle='#eeeaf9';g.font='20px sans-serif';g.textAlign='right';g.fillText('KARYA     PROFIL     KONTAK',w-24,h/2)}
 if(spec.kind==='title'){g.font='bold 48px sans-serif';g.fillText('Ruang',15,h*.31);g.fillText('pilihan.',15,h*.69)}
 if(spec.kind==='image'){const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#eee6d1');gr.addColorStop(1,'#9a876b');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='#f3e6cd';g.lineWidth=30;g.beginPath();g.moveTo(w*.22,h);g.lineTo(w*.22,h*.46);g.ellipse(w*.5,h*.46,w*.28,h*.31,0,Math.PI,0);g.lineTo(w*.78,h);g.stroke();g.strokeStyle='#7c6955';g.lineWidth=16;g.beginPath();g.moveTo(w*.43,h);g.lineTo(w*.43,h*.61);g.ellipse(w*.59,h*.61,w*.16,h*.2,0,Math.PI,0);g.lineTo(w*.75,h);g.stroke()}
 if(spec.kind==='copy'){g.font='20px sans-serif';g.fillText('Studi arsitektur,',15,h*.24);g.fillText('bahan dan cahaya.',15,h*.61)}
 if(spec.kind==='action'){g.fillStyle='#fff';g.font='bold 23px sans-serif';g.fillText('Lihat karya',16,h/2)}
 if(spec.kind==='work'){g.font='bold 21px sans-serif';g.fillText('KARYA PILIHAN',15,22);['Ruang','Bahan','Cahaya'].forEach((v,i)=>{g.fillStyle='#241e3c';g.font='22px sans-serif';g.fillText(v,15+i*w/3,75);if(i){g.fillStyle='#9b8caf';g.fillRect(i*w/3,42,1,h-48)}});}
 const tx=materialTexture(c);const atlas=window.lazarusPrintAtlas;if(spec.kind==="image"&&atlas){const paint=()=>{if(!atlas.naturalWidth)return;g.drawImage(atlas,548,180,440,325,0,0,w,h);tx.needsUpdate=true;invalidate();window.dispatchEvent(new Event("lazarus-render-fallback"))};if(atlas.complete)paint();else atlas.addEventListener("load",paint,{once:true})}return tx}
 const tiles=tileSpecs.map((spec,i)=>{const obj=new T.Group(),back=new T.Mesh(new T.BoxGeometry(spec.w,spec.h,.045),new T.MeshStandardMaterial({color:0xa89bc9,roughness:.5})),face=new T.Mesh(new T.PlaneGeometry(spec.w,spec.h),new T.MeshBasicMaterial({map:tileTexture(spec),toneMapped:false}));face.position.z=.026;obj.add(back,face);narrative.add(obj);return{spec,obj,back,face,i}});
 const board=new T.Mesh(new T.BoxGeometry(3.19,2.43,.20),new T.MeshStandardMaterial({color:0xcac2de,roughness:.38,metalness:.25}));narrative.add(board);
 narrativeFrame=function(t){const {origin,paper:docAlpha,split,tiles:arrival,join:assemble,board:boardAlpha}=window.lazarusBirthPhase(t);narrative.visible=true;narrative.rotation.set(.11*assemble,-.25*assemble,-.035*assemble);group.visible=false;
 documents.forEach(({g,strips},i)=>{const k=i-1;g.visible=docAlpha>0;g.position.set(k*(.48+.67*origin),.06-Math.abs(k)*.13,.16-Math.abs(k)*.23);g.rotation.set(.08,-.14*k,-.15*k);g.scale.setScalar((1.23-.23*origin)*docAlpha);strips.forEach(({obj,j})=>{const n=j-1;obj.position.set(n*split*.31,-n*(.46+split*.18),split*(.12+n*.14));obj.rotation.set(n*split*.21,split*(k*.25+n*.18),n*split*.15);obj.scale.setScalar(.78+.22*docAlpha)})});
 board.visible=boardAlpha>0;board.scale.set(boardAlpha,boardAlpha,1);board.position.set(0,-.025,-.17);board.rotation.set(0,0,0);
 tiles.forEach(({spec,obj,i})=>{obj.visible=arrival>0;const s=blend(.88,1,assemble)*arrival,arc=Math.sin(assemble*Math.PI),scatter=(1-assemble);obj.position.set(blend(spec.ex,spec.x,assemble)+arc*Math.sin(i*2)*.19,blend(spec.ey,spec.y,assemble)+arc*Math.cos(i*2)*.12,.08+scatter*(.12+.22*Math.sin(i))+arc*.23*(i%2?1:-1));obj.rotation.set(scatter*.13*Math.sin(i),scatter*.22*Math.cos(i*1.7),scatter*.09*Math.sin(i*2));obj.scale.setScalar(s);});
 };
 }
 let host=null,last='',lost=false,drawWidth=0,drawHeight=0,drawRatio=0;function contextChanged(){window.dispatchEvent(new Event('lazarus-render-context'))}node.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;hide();contextChanged()});node.addEventListener('webglcontextrestored',()=>{try{refreshEnvironment();lost=false;invalidate();drawWidth=drawHeight=drawRatio=0}catch{lost=true;hide()}contextChanged()});
 function invalidate(){last=''}
 function hide(target){if(!host||target&&host!==target)return;host.classList.remove('webgl-ready');node.remove();host=null;invalidate()}
 // Fit the visible transformed mesh bounds in camera space; preserve the original pose and material.
 const fitCorner=new T.Vector3();
 function frameDistance(aspect,mode){return mode==='story'?Math.max(5.8,5.5/Math.max(.45,aspect)):Math.max(4.05,Math.min(6.1,3.35/Math.max(.45,aspect)))}
 function cameraClearance(x,y,z,aspect,tangent,margin){return Math.max(z+Math.abs(x)/Math.max(.001,tangent*aspect*margin),z+Math.abs(y)/Math.max(.001,tangent*margin));}
 function requiredClearance(root){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);const tangent=Math.tan(camera.fov*Math.PI/360),margin=.88;let extra=0;root.traverseVisible(obj=>{if(!obj.isMesh||!obj.geometry)return;const g=obj.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;if(!b||b.isEmpty())return;for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){fitCorner.set(x,y,z).applyMatrix4(obj.matrixWorld).applyMatrix4(camera.matrixWorldInverse);extra=Math.max(extra,cameraClearance(fitCorner.x,fitCorner.y,fitCorner.z,camera.aspect,tangent,margin));}});return Number.isFinite(extra)?extra:0;}
 function fitVisibleFrame(root){const extra=requiredClearance(root);if(extra>0){camera.translateZ(extra);camera.updateMatrixWorld(true)}}
 // Sample the entire existing pose path once per aspect; no camera zoom or bounds traversal during story scroll.
 function storyCameraDistance(aspect,measure){let extra=0;for(let i=0;i<=64;i++)extra=Math.max(extra,measure(i/64));return frameDistance(aspect,'story')+extra+.08}
 let storyAspect=-1,storyDistance=0;
 function applyPose(t,px,py,mode){ const split=mode==='hero'?Math.sin(t*Math.PI*.85)*.38:Math.sin(t*Math.PI)*.20;group.rotation.set(.28+py*.19,-.39+px*.24+t*.58,.454-t*.26);group.scale.setScalar(mode==='hero'?1.32:1.13);if(narrative)narrative.visible=mode==='story';group.visible=true;group.position.set(0,0,0);for(const a of pieces){a.mesh.material.opacity=1;a.mesh.material.transparent=false;a.mesh.material.depthWrite=true;a.lamina.material.opacity=1;a.lamina.material.transparent=false;}
 for(const a of pieces){a.mesh.position.set(0,a.sign*(.035+split),-split*.18);a.mesh.rotation.y=a.sign*split*.75;a.lamina.visible=mode==='story'?split>0:split>.045;a.lamina.scale.setScalar(mode==='story'?Math.min(1,split/.045):1);a.lamina.position.set(a.sign*split*.25,a.sign*(.035+split*1.4),.22+split*.95);a.lamina.rotation.y=a.sign*split*1.1}
 if(mode==='closing'){
  const phase=t*Math.PI*2;group.rotation.set(.18+.045*Math.cos(phase),-.36+.31*Math.sin(phase),.21+.035*Math.cos(phase));group.scale.setScalar(.91);group.position.y=.085*Math.sin(phase);
  for(const part of pieces){part.mesh.position.set(0,part.sign*.035,0);part.mesh.rotation.y=0;part.lamina.visible=false;}
 }
 key.color.set(mode==='closing'?0xffe1b7:0xf4eeff);rim.color.set(mode==='closing'?0xd2b4ff:0xb0ffe2);
 if(mode==='story')narrativeFrame(t);

 }
 // High-density story pixels, capped independently of device DPR to bound GPU work.
 function renderRatio(w,h,mode,mobile,dpr){return Math.min(dpr||1,mode==='story'?(mobile?3:2.5):(mobile?1.25:1.6),Math.sqrt((mobile&&mode==='story'?700000:850000)/(w*h)))}
 function render(target,p,px,py,mode){if(lost||!target)return false;const w=target.clientWidth,h=target.clientHeight;if(!w||!h)return false;const ratio=renderRatio(w,h,mode,matchMedia('(max-width:950px), (pointer:coarse)').matches,devicePixelRatio);const closingColor=mode==='closing'?(getComputedStyle(target.closest('.closing')).getPropertyValue('--specimen-light').trim()||'#b3efd8'):'';const key=[w,h,ratio.toFixed(3),p.toFixed(3),px.toFixed(2),py.toFixed(2),mode,closingColor].join(':');if(host===target&&last===key&&node.parentElement===target&&target.classList.contains('webgl-ready'))return true;
 if(host!==target){hide();host=target;}if(node.parentElement!==target)target.append(node);if(drawRatio!==ratio){renderer.setPixelRatio(ratio);drawRatio=ratio;drawWidth=drawHeight=0;}if(drawWidth!==w||drawHeight!==h){renderer.setSize(w,h,false);drawWidth=w;drawHeight=h;}camera.aspect=w/h;camera.position.z=frameDistance(camera.aspect,mode);camera.position.x=0;camera.position.y=0;camera.lookAt(0,0,0);camera.updateProjectionMatrix();
 const t=Math.max(0,Math.min(1,p));if(mode==='story'){initNarrative();if(storyAspect!==camera.aspect){storyAspect=camera.aspect;storyDistance=storyCameraDistance(camera.aspect,q=>{applyPose(q,0,0,'story');return requiredClearance(scene)})}camera.position.z=storyDistance;camera.updateMatrixWorld(true)}applyPose(t,px,py,mode);pieces[1].mesh.material.color.set(closingColor||0xb3efd8);
 if(mode==='hero'||mode==='closing')fitVisibleFrame(group);
 try{renderer.render(scene,camera);const gl=renderer.getContext();if(gl.isContextLost()){lost=true;hide();contextChanged();return false;}gl.flush();last=key;node.dataset.progress=t.toFixed(3);node.dataset.scene=mode;node.dataset.cameraDistance=camera.position.z.toFixed(5);node.dataset.pixelRatio=ratio.toFixed(3);target.classList.add('webgl-ready');return true}catch{lost=true;hide();contextChanged();return false}
 }
 return {render,hide,invalidate,get available(){return !lost}};
};})();