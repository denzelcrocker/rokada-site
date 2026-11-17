/** ROKADA 650WM assembly. Dimensions are metres. Supplied native meshes + documented enclosure size. */
export async function createDevice(THREE, RoundedBoxGeometry) {
  const base = new URL('./assets/meshes/', import.meta.url);
  const response = await fetch(new URL('manifest.json', base));
  if (!response.ok) throw new Error('650WM mesh manifest: '+response.status);
  const manifest = await response.json();
  const geometries = Object.fromEntries(await Promise.all(Object.entries(manifest).map(async ([name,m])=>{
    const response = await fetch(new URL(m.file, base));
    if (!response.ok) throw new Error('650WM geometry '+name+': '+response.status);
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength !== m.byteLength) throw new Error('Incomplete 650WM geometry '+name);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buffer,0,m.vertexCount*3),3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(buffer,m.normalByteOffset,m.vertexCount*3),3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(buffer,m.indexByteOffset,m.triangleCount*3),1));
    g.computeBoundingBox(); g.computeBoundingSphere(); return [name,g];
  })));
  const group = new THREE.Group(); group.name='ROKADA 650WM';
  const solid = new THREE.Group(); solid.name='Enclosure and controls'; group.add(solid);
  const drawing = new THREE.Group(); drawing.name='Engineering drawing'; drawing.visible=false; group.add(drawing);
  // Source cabinet depth is 180 mm. Mounting drawing specifies 177.2 mm.
  const assembly = new THREE.Group(); assembly.position.z=-.0886; assembly.scale.z=177.2/180; solid.add(assembly);
  const body = new THREE.Group(); body.name='Fixed cabinet'; body.position.y=.0985; assembly.add(body);
  const mat = {
    coat: new THREE.MeshStandardMaterial({color:0x202224,roughness:.48,metalness:.3,flatShading:true}),
    inner: new THREE.MeshStandardMaterial({color:0x202224,roughness:.62,metalness:.2}),
    black: new THREE.MeshStandardMaterial({color:0x080a0b,roughness:.64,metalness:0}),
    print: new THREE.MeshStandardMaterial({color:0xb9bec1,roughness:.65,metalness:0,side:THREE.DoubleSide}),
    chrome: new THREE.MeshStandardMaterial({color:0xadb5ba,roughness:.24,metalness:.85}),
    red: new THREE.MeshStandardMaterial({color:0x982e2b,roughness:.38,metalness:.12}),
    lcd: new THREE.MeshStandardMaterial({color:0x15251d,roughness:.32,metalness:.05}),
    green: new THREE.MeshStandardMaterial({color:0x287c36,emissive:0x173c18,emissiveIntensity:.18,roughness:.4})
  };
  function mesh(name,material,parent=body){const o=new THREE.Mesh(geometries[name],material);o.name=name;o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  function box(w,h,d,material,parent,x,y,z,r=0){const g=r&&RoundedBoxGeometry?new RoundedBoxGeometry(w,h,d,2,r):new THREE.BoxGeometry(w,h,d);const o=new THREE.Mesh(g,material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  mesh('upper-cabinet',mat.coat);
  // Closed sheet-metal shell supplies continuous back/sides, including the very thin
  // planar faces that tessellation decimation would otherwise make unreliable.
  box(.4,.55,.0018,mat.coat,body,0,0,.0009);
  box(.0018,.55,.18,mat.coat,body,-.1991,0,.09);
  box(.0018,.55,.18,mat.coat,body,.1991,0,.09);
  box(.3964,.0018,.18,mat.coat,body,0,.2741,.09);
  box(.3964,.0018,.18,mat.coat,body,0,-.2741,.09);
  mesh('microphone',mat.black); mesh('cable-controls',mat.black);
  mesh('zone-lines',mat.black).position.z=.00012;mesh('panel-print',mat.print).position.z=.00030;
  mesh('alarm-button',mat.red);mesh('display',mat.lcd);mesh('indicators',mat.green).position.z=.00040;mesh('mic-jack',mat.chrome);
  // Top outer door has the original CAD opening; the microphone/control panel stay fixed.
  const doorPivot = new THREE.Group();doorPivot.name='Upper external door hinge';doorPivot.position.set(-.2,-.1765,.16);assembly.add(doorPivot);
  mesh('upper-door',mat.coat,doorPivot);
  const doorPrint=mesh('door-print',mat.print,doorPivot);doorPrint.position.z=.00018;
  function doorLock(parent,x,y,z){const o=mesh('lock',mat.chrome,parent);o.position.set(x-.098,y,z-.084);return o;}
  doorLock(doorPivot,.371,.275,.022);
  // Small visible hinge barrels; source hinge instances had unapplied scene transforms.
  function hinge(parent,y){const o=new THREE.Mesh(new THREE.CylinderGeometry(.0035,.0035,.038,16),mat.coat);o.position.set(-.199,y,.161);o.castShadow=true;o.receiveShadow=true;parent.add(o);}
  hinge(assembly,.295);hinge(assembly,-.098);
  // Battery compartment: documented 197 mm, beneath the 550 mm upper section.
  const lower = new THREE.Group();lower.name='Battery compartment';lower.position.y=-.275;assembly.add(lower);
  box(.4,.197,.002,mat.inner,lower,0,0,.001);
  box(.002,.197,.16,mat.coat,lower,-.199,0,.08);
  box(.002,.197,.16,mat.coat,lower,.199,0,.08);
  box(.396,.002,.16,mat.coat,lower,0,-.0975,.08);
  box(.396,.002,.16,mat.coat,lower,0,.0975,.08);
  // Empty compartment reflects the supplied configuration; batteries are not invented.
  const batteryDoorPivot=new THREE.Group();batteryDoorPivot.name='Battery door hinge';batteryDoorPivot.position.set(-.2,-.3735,.16);assembly.add(batteryDoorPivot);
  box(.399,.195,.002,mat.coat,batteryDoorPivot,.2,.0985,.019,.0005);
  box(.002,.195,.019,mat.coat,batteryDoorPivot,.0015,.0985,.0095);
  box(.002,.195,.019,mat.coat,batteryDoorPivot,.3985,.0985,.0095);
  box(.395,.002,.019,mat.coat,batteryDoorPivot,.2,.002,.0095);
  box(.395,.002,.019,mat.coat,batteryDoorPivot,.2,.195,.0095);
  doorLock(batteryDoorPivot,.371,.0985,.022);
  function anchor(name,parent,x,y,z){const a=new THREE.Object3D();a.name=name;a.position.set(x,y,z);parent.add(a);return a;}
  const anchors={
    microphone:anchor('Emergency microphone',body,-.06,.14,.12),
    controls:anchor('Control panel',body,.07,.02,.123),
    battery:anchor('Battery compartment',lower,.04,-.01,.04)
  };
  function setDoorOpen(t){const v=THREE.MathUtils.clamp(t,0,1);doorPivot.rotation.y=-v*Math.PI*115/180;const b=THREE.MathUtils.clamp((v-.3)/.7,0,1);batteryDoorPivot.rotation.y=-b*Math.PI*103/180;}
  setDoorOpen(0);
  const metadata={model:'650WM',widthMm:400,heightMm:747,depthMm:177.2,upperHeightMm:550,batteryCompartmentHeightMm:197,source:'Supplied native cabinet meshes and DXF drawings; lower cabinet reconstructed to the mounting drawing.',construction:'Fixed microphone and controls; hinged outer upper door; separate battery door.',meshBytes:Object.values(manifest).reduce((s,m)=>s+m.byteLength,0)};
  return {group,solid,drawing,body,doorPivot,batteryDoorPivot,setDoorOpen,anchors,metadata};
}
