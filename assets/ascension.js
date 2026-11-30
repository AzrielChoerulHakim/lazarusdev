/* ASCENSION / Three.js r160, one event-driven renderer. */
(()=>{'use strict';window.createAscension=function(points){
 const T=window.THREE;if(!T)return null;let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:false})}catch{return null}
 const node=renderer.domElement;node.className='ascension-render';node.setAttribute('aria-hidden','true');renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,30);camera.position.set(0,0,6.1);
 const envScene=new T.Scene();envScene.background=new T.Color(0x24203a);
 const makePanel=(color,intensity,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);envScene.add(m)};
 makePanel(0xe8e4ff,5.2,3.2,5.0,-3.4,3.4,3);makePanel(0xb1ffe2,2.8,2.6,4,4,1,1);makePanel(0x9682ff,3.5,4,1.1,-1,-3,-3);makePanel(0xffffff,4.8,.75,5,1.7,2.4,4.2);makePanel(0x100d24,1,3,4,-1.2,-1.5,4);
 const pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(envScene,.035);scene.environment=env.texture;pmrem.dispose();envScene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
 const group=new T.Group();scene.add(group);
 const geometry=(sign,depth,bevel)=>{const sh=new T.Shape();points.forEach((p,i)=>{const x=p[0]*sign,y=-p[1]*sign;i?sh.lineTo(x,y):sh.moveTo(x,y)});sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4,curveSegments:8,steps:1});g.translate(0,0,-depth/2);return g};
 const pieces=[];for(const sign of [1,-1]){const material=new T.MeshPhysicalMaterial({color:sign===1?0xb9a6fc:0x9ce9cf,metalness:.86,roughness:.27,clearcoat:.9,clearcoatRoughness:.17,envMapIntensity:1.65});const mesh=new T.Mesh(geometry(sign,.32,.065),material);group.add(mesh);const lamina=new T.Mesh(geometry(sign,.035,.018),new T.MeshPhysicalMaterial({color:sign===1?0xe3d6ff:0xc1f6e0,metalness:.65,roughness:.28,envMapIntensity:1.1}));group.add(lamina);pieces.push({sign,mesh,lamina});}
 const key=new T.DirectionalLight(0xf4eeff,3.3);key.position.set(-3,4,5);scene.add(key);const rim=new T.DirectionalLight(0xb0ffe2,2.1);rim.position.set(4,-2,-3);scene.add(rim);scene.add(new T.AmbientLight(0xa89bde,.6));
 let host=null,last='',lost=false;node.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;hide()});node.addEventListener('webglcontextrestored',()=>{lost=false;last='';window.dispatchEvent(new Event('resize'))});
 function hide(target){if(!host||target&&host!==target)return;host.classList.remove('webgl-ready');node.remove();host=null;last=''}
 function render(target,p,px,py,mode){if(lost||!target)return false;const w=target.clientWidth,h=target.clientHeight;if(!w||!h)return false;const key=[w,h,p.toFixed(3),px.toFixed(2),py.toFixed(2),mode].join(':');if(host===target&&last===key)return true;
 if(host!==target){hide();host=target;target.append(node)}last=key;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=camera.aspect<1?6.8/camera.aspect:6.1;camera.updateProjectionMatrix();
 const t=Math.max(0,Math.min(1,p)),split=mode==='hero'?Math.sin(t*Math.PI*.85)*.38:Math.sin(t*Math.PI)*.35;group.rotation.set(.39+py*.19,-.51+px*.24+t*.65,.454-t*.30);group.scale.setScalar(mode==='hero'?1.32:1.13);
 for(const a of pieces){a.mesh.position.set(0,a.sign*(.035+split),-split*.18);a.mesh.rotation.y=a.sign*split*.75;a.lamina.visible=split>.045;a.lamina.position.set(a.sign*split*.25,a.sign*(.035+split*1.4),.22+split*.95);a.lamina.rotation.y=a.sign*split*1.1}
 try{renderer.render(scene,camera);target.classList.add('webgl-ready');return true}catch{hide();return false}
 }
 return {render,hide};
};})();