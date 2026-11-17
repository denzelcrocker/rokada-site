import * as THREE from './vendor/three.module.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {createDevice} from './model.js';
import {createAnnotations} from './annotations.js';

const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const easeOut=t=>1-(1-t)**3;
function opacity(object,value){
 if(Math.abs((object.userData.opacityValue??-1)-value)<.001)return;
 object.userData.opacityValue=value;object.visible=value>.001;
 object.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material]){m.transparent=value<.999||!!m.map;m.opacity=value;m.depthWrite=value>.98}});
}

class RokadaViewer extends HTMLElement{
 connectedCallback(){
  if(this.started)return;this.started=true;this.destroyed=false;this.visible=true;
  this.progress=0;this.targetProgress=0;this.open=0;this.doorOverride=null;this.dragAngle=0;this.dragTilt=0;this.pointerX=0;this.followX=0;this.spinStart=null;this.lastPose='';
  this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  this.style.cssText='display:block;position:relative;width:100%;height:100%;touch-action:pan-y pinch-zoom;cursor:grab';
  this.observer=new IntersectionObserver(([entry])=>{this.visible=entry.isIntersecting;this.lastPose=''});this.observer.observe(this);
  this.init().catch(error=>{if(!this.destroyed)this.dispatchEvent(new CustomEvent('viewererror',{detail:String(error)}));console.error('ROKADA viewer:',error)});
 }
 async init(){
  this.renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
  const r=this.renderer;r.setClearColor(0,0);r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.98;
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;
  r.domElement.style.cssText='display:block;width:100%;height:100%';r.domElement.setAttribute('aria-hidden','true');this.append(r.domElement);
  this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(29,1,.02,8);
  const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(r);this.environment=pmrem.fromScene(room,.05).texture;room.dispose();pmrem.dispose();this.scene.environment=this.environment;this.scene.environmentIntensity=.50;
  this.scene.add(new THREE.HemisphereLight(0xffffff,0x454e60,.85));
  const key=new THREE.DirectionalLight(0xfffbf6,3.3);key.position.set(-1.3,2.0,2.2);key.castShadow=true;key.shadow.mapSize.set(this.clientWidth<600?1024:2048,this.clientWidth<600?1024:2048);Object.assign(key.shadow.camera,{left:-.9,right:.9,top:.9,bottom:-.9,near:.5,far:5});key.shadow.normalBias=.0006;key.shadow.bias=.00002;key.shadow.radius=3;this.scene.add(key);
  const rim=new THREE.DirectionalLight(0xdce8ff,1.15);rim.position.set(2,1,-2);this.scene.add(rim);
  const fill=new THREE.DirectionalLight(0xffffff,1.05);fill.position.set(2,.4,3);this.scene.add(fill);
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;
  const shadowContext=shadowCanvas.getContext('2d'),gradient=shadowContext.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'rgba(14,21,31,.75)');gradient.addColorStop(.32,'rgba(14,21,31,.46)');gradient.addColorStop(.72,'rgba(14,21,31,.12)');gradient.addColorStop(1,'rgba(14,21,31,0)');
  shadowContext.fillStyle=gradient;shadowContext.fillRect(0,0,128,128);
  this.ground=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.80),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,opacity:.34,depthWrite:false,toneMapped:false}));
  this.ground.rotation.x=-Math.PI/2;this.ground.position.y=-.416;this.scene.add(this.ground);
  const device=await createDevice(THREE,RoundedBoxGeometry);
  if(this.destroyed){this.disposeObject(device.group);return}
  this.device=device;this.scene.add(device.group);
  const cadData=await fetch(new URL('./assets/cad-lines.bin',import.meta.url)).then(response=>{if(!response.ok)throw new Error('CAD asset unavailable');return response.arrayBuffer()});
  const cadGeometry=new THREE.BufferGeometry();cadGeometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(cadData),3));cadGeometry.scale(.001,.001,.001);
  const cad=new THREE.LineSegments(cadGeometry,new THREE.LineBasicMaterial({color:0x263340,transparent:true,opacity:0}));device.drawing.add(cad);device.drawing.position.z=.091;

  if(this.destroyed){this.disposeObject(device.group);return}
  this.annotations=createAnnotations(THREE,{host:this,device,camera:this.camera});
  this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(this);this.resize();
  this.installPointer();this.startTime=performance.now();this.lastTime=0;
  this.dispatchEvent(new CustomEvent('viewerready',{detail:device.metadata}));
  this.tick=this.tick.bind(this);this.raf=requestAnimationFrame(this.tick);
 }
 resize(){
  if(!this.renderer)return;const w=this.clientWidth,h=this.clientHeight;if(w<2||h<2)return;
  this.w=w;this.h=h;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.lastPose='';
 }
 setProgress(value){const next=clamp(value,0,4);if(Math.abs(next-this.targetProgress)>.015){this.doorOverride=null;this.spinStart=null;this.dragAngle=0;this.dragTilt=0}this.targetProgress=next}
 setDoorOpen(value){this.doorOverride=clamp(value);this.spinStart=null;this.dragAngle=0;this.dragTilt=0;this.lastPose=''}
 spin(){this.doorOverride=0;this.dragAngle=0;this.spinStart=performance.now();this.spinBase=this.currentRotation??-.38;this.lastPose=''}
 reset(){this.doorOverride=null;this.dragAngle=this.dragTilt=0;this.spinStart=null;this.lastPose=''}
 installPointer(){
  this.handlers={};
  this.handlers.down=e=>{this.dragStart={x:e.clientX,y:e.clientY,angle:this.dragAngle,tilt:this.dragTilt};this.setPointerCapture(e.pointerId);this.style.cursor='grabbing';this.spinStart=null};
  this.handlers.move=e=>{const box=this.getBoundingClientRect();this.pointerX=(e.clientX-box.left)/box.width*2-1;if(!this.dragStart||this.reduced)return;const dx=e.clientX-this.dragStart.x,dy=e.clientY-this.dragStart.y;if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx)*1.25)return;this.dragAngle=this.dragStart.angle+dx/this.w*Math.PI*2;this.dragTilt=clamp(this.dragStart.tilt+dy/this.h*.5,-.20,.20);this.lastPose=''};
  this.handlers.up=()=>{this.dragStart=null;this.style.cursor='grab'};
  this.handlers.leave=()=>{this.pointerX=0};this.handlers.double=()=>this.reset();
  for(const [event,key] of [['pointerdown','down'],['pointermove','move'],['pointerup','up'],['pointercancel','up'],['pointerleave','leave'],['dblclick','double']])this.addEventListener(event,this.handlers[key]);
 }
 tick(now){
  if(this.destroyed)return;this.raf=requestAnimationFrame(this.tick);
  if(!this.visible||document.hidden)return;
  const dt=Math.min((now-(this.lastTime||now-16))/1000,.15);this.lastTime=now;
  const intro=this.reduced||this.getAttribute('mode')==='home'?1:easeOut(clamp((now-this.startTime)/1700));
  this.progress=this.reduced?this.targetProgress:mix(this.progress,this.targetProgress,1-Math.exp(-dt*8));
  const p=this.progress,hero=this.getAttribute('mode')==='hero';
  const turn=hero||this.reduced?0:smooth(.12,1.02,p);
  const opening=hero?0:this.reduced?(p>=1.1&&p<3.22?1:0):smooth(1.1,1.9,p)*(1-smooth(2.85,3.35,p));
  const wire=hero||this.doorOverride!==null?0:this.reduced?(p>=3.22?1:0):smooth(3.22,3.8,p);
  const targetOpen=this.doorOverride??opening;
  this.open=this.reduced?targetOpen:mix(this.open,targetOpen,1-Math.exp(-dt*6));
  this.followX=mix(this.followX,this.pointerX,1-Math.exp(-dt*4));
  let ry=-.38-turn*Math.PI*2;
  ry=mix(ry,this.reduced?-.44:-Math.PI*2-.44,opening);ry=mix(ry,this.reduced?0:-Math.PI*2,wire);
  if(hero)ry=-.4;
  const pointerOffset=(this.reduced?0:this.followX*.035)*(1-wire);
  if(this.spinStart!==null){const t=clamp((now-this.spinStart)/3800);this.dragAngle=this.spinBase-easeOut(t)*Math.PI*2-ry-pointerOffset;if(t===1)this.spinStart=null}
  ry+=this.dragAngle+pointerOffset;
  this.currentRotation=ry;
  this.device.group.rotation.set(.045*(1-wire)+this.dragTilt,ry+mix(-.5,0,intro),.008*(1-wire));
  this.device.group.position.set(this.open*.19,mix(-.035,0,intro),0);
  const fitWidth=this.w/this.h;
  const distance=Math.max(mix(1.82,2.2,this.open),mix(1.14,2.03,this.open)/fitWidth);
  this.camera.position.set(0,.015,distance);this.camera.lookAt(0,0,0);
  this.device.setDoorOpen(this.open);
  opacity(this.device.solid,(1-wire)*intro);opacity(this.device.drawing,wire);
  this.ground.material.opacity=.34*(1-wire)*intro;this.ground.scale.set(mix(.7,1.12,this.open),mix(.65,.85,this.open),1);this.ground.position.z=this.open*.12;
  const pose=[this.w,this.h,intro,p,this.open,ry,this.dragTilt,this.followX,wire].map(v=>v.toFixed(4)).join(',');
  if(pose!==this.lastPose){
   
   this.renderer.shadowMap.needsUpdate=true;this.renderer.render(this.scene,this.camera);this.lastPose=pose;
   this.annotations.update({opening:this.open,wire,width:this.w,height:this.h,mode:this.getAttribute('mode')});
  }
  const stateOpen=this.open>.35,stateWire=wire>.7;
  if(stateOpen!==this.notifiedOpen||stateWire!==this.notifiedWire){this.notifiedOpen=stateOpen;this.notifiedWire=stateWire;this.dispatchEvent(new CustomEvent('viewerchange',{detail:{doorOpen:stateOpen,drawing:stateWire}}))}
  this.state={progress:p,doorOpen:this.open,rotationY:ry,drawing:wire,mode:this.getAttribute('mode')||'story',ready:true};
 }
 disposeObject(root){
  const geometries=new Set(),materials=new Set(),textures=new Set();root?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v)}});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();
 }
 disconnectedCallback(){
  this.destroyed=true;cancelAnimationFrame(this.raf);this.observer?.disconnect();this.resizeObserver?.disconnect();
  this.annotations?.destroy();
  this.disposeObject(this.scene);this.environment?.dispose();this.renderer?.dispose();this.renderer?.forceContextLoss();
  if(this.handlers)for(const [event,key]of [['pointerdown','down'],['pointermove','move'],['pointerup','up'],['pointercancel','up'],['pointerleave','leave'],['dblclick','double']])this.removeEventListener(event,this.handlers[key]);
 }
}
if(!customElements.get('rokada-device-viewer'))customElements.define('rokada-device-viewer',RokadaViewer);
