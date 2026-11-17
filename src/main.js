import * as THREE from 'three';
import {loadExhibitModel,fitExhibitModel,enableExhibitShadows} from './models.js';
import {Experiment,CONFIG} from './machine.js';
import './style.css';
import {addStudioLighting,addContactShadow} from './lighting.js';
import {addGallery,STAGE_HEIGHT} from './gallery.js';
import {addShutters,tunePodFinish} from './apparatus.js';
import {createSeatedPresence} from './presence.js';
import {createCameraRig} from './camera.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=s=>document.querySelector(s),m=new Experiment();
$('#app').innerHTML=`<div id="scene"></div><header><b id="exhibit-title">TOMORROW EXPO.</b><button class="quiet hidden" id="back" type="button">← 返回展览</button><button class="quiet" id="mute" aria-pressed="false">SOUND / ON</button></header><main class="intro"><div class="edition mono">EXHIBIT 001 — NEARLY HUMAN</div><h1>DISTANCE.</h1><div class="tagline">A machine that brings people closer.</div><div class="intro-bottom"><button class="primary" id="enter" disabled>ENTER EXPERIMENT</button></div></main><section class="experiment hidden"><div class="subtitle">拖动观察 · 滚轮缩放 · 双击复位</div><div class="status"><div class="analog" aria-hidden="true">${Array.from({length: 9}, (_, i) => `<span style="--angle:${i * 15 - 60}deg"></span>`).join('')}<i></i></div><small id="state" role="status"></small><strong id="percent">00<span>%</span></strong><small id="claim">CONNECTION PROGRESS</small></div><div class="bottom"><div class="meter"><small>PROXIMITY</small><div class="track"><i></i></div><small>YOU ────────── THE OTHER</small></div><button class="hold" id="hold"><b>PRESS & HOLD TO CONNECT</b><small>长按 · 空格</small></button></div></section><section class="record hidden"><article class="paper"><small>NEARLY HUMAN ® / EXPERIMENT RECORD</small><h2>DISTANCE.</h2><small>DISTANCE EXPERIMENT / NO.001</small><dl><div><dt>SYSTEM CLAIM: SAFETY</dt><dd>100%</dd></div><div><dt>SYSTEM CLAIM: CONTACT</dt><dd>0%</dd></div><div><dt>OBSERVATION</dt><dd>SIGNAL DETECTED</dd></div></dl><small>RESULT</small><p class="result">NOT GUARANTEED.</p><div id="metrics" class="mono"></div><div class="actions"><button id="save" class="primary">保存记录 ↓</button><button id="restart">重新实验 ↗</button></div></article></section><div class="asset" role="status" aria-live="polite">正在加载舱体模型…</div>`;
let audio,gain,osc,muted=false;
function sound(){try{if(!audio){audio=new AudioContext();gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination);osc=audio.createOscillator();osc.type='sine';osc.frequency.value=65;osc.connect(gain);osc.start()}audio.resume()}catch{}}
function ping(f=660){if(!audio||muted)return;const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(.045,audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.7);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.7)}
$('#mute').onclick=()=>{muted=!muted;$('#mute').setAttribute('aria-pressed',String(muted));$('#mute').textContent=`SOUND / ${muted?'OFF':'ON'}`;if(gain)gain.gain.value=0};
let renderer,scene,camera,rig,left,right,architecture,shutters,consoleModel,loadConsoleOnce,visual=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setClearColor('#e8e4da');renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;renderer.outputColorSpace=THREE.SRGBColorSpace;$('#scene').append(renderer.domElement);scene=new THREE.Scene();scene.fog=new THREE.Fog('#e8e4da',32,65);camera=new THREE.PerspectiveCamera(35,1,.1,100);rig=createCameraRig(camera,renderer.domElement,reduced);const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.04).texture;scene.environmentIntensity=.47;room.dispose();pmrem.dispose();
 addStudioLighting(scene);
 const cream=new THREE.MeshStandardMaterial({color:'#e8e4da',roughness:.27,metalness:.15,side:THREE.DoubleSide}),orange=new THREE.MeshStandardMaterial({color:'#dc7632',roughness:.7,side:THREE.DoubleSide}),metal=new THREE.MeshStandardMaterial({color:'#a6a7a1',metalness:.8,roughness:.3});
 function mesh(geo,mat,parent,pos=[0,0,0]){const o=new THREE.Mesh(geo,mat);o.position.set(...pos);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 architecture=addGallery(scene);
 const barrierMount=new THREE.Group();
 barrierMount.position.y=STAGE_HEIGHT;
 scene.add(barrierMount);
 shutters=addShutters(barrierMount);
 function pod(facing){const root=new THREE.Group(),body=new THREE.Group();scene.add(root);root.add(body);body.rotation.y=facing;mesh(new THREE.CylinderGeometry(.65,.85,.15,64),metal,body,[0,.23,0]);mesh(new THREE.CylinderGeometry(.15,.22,.65,32),metal,body,[0,.58,0]);const shell=mesh(new THREE.SphereGeometry(1.3,64,40,0,Math.PI),cream,body,[0,1.95,0]);shell.rotation.y=Math.PI;const inner=mesh(new THREE.SphereGeometry(1.23,64,40,0,Math.PI),orange,body,[0,1.95,.015]);inner.rotation.y=Math.PI;const rim=mesh(new THREE.TorusGeometry(1.265,.045,16,80),cream,body,[0,1.95,0]);mesh(new THREE.SphereGeometry(.78,40,20),orange,body,[0,1.25,-.12]).scale.set(1,.24,.8);return {root,body}}
 const a=pod(1.05),b=pod(-1.05);left=a.root;right=b.root;
 // Keep procedural fallback hidden until both real-model requests have failed.
 left.visible = right.visible = false;
 $('#scene').dataset.pods = 'loading';
 left.position.y=STAGE_HEIGHT;
 right.position.y=STAGE_HEIGHT;
 addContactShadow(scene, 11.3, 5.25, .004, .25);
 for (const root of [left, right]) addContactShadow(root, 2.18, 1.98, .006, .34);
left.position.x=-CONFIG.podStart;right.position.x=CONFIG.podStart;
 if(import.meta.env.DEV)window.__distanceView=()=>({position:camera.position.toArray(),target:rig.controls.target.toArray(),distance:camera.position.distanceTo(rig.controls.target),azimuth:rig.controls.getAzimuthalAngle(),polar:rig.controls.getPolarAngle(),state:m.state,progress:m.progress,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles});
 async function mountPods() {
   let model, version;
   try {
     model = await loadExhibitModel(CONFIG.model);
     version = 'V1';
   } catch (error) {
     console.warn('Original spherical pod unavailable; using V2', error);
     model = await loadExhibitModel(CONFIG.fallbackModel);
     version = 'V2';
   }
   enableExhibitShadows(model);
   if (version === 'V1') {
     model.traverse(object => {
       if (!object.isMesh) return;
       object.geometry.computeBoundingBox();
       tunePodFinish(object, object.geometry.boundingBox);
     });
   }
   for (const [pod, direction] of [[a, 1], [b, -1]]) {
     const fitted = fitExhibitModel(model.clone(true), {
       height: CONFIG.modelHeight, width: 2.25, depth: 2.28,
       yaw: direction * (version === 'V1' ? CONFIG.modelYaw : CONFIG.fallbackYaw),
     });
     fitted.position.y = CONFIG.modelLift;
     pod.root.add(fitted);
     pod.root.remove(pod.body);
     if (direction === -1) pod.root.add(createSeatedPresence(-CONFIG.modelYaw));
   }
   left.visible = right.visible = true;
   $('#scene').dataset.pods = version;
   $('#enter').disabled = false;
   $('.asset').textContent = '核心舱体已接入';
   $('.asset').classList.add('hidden');
 }
 mountPods().catch(error => {
   left.visible = right.visible = true;
   $('#scene').dataset.pods = 'placeholder';
   $('#enter').disabled = false;
   $('.asset').textContent = '占位展示：舱体模型加载失败';
   $('.asset').classList.remove('hidden');
   console.warn('Pod models unavailable; keeping procedural pods', error);
 });
 async function mountConsole() {
   const source = await loadExhibitModel('distance-console.glb');
   enableExhibitShadows(source);
   const fitted = fitExhibitModel(source, { height: 1.07, width: 1.10, depth: .93, yaw: Math.PI / 4 });
   fitted.position.set(-8.4, 0, -3.1);
   fitted.visible = m.state !== 'INTRO';
   const consoleMount = new THREE.Group();
   consoleMount.position.copy(fitted.position);
   fitted.position.set(0, 0, 0);
   consoleMount.visible = fitted.visible;
   fitted.visible = true;
   consoleMount.add(fitted);
   addContactShadow(consoleMount, 1.15, 1.02, .004, .28);
   scene.add(consoleMount);
   consoleModel = consoleMount;
   $('#scene').dataset.console = 'local-glb';
 }
 let consolePending;
 loadConsoleOnce = () => {
   consolePending ??= mountConsole().catch(error => {
     consolePending = undefined;
     console.warn('Console model unavailable', error);
   });
 };
 function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();rig.resize();if(consoleModel)consoleModel.position.x=-8.4}window.addEventListener('resize',resize);resize();
}catch(e){$('#scene').innerHTML='<p id="error">3D 渲染未能启动。请启用浏览器硬件加速后刷新页面。</p>';$('#enter').disabled=true;console.error(e)}
const hold = $('#hold');
let pointerOwner = null;
let spaceHeld = false;

function clearInput() {
  const pointer = pointerOwner;
  pointerOwner = null;
  spaceHeld = false;
  if (pointer !== null && hold.hasPointerCapture(pointer)) hold.releasePointerCapture(pointer);
}

function stopAudio() {
  const context = audio;
  if (gain && context) {
    gain.gain.cancelScheduledValues(context.currentTime);
    gain.gain.setValueAtTime(0, context.currentTime);
  }
  audio = gain = osc = undefined;
  context?.close().catch(() => {});
}

function resetSession() {
  // Reset the machine before releasing capture so an old event cannot finish it.
  m.reset();
  clearInput();
  stopAudio();
  visual = 0;
  previous = m.state;
  $('#metrics').textContent = '';
  $('.record').classList.add('hidden');
}

function enterExperiment() {
  if (m.state !== 'INTRO' || $('#enter').disabled) return;
  m.enter();
  sound();
  $('.intro').classList.add('leaving');
  $('.intro').inert = true;
  $('.experiment').classList.remove('hidden');
  $('#exhibit-title').classList.add('hidden');
  $('#back').classList.remove('hidden');
  hold.focus({preventScroll:true});
  rig.enter();
  loadConsoleOnce();
}

function backToExhibit() {
  if (m.state === 'INTRO') return;
  resetSession();
  rig.restart();
  $('.experiment').classList.add('hidden');
  $('.intro').classList.remove('leaving');
  $('.intro').inert = false;
  $('#back').classList.add('hidden');
  $('#exhibit-title').classList.remove('hidden');
  $('#enter').focus({preventScroll:true});
}

$('#enter').onclick = enterExperiment;
$('#back').onclick = backToExhibit;
$('#restart').onclick = () => {
  resetSession();
  rig.restart();
  enterExperiment();
};

hold.addEventListener('pointerdown', event => {
  if (event.button !== 0 || pointerOwner !== null || spaceHeld || !['IDLE','APPROACHING'].includes(m.state)) return;
  event.preventDefault();
  pointerOwner = event.pointerId;
  hold.setPointerCapture(event.pointerId);
  sound();
  m.press();
});
function endPointer(event) {
  if (pointerOwner !== event.pointerId) return;
  clearInput();
  m.release();
}
for (const type of ['pointerup','pointercancel','lostpointercapture']) hold.addEventListener(type, endPointer);
hold.addEventListener('pointermove', event => {
  if (pointerOwner !== event.pointerId) return;
  const bounds = hold.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) endPointer(event);
});
function cancelHold() {
  if (!spaceHeld && pointerOwner === null) return;
  clearInput();
  m.release();
}
window.addEventListener('blur', cancelHold);
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelHold(); });
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && m.state !== 'INTRO') {
    event.preventDefault();
    backToExhibit();
  } else if (event.code === 'Space' && ['IDLE','APPROACHING','COMPLETE'].includes(m.state)) {
    if (event.target.closest?.('#back, #mute') && event.target.matches(':focus-visible')) return;
    event.preventDefault();
    if (event.repeat || pointerOwner !== null || spaceHeld || m.state === 'COMPLETE') return;
    spaceHeld = true;
    sound();
    m.press();
  }
});
window.addEventListener('keyup', event => {
  if (event.code !== 'Space' || !spaceHeld) return;
  event.preventDefault();
  spaceHeld = false;
  m.release();
});
$('#save').onclick=()=>{const c=document.createElement('canvas');c.width=1000;c.height=1300;const ctx=c.getContext('2d');ctx.fillStyle='#f2ecdf';ctx.fillRect(0,0,1000,1300);ctx.fillStyle='#f08a3a';ctx.fillRect(0,0,1000,18);ctx.fillStyle='#292c2d';const line=(s,y,size=26)=>{ctx.font=`${size}px monospace`;ctx.fillText(s,80,y)};line('NEARLY HUMAN',105);line('DISTANCE.',250,110);line('DISTANCE EXPERIMENT / NO.001',320);line('SYSTEM CLAIM:',440);line('SAFETY: 100%',510,40);line('CONTACT: 0%',575,40);line('OBSERVATION:',700);line('SIGNAL DETECTED',755,36);line('RESULT:',865);line('NOT GUARANTEED.',930,53);line(`ELAPSED ${m.elapsed.toFixed(2)}s / HOLDS ${m.presses}`,1040);line(`HELD ${m.held.toFixed(2)}s / MAX ${Math.round(m.progress*100)}%`,1090);line('TEMPO / TOMORROW EXPO. / 1976—2026',1210,23);c.toBlob(blob=>{if(!blob)return;const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='DISTANCE-record.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),10000)},'image/png')};
let last=performance.now(),previous=m.state;function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.1);last=now;if(!document.hidden)m.tick(dt);const end=['RELEASED','RESULT'].includes(m.state);const target=Math.max(0,m.progress-(end?.13:0));visual=reduced?target:THREE.MathUtils.damp(visual,target,5,dt);if(left){left.position.x=-CONFIG.podStart+visual*CONFIG.approachTravel;right.position.x=CONFIG.podStart-visual*CONFIG.approachTravel;architecture.visible=m.state!=='INTRO';if(consoleModel)consoleModel.visible=architecture.visible;shutters.update(end?Math.max(0,visual-.12):visual);rig.update(dt,m.state!=='RESULT');renderer.render(scene,camera)}if(gain){gain.gain.setTargetAtTime(muted?0:m.holding&&m.state!=='COMPLETE'?.018+m.progress*.025:0,audio.currentTime,.15)}if(previous!==m.state){if(m.state==='COMPLETE')ping();if(m.state==='RELEASED')ping(310);if(m.state==='RESULT'){$('.record').classList.remove('hidden');$('#metrics').textContent=`${m.elapsed.toFixed(2)}s ELAPSED · ${m.presses} HOLDS · ${Math.round(m.progress*100)}% MAX`;$('#save').focus()}previous=m.state}$('#percent').innerHTML=`${String(Math.round(m.progress*100)).padStart(2,'0')}<span>%</span>`;$('.analog i').style.transform=`rotate(${-60+m.progress*120}deg)`;$('.track i').style.width=`${m.progress*100}%`;const statusText=m.state==='COMPLETE'?'CONNECTION SUCCESSFUL.':end?'SIGNAL DETECTED':m.holding?'ESTABLISHING CONNECTION':'';if($('#state').textContent!==statusText)$('#state').textContent=statusText;$('#claim').textContent=m.state==='COMPLETE'?'SAFETY: 100% / HUMAN CONTACT: 0%':'CONNECTION PROGRESS';hold.classList.toggle('active',m.holding);hold.querySelector('b').textContent=m.state==='COMPLETE'?'RELEASE TO CONTINUE':end?'LISTEN.':'PRESS & HOLD TO CONNECT';hold.disabled=end}requestAnimationFrame(frame);
