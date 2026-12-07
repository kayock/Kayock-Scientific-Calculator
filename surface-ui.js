'use strict';
(function () {
  const M=window.kayockSurface;
  const get=id=>document.getElementById('surface-'+id);
  const canvas=get('canvas'), status=get('status'), report=get('probe-result');
  if(!canvas||!M) return;
  const T=M.THEMES;
  let graph=null, view={...M.VIEW}, probe=null, frame=null, scheduled=0, pointer=null, dirty=false;
  const context=canvas.getContext('2d');
  if(!context) { status.textContent='This browser cannot draw the surface.'; return; }
  function text(ctx,str,x,y,fill=T.muted,size=15) {
    ctx.fillStyle=fill;
    ctx.font=size+'px system-ui, sans-serif';
    ctx.fillText(str,x,y);
  }
  function path(ctx,p) {
    ctx.beginPath();
    ctx.moveTo(p[0][0],p[0][1]);
    for(let i=1;i<p.length;i++) ctx.lineTo(p[i][0],p[i][1]);
  }
  function paint(ctx,s,scale) {
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.fillStyle=T.background;
    ctx.fillRect(0,0,M.WIDTH,M.HEIGHT);
    ctx.fillStyle=T.panel;
    ctx.fillRect(8,73,944,516);
    text(ctx,'KAYOCK / 3D SURFACE',24,36,T.ink,21);
    if(!s) { text(ctx,'Plot an equation to begin.',24,62); return; }
    const g=s.graph;
    ctx.save();
    ctx.beginPath(); ctx.rect(8,73,944,516); ctx.clip();
    for(const l of s.lines) {
      path(ctx,[l.a,l.b]); ctx.strokeStyle=l.stroke; ctx.lineWidth=l.width; ctx.stroke();
    }
    ctx.lineJoin='round'; ctx.lineWidth=.55;
    for(const f of s.faces) {
      path(ctx,f.pos); ctx.closePath(); ctx.fillStyle=f.fill; ctx.fill();
      ctx.strokeStyle=s.wire?T.background:f.fill; ctx.stroke();
    }
    for(const label of s.labels) text(ctx,label.text,...label.at,label.fill,17);
    for(const m of s.overlay) {
      ctx.beginPath(); ctx.arc(m.at[0],m.at[1],6,0,2*Math.PI); ctx.fillStyle='#ffffff'; ctx.fill();
      ctx.lineWidth=2; ctx.strokeStyle=T.background; ctx.stroke();
    }
    ctx.restore();
    text(ctx,'z = '+g.equation,24,61,T.y,Math.min(17,1480/(g.equation.length+4)));
    text(ctx,'x ['+M.fmt(g.xmin)+', '+M.fmt(g.xmax)+']   ·   y ['+M.fmt(g.ymin)+', '+M.fmt(g.ymax)+']',24,612);
    text(ctx,'Sampled z range ['+M.fmt(g.min)+', '+M.fmt(g.max)+']   ·   '+g.mode.toUpperCase()+'   ·   axes scaled independently',24,633);
    if(probe) text(ctx,'Probe · x '+M.fmt(probe.x)+' · y '+M.fmt(probe.y)+' · z '+M.fmt(probe.z),24,651,T.ink,13);
  }
  function render() {
    scheduled=0;
    frame=graph ? M.scene(graph,view,probe,get('wire').checked) : null;
    paint(context,frame,1);
  }
  function draw() { if(!scheduled) scheduled=requestAnimationFrame(render); }
  function message(msg,error=false) { status.textContent=msg; status.toggleAttribute('data-error',error); }
  function loading(value) {
    dirty=value;
    get('svg').disabled=value||!graph; get('png').disabled=value||!graph; get('probe-button').disabled=value||!graph;
  }
  function replot() {
    const options=Object.fromEntries(['xmin','xmax','ymin','ymax'].map(k=>[k,get(k).valueAsNumber]));
    options.steps=Number(get('steps').value);
    try {
      graph=M.mesh(get('equation').value,options,get('mode').value);
      probe=null;
      loading(false);
      const cells=graph.omitted.length;
      message('Sampled z range ['+M.fmt(graph.min)+', '+M.fmt(graph.max)+'] · '+
        graph.accepted.toLocaleString()+' finite samples · '+cells+' '+(cells===1?'cell':'cells')+' skipped'+
        (cells?' ('+graph.invalid+' undefined, '+graph.uncertain+' suspected jumps)':'')+
        (graph.triangles.length?'':'. No continuous cells are visible at this resolution.'));
      report.textContent='Select a point on the mesh or enter coordinates.';
      draw();
    } catch(error) {
      graph=null; probe=null; loading(false);
      message(error.message,true); report.textContent='Plot a valid equation first.'; draw();
    }
  }
  function stale() {
    if(!graph) return;
    loading(true);
    message('Input changed. Choose Plot surface to update the displayed graph.');
  }
  function showProbe(p,memo) {
    probe=p;
    if (p) {
      get('probe-x').value=String(Number(p.x.toPrecision(12)));
      get('probe-y').value=String(Number(p.y.toPrecision(12)));
      report.textContent='x '+M.fmt(p.x)+' · y '+M.fmt(p.y)+' · z '+M.fmt(p.z)+memo;
    }
    draw();
  }
  function zoom(factor) { view.zoom=Math.min(2.1,Math.max(.65,view.zoom*factor)); draw(); }
  function rotate(x,y) {
    view.yaw=(view.yaw+x)%(2*Math.PI); view.tilt=Math.max(.12,Math.min(1.43,view.tilt+y)); draw();
  }
  get('form').addEventListener('submit',e=>{e.preventDefault();replot();});
  get('form').addEventListener('input',stale);
  get('form').addEventListener('change',stale);
  get('probe-form').addEventListener('submit',e=>{
    e.preventDefault();
    if(!graph||dirty) return;
    const x=get('probe-x').valueAsNumber,y=get('probe-y').valueAsNumber,p=M.probe(graph,x,y);
    showProbe(p,' (evaluated)');
    if(!p) report.textContent='No finite value at those coordinates within the plotted domain.';
  });
  for(const button of document.querySelectorAll('[data-surface-example]')) button.addEventListener('click',()=>{
    get('equation').value=button.dataset.surfaceExample;
    for(const field of ['xmin','ymin']) get(field).value=-5;
    for(const field of ['xmax','ymax']) get(field).value=5;
    get('mode').value='rad';
    replot();
  });
  get('wire').addEventListener('change',draw);
  get('reset').addEventListener('click',()=>{view={...M.VIEW};draw();});
  get('zoom-in').addEventListener('click',()=>zoom(1.13));
  get('zoom-out').addEventListener('click',()=>zoom(1/1.13));
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.1:1/1.1);},{passive:false});
  canvas.addEventListener('keydown',e=>{
    const keys={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.09],ArrowDown:[0,-.09]};
    if(keys[e.key]) { e.preventDefault(); e.stopPropagation(); rotate(...keys[e.key]); }
    else if(e.key==='+'||e.key==='-'||e.key==='=') { e.preventDefault(); e.stopPropagation(); zoom(e.key==='-'?1/1.13:1.13); }
  });
  canvas.addEventListener('pointerdown',e=>{
    if(pointer||e.button!==0) return;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,moved:false};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointer||pointer.id!==e.pointerId) return;
    if(pointer.moved||Math.hypot(e.clientX-pointer.x0,e.clientY-pointer.y0)>4) {
      pointer.moved=true;
      rotate((e.clientX-pointer.x)*.012,(e.clientY-pointer.y)*.009);
    }
    pointer.x=e.clientX; pointer.y=e.clientY;
  });
  canvas.addEventListener('pointerup',e=>{
    if(!pointer||pointer.id!==e.pointerId) return;
    if(!pointer.moved&&graph&&frame&&!dirty) {
      const r=canvas.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width*M.WIDTH,y=(e.clientY-r.top)/r.height*M.HEIGHT;
      const p=y>73&&y<589 ? M.hit(frame,x,y) : null;
      showProbe(p,' (evaluated at the picked x/y)');
      if(!p) report.textContent='No surface at that spot. Try a colored face or enter coordinates.';
    }
    pointer=null;
  });
  for(const event of ['pointercancel','lostpointercapture']) canvas.addEventListener(event,()=>{pointer=null;});
  function download(blob,kind) {
    if(!blob) { message('The browser could not create this download.',true); return; }
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.download='kayock-3d-surface.'+kind; a.href=url;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  get('svg').addEventListener('click',()=>{
    if(graph&&!dirty) download(new Blob([M.svg(M.scene(graph,view,probe,get('wire').checked),probe)],{type:'image/svg+xml'}),'svg');
  });
  get('png').addEventListener('click',()=>{
    if(!graph||dirty) return;
    const out=document.createElement('canvas');
    out.width=M.WIDTH*2; out.height=M.HEIGHT*2;
    paint(out.getContext('2d'),M.scene(graph,view,probe,get('wire').checked),2);
    out.toBlob(blob=>download(blob,'png'),'image/png');
  });
  replot();
}());
