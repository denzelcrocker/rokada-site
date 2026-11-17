/* Native SVG labels for the open cabinet. No render loop or WebGL resources. */
const NS = 'http://www.w3.org/2000/svg';
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const smooth = n => { const t = clamp(n, 0, 1); return t * t * (3 - 2 * t); };

export function createAnnotations(THREE, { host, device, camera }) {
  if (!host?.append || !device?.body || !device?.anchors?.controls || !camera) {
    throw new TypeError('createAnnotations requires a viewer host, device anchors and camera.');
  }
  const el = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    return node;
  };
  const overlay = el('svg', {
    'aria-hidden': 'true', focusable: 'false', 'data-rokada-annotations': '',
    preserveAspectRatio: 'none',
  });
  overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:2;display:none;user-select:none';
  host.append(overlay);
  let destroyed = false, signature = '';
  const cameraPosition = new THREE.Vector3(), normal = new THREE.Vector3();
  const world = new THREE.Vector3(), viewDirection = new THREE.Vector3(), ndc = new THREE.Vector3();

  const specs = [
    { key: 'microphone', text: 'Аварийный микрофон', object: device.anchors.microphone,
      point: new THREE.Vector3(), side: 'left', band: 'upper' },
    { key: 'controls', text: 'Панель управления', object: device.anchors.controls,
      point: new THREE.Vector3(), side: 'right', band: 'upper' },
    { key: 'battery', text: 'Отсек аккумуляторов', object: device.anchors.battery,
      point: new THREE.Vector3(), side: 'right', band: 'lower' },
  ].filter(spec => spec.object);
  for (const spec of specs) {
    const group = el('g', { 'data-annotation': spec.key });
    const line = el('path', { fill: 'none', stroke: '#657080', 'stroke-width': '1.1',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' });
    const marker = el('circle', { r: '3', fill: '#BB1E1C', stroke: '#FEFEFE', 'stroke-width': '1.5' });
    const box = el('rect', { rx: '4', fill: '#FEFEFE', 'fill-opacity': '.95', stroke: '#DBDEE3', 'stroke-width': '.7' });
    const label = el('text', { fill: '#35415B', 'font-weight': '500', 'dominant-baseline': 'central' });
    label.style.fontFamily = 'inherit'; label.textContent = spec.text;
    group.append(line, marker, box, label); overlay.append(group);
    Object.assign(spec, { group, line, marker, box, label });
  }

  const inside = (p, b, margin = 0) => p.x > b.x - margin && p.x < b.x + b.w + margin
    && p.y > b.y - margin && p.y < b.y + b.h + margin;
  const overlaps = (a, b) => a.x < b.x + b.w + 5 && a.x + a.w + 5 > b.x
    && a.y < b.y + b.h + 5 && a.y + a.h + 5 > b.y;
  function segmentInBox(a, b, box) {
    // Liang–Barsky clipping against the box interior. Boundary endpoints are OK.
    const minX = box.x + .7, maxX = box.x + box.w - .7;
    const minY = box.y + .7, maxY = box.y + box.h - .7;
    let lo = 0, hi = 1;
    for (const [start, delta, min, max] of [[a.x, b.x-a.x, minX, maxX], [a.y, b.y-a.y, minY, maxY]]) {
      if (Math.abs(delta) < .0001) { if (start < min || start > max) return false; }
      else {
        const t1 = (min-start)/delta, t2 = (max-start)/delta;
        lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
        if (lo > hi) return false;
      }
    }
    return hi > lo && hi > 0 && lo < 1;
  }
  const cross = (a,b,c) => (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  const segmentsCross = (a,b,c,d) => cross(a,b,c)*cross(a,b,d)<-.01 && cross(c,d,a)*cross(c,d,b)<-.01;

  function route(anchor, box, boxes, priorRoutes, width, height) {
    const ports = [
      { x:box.x, y:box.y+box.h/2, dx:-14, dy:0 },
      { x:box.x+box.w, y:box.y+box.h/2, dx:14, dy:0 },
      { x:box.x+box.w/2, y:box.y, dx:0, dy:-14 },
      { x:box.x+box.w/2, y:box.y+box.h, dx:0, dy:14 },
    ];
    let best = null, bestCost = Infinity;
    for (const port of ports) {
      const shoulder = { x:port.x+port.dx, y:port.y+port.dy };
      if (shoulder.x<2 || shoulder.x>width-2 || shoulder.y<2 || shoulder.y>height-2) continue;
      for (const points of [
        [anchor, shoulder, port],
        [anchor, {x:shoulder.x,y:anchor.y}, shoulder, port],
        [anchor, {x:anchor.x,y:shoulder.y}, shoulder, port],
      ]) {
        let cost = 0;
        for (let i=1; i<points.length; i++) {
          const a=points[i-1], b=points[i]; cost += Math.hypot(b.x-a.x,b.y-a.y);
          for (const other of boxes) if (segmentInBox(a,b,other)) cost += 100000;
          for (const previous of priorRoutes) for (let j=1; j<previous.length; j++) {
            if (segmentsCross(a,b,previous[j-1],previous[j])) cost += 1000;
          }
        }
        if (cost < bestCost) { bestCost=cost; best=points; }
      }
    }
    return { points:best, safe:bestCost<100000 };
  }

  function update({ opening=0, wire=0, width=host.clientWidth, height=host.clientHeight, mode } = {}) {
    if (destroyed) return;
    const active = mode === 'home' && opening > .6 && wire < .15 && width >= 240 && height >= 180;
    if (!active) { overlay.style.display='none'; signature=''; return; }
    device.group?.updateWorldMatrix(true, true);
    camera.updateWorldMatrix(true, false); camera.getWorldPosition(cameraPosition);
    const visible=[];
    for (const spec of specs) {
      world.copy(spec.point); spec.object.localToWorld(world);
      normal.set(0,0,1).transformDirection(spec.object.matrixWorld);
      viewDirection.copy(cameraPosition).sub(world).normalize();
      ndc.copy(world).project(camera);
      const valid=normal.dot(viewDirection)>.17 && ndc.z>=-1 && ndc.z<=1
        && Math.abs(ndc.x)<.98 && Math.abs(ndc.y)<.98;
      if (!valid) spec.group.style.display='none';
      if (valid) { spec.anchor={x:(ndc.x+1)*width/2,y:(1-ndc.y)*height/2}; visible.push(spec); }
    }
    if (!visible.length) { overlay.style.display='none'; signature=''; return; }
    const opacity=smooth((opening-.6)/.16)*(1-smooth(wire/.15));
    const next=[width,height,opacity.toFixed(3),...visible.flatMap(s=>[s.key,s.anchor.x.toFixed(1),s.anchor.y.toFixed(1)])].join('|');
    if (next===signature) return; signature=next;
    overlay.style.display='block'; overlay.style.opacity=String(opacity);
    overlay.setAttribute('viewBox',`0 0 ${width} ${height}`);
    const mobile=width<600, font=mobile?11:13, pad=mobile?10:20, boxH=mobile?27:32;
    const boxes=[];
    for (const spec of visible) {
      spec.group.style.display='';
      spec.label.setAttribute('font-size',font);
      const measured=spec.label.getComputedTextLength();
      const boxW=Math.min(width-pad*2,Math.ceil(measured)+20);
      const x=spec.side==='left'?pad:width-pad-boxW;
      const base=spec.band==='lower'?.82:(spec.side==='left'?.12:.20);
      const candidates=[base,base-.07,base+.07,base-.14,base+.14].map((ratio,index)=>({
        x,y:clamp(height*ratio-boxH/2,pad,height-pad-boxH),w:boxW,h:boxH,index,
      }));
      const score=b=>b.index*8 + boxes.filter(other=>overlaps(b,other)).length*100000
        + visible.filter(other=>inside(other.anchor,b,10)).length*10000;
      candidates.sort((a,b)=>score(a)-score(b));
      spec.layout=candidates[0]; boxes.push(spec.layout);
    }
    const paths=[];
    for (const spec of visible) {
      const b=spec.layout, a=spec.anchor, routed=route(a,b,boxes,paths,width,height);
      if (!routed.safe) { spec.group.style.display='none'; continue; }
      spec.group.style.display='';
      paths.push(routed.points);
      spec.line.setAttribute('d',routed.points.map((p,i)=>`${i?'L':'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
      for (const [key,value] of Object.entries({x:b.x,y:b.y,width:b.w,height:b.h})) spec.box.setAttribute(key,String(value));
      spec.label.setAttribute('x',String(b.x+10)); spec.label.setAttribute('y',String(b.y+b.h/2));
      spec.marker.setAttribute('cx',String(a.x)); spec.marker.setAttribute('cy',String(a.y));
    }
  }
  function destroy() { if (destroyed) return; destroyed=true; overlay.remove(); }
  return { update, destroy };
}
