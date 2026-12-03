import * as THREE from 'three';

export interface WorldOptions { motion:boolean; moon:boolean; burst:number; zoom:number }
export interface WorldHandle { update:(value:WorldOptions)=>void; dispose:()=>void }

export function createWorld(host:HTMLElement, initial:WorldOptions):WorldHandle {
  let options = initial, frame = 0, dead = false, elapsed = 0, previous = 0, explosion = 0;
  const renderer = new THREE.WebGLRenderer({alpha:true, antialias:true, powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1 : 1.5));
  renderer.setClearColor(0x000000,0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44,1,.1,100);
  camera.position.set(0,0,15);
  scene.add(new THREE.HemisphereLight(0xffecd0,0x102934,3));
  const sun = new THREE.DirectionalLight(0xffcb87,5);
  sun.position.set(2,5,8); scene.add(sun);
  const rim = new THREE.PointLight(0x91d9d5,70,25); rim.position.set(-5,0,4); scene.add(rim);
  const geometry = new THREE.IcosahedronGeometry(1,0);
  const stone = new THREE.MeshStandardMaterial({color:0x18252a,metalness:.64,roughness:.32,flatShading:true});
  const gold = new THREE.MeshStandardMaterial({color:0xba8b46,metalness:.78,roughness:.27,emissive:0x654018,emissiveIntensity:.25});
  const shardGroup = new THREE.Group(); scene.add(shardGroup);
  const shards:Array<{mesh:THREE.Mesh;origin:THREE.Vector3;phase:number;speed:number}> = [];
  // A repeatable composition: large near-camera fragments and tiny distant ones.
  for(let i=0;i<32;i++) {
    const angle = i*2.39996;
    const radius = 3.3 + (i%5)*.62;
    const mesh = new THREE.Mesh(geometry,i%5===0?gold:stone);
    const origin = new THREE.Vector3(Math.cos(angle)*radius+3.1,Math.sin(angle)*radius*.69,(i%7)*1.2-5);
    mesh.position.copy(origin);
    const size = .13+(i%4)*.12;
    mesh.scale.set(size*.75,size*(1.8+i%3),size*.8);
    mesh.rotation.set(i*.78,i*.34,i*.45);
    shardGroup.add(mesh); shards.push({mesh,origin,phase:i*.9,speed:.07+(i%3)*.025});
  }
  const orbit = new THREE.Group(); orbit.position.set(3.4,.3,-1.4); scene.add(orbit);
  const ringGeometry = new THREE.TorusGeometry(2.7,.012,6,160);
  const ringMaterial = new THREE.MeshBasicMaterial({color:0xddbd80,transparent:true,opacity:.5});
  for(let i=0;i<3;i++) {
    const ring = new THREE.Mesh(ringGeometry,ringMaterial);
    ring.rotation.set(.3+i*.55,.3+i*.55,i*.2);
    ring.scale.setScalar(1+i*.08); orbit.add(ring);
  }
  const points = new Float32Array(240*3);
  for(let i=0;i<240;i++){points[i*3]=Math.sin(i*73.3)*14;points[i*3+1]=Math.cos(i*37.8)*9;points[i*3+2]=(i%23)-14;}
  const dustGeometry=new THREE.BufferGeometry();dustGeometry.setAttribute('position',new THREE.BufferAttribute(points,3));
  const dustMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{tint:{value:new THREE.Color(0xebc995)}},
    vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(30./-p.z,1.,4.);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform vec3 tint;void main(){float d=length(gl_PointCoord-.5);float a=1.-smoothstep(.08,.5,d);gl_FragColor=vec4(tint,a*.6);}'
  });
  const dust=new THREE.Points(dustGeometry,dustMaterial); scene.add(dust);
  const pointer=new THREE.Vector2();
  const move=(event:PointerEvent)=>{if(event.pointerType==='touch')return;pointer.set(event.clientX/innerWidth-.5,event.clientY/innerHeight-.5);};
  window.addEventListener('pointermove',move,{passive:true});
  function render(now=performance.now()) {
    frame=0; if(dead || document.hidden) return;
    if(options.motion&&previous&&now-previous<32){frame=requestAnimationFrame(render);return;}
    const dt=Math.min((now-(previous||now))/1000,.05);previous=now;
    if(options.motion){elapsed+=dt;explosion*=Math.exp(-dt*1.6);}
    else explosion=0;
    const mx=options.motion?pointer.x:0,my=options.motion?pointer.y:0;
    const targetZ=17-options.zoom*.065;
    if(options.motion){
      camera.position.x+=(mx*1.5-camera.position.x)*.05;
      camera.position.y+=(-my*.9-camera.position.y)*.05;
      camera.position.z+=(targetZ-camera.position.z)*.06;
    }else camera.position.set(0,0,targetZ);
    camera.lookAt(0,0,0);
    const narrow=innerWidth<700;
    shardGroup.position.x=narrow?-2.1:0;
    orbit.position.x=narrow?1.3:3.4;
    for(const {mesh,origin,phase,speed} of shards) {
      mesh.position.copy(origin);
      mesh.position.x+=(origin.x-3)*explosion*.6;
      mesh.position.y+=Math.sin(elapsed*.55+phase)*.32+origin.y*explosion*.5;
      mesh.position.z+=explosion*2;
      mesh.rotation.y=phase+elapsed*speed;
      mesh.rotation.z=phase*.3+Math.sin(elapsed*.3+phase)*.2;
    }
    orbit.rotation.z=elapsed*.035;orbit.rotation.y=Math.sin(elapsed*.15)*.25;
    dust.rotation.y=elapsed*.013;dust.rotation.z=elapsed*.006;
    renderer.render(scene,camera);
    if(options.motion)frame=requestAnimationFrame(render);
  }
  function start(){cancelAnimationFrame(frame);previous=0;render();}
  function resize(){const {width,height}=host.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/Math.max(height,1);camera.updateProjectionMatrix();start();}
  function recolor(){sun.color.set(options.moon?0xbabaff:0xffcb87);ringMaterial.color.set(options.moon?0xb0cdff:0xddbd80);dustMaterial.uniforms.tint.value.set(options.moon?0xb5c6ff:0xebc995);}
  const observer=new ResizeObserver(resize);observer.observe(host);
  const visibility=()=>{if(document.hidden)cancelAnimationFrame(frame);else start();};
  const lost=(event:Event)=>{event.preventDefault();cancelAnimationFrame(frame);host.dataset.renderer='image';};
  const restored=()=>{host.dataset.renderer='webgl';start();};
  renderer.domElement.addEventListener('webglcontextlost',lost);
  renderer.domElement.addEventListener('webglcontextrestored',restored);
  document.addEventListener('visibilitychange',visibility);
  recolor();resize();
  return {
    update(next){if(next.burst!==options.burst&&next.motion)explosion=1.9;options=next;recolor();start();},
    dispose(){dead=true;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('pointermove',move);document.removeEventListener('visibilitychange',visibility);renderer.domElement.removeEventListener('webglcontextlost',lost);renderer.domElement.removeEventListener('webglcontextrestored',restored);geometry.dispose();stone.dispose();gold.dispose();ringGeometry.dispose();ringMaterial.dispose();dustGeometry.dispose();dustMaterial.dispose();renderer.dispose();renderer.domElement.remove();}
  };
}
