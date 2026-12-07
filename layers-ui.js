'use strict';
(function() {
  const L=window.kayockLayers, el=id=>document.getElementById('layer-'+id), canvas=el('canvas');
  if(!L||!canvas) return;
  const ctx=canvas.getContext('2d'), status=el('status'), info=el('inspect'), out=el('roots');
  if(!ctx) {status.textContent='This browser cannot draw a graph.';return;}
  const W=960,H=490, B={left:84,right:925,top:33,bottom:432};
  const names=['A','B','C','D'], fields=['xmin','xmax','ymin','ymax'];
  const starters=['x^2','4','',''];
  const examples={
    cross:starters, wave:['sin(x)','cos(x)','',''], gap:['1 / (x - 0.137)','0','','']
  };
  let model=null, selected=null, dirty=false, drag=null;
  const input=names.map((name,i)=>{
    const row=document.createElement('div');
    row.className='layer-equation';
    row.style.setProperty('--layer-ink',L.COLORS[i]);
    const label=document.createElement('label'), visible=document.createElement('input'), swatch=document.createElement('span');
    visible.type='checkbox';visible.checked=true;visible.setAttribute('aria-label','Show layer '+name);
    swatch.className='layer-letter';swatch.textContent=name;label.append(visible,swatch);
    const field=document.createElement('input');
    field.className='input';field.maxLength=160;field.value=starters[i];field.placeholder='y = f(x)';
    field.autocomplete='off';field.spellcheck=false;field.setAttribute('aria-label','Equation '+name);
    row.append(label,field);el('equations').append(row);
    visible.addEventListener('change',()=>{if(!dirty) plot();});
    return {field,visible};
  });
  function message(text,error=false) {status.textContent=text;status.toggleAttribute('data-error',error);}
  function coords(px,py) {
    const {xmin,xmax,ymin,ymax}=model.v;
    return [xmin+(xmax-xmin)*(px-B.left)/(B.right-B.left),ymax-(ymax-ymin)*(py-B.top)/(B.bottom-B.top)];
  }
  function project(x,y) {
    const {xmin,xmax,ymin,ymax}=model.v;
    return [B.left+(x-xmin)/(xmax-xmin)*(B.right-B.left), B.bottom-(y-ymin)/(ymax-ymin)*(B.bottom-B.top)];
  }
  function write(txt,x,y,fill='#acc4d6',size=16,align='left') {
    ctx.textAlign=align;ctx.font=size+'px system-ui,sans-serif';ctx.fillStyle=fill;ctx.fillText(txt,x,y);
  }
  function line(x,y,a,b,color,width=1) {
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  function draw() {
    ctx.fillStyle='#081320';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#0d1d2c';ctx.fillRect(B.left,B.top,B.right-B.left,B.bottom-B.top);
    if(!model) return;
    const {xmin,xmax,ymin,ymax}=model.v;
    for(const tick of L.ticks(xmin,xmax,8)) {
      const p=project(tick,0)[0];line(p,B.top,p,B.bottom,tick===0?'#71899f':'#284354',tick===0?1.5:1);
      write(L.fmt(tick),p,B.bottom+24,'#b8ccdc',13,'center');
    }
    for(const tick of L.ticks(ymin,ymax,6)) {
      const p=project(0,tick)[1];line(B.left,p,B.right,p,tick===0?'#71899f':'#284354',tick===0?1.5:1);
      write(L.fmt(tick),B.left-10,p+4,'#b8ccdc',13,'right');
    }
    write('x',B.right,479,'#bde9e0',17,'right');write('y',B.left,24,'#bde9e0',17);
    ctx.save();
    ctx.beginPath();ctx.rect(B.left,B.top,B.right-B.left,B.bottom-B.top);ctx.clip();
    for(const l of model.layers) if(l.segments) {
      ctx.strokeStyle=l.color;ctx.lineWidth=2.6;ctx.lineJoin='round';
      for(const segment of l.segments) {
        ctx.beginPath();
        for(let i=0;i<segment.length;i++) {
          const p=project(segment[i].x,segment[i].y);
          const sy=Math.max(-H*3,Math.min(H*4,p[1]));
          if(i===0)ctx.moveTo(p[0],sy);else ctx.lineTo(p[0],sy);
        }
        ctx.stroke();
      }
    }
    model.roots.forEach((root,i)=>{
      const [x,y]=project(root.x,root.y), active=root===selected;
      ctx.beginPath();ctx.arc(x,y,active?11.5:8,0,2*Math.PI);
      ctx.fillStyle=active?'#ffc577':'#eaf5ff';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#0a1724';ctx.stroke();
      write(String(i+1),x,y+3.5,'#101a26',10,'center');
    });
    ctx.restore();
  }
  function choose(result) {
    selected=result;
    if(result) {
      const fmt=x=>Math.abs(x)<1e-13?'0':L.fmt(x);
      info.textContent=result.first+' & '+result.second+' at x ≈ '+fmt(result.x)+' · y ≈ '+fmt(result.y)+
        ' | '+result.first+'(x) ≈ '+fmt(result.a)+' · '+result.second+'(x) ≈ '+fmt(result.b);
    } else info.textContent=model&&model.roots.length?'Choose a crossing.':'No checked crossings in the current view.';
    Array.from(out.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(model.roots[i]===selected)));
    draw();
  }
  function plot() {
    dirty=false;
    try {
      const view=Object.fromEntries(fields.map(k=>[k,el(k).valueAsNumber]));
      model=L.graph(input.map(({field,visible})=>({expr:field.value,visible:visible.checked})),view,el('mode').value);
      const errors=model.layers.filter(l=>l.error||!l.segments.length);
      const shown=model.layers.length-errors.length;
      const overlap=model.overlaps.length?' · Overlap in sampled points: '+model.overlaps.join(', '):'';
      const cutoff=model.capped?' · Showing first '+model.roots.length:'';
      const warnings=errors.length?' · '+errors.map(l=>l.name+': '+(l.error||'No continuous segment here')).join(' · '):'';
      message(shown+' '+(shown===1?'layer':'layers')+' drawn · '+model.roots.length+' checked '+(model.roots.length===1?'crossing':'crossings')+overlap+cutoff+warnings,Boolean(errors.length));
      out.replaceChildren();
      model.roots.forEach((root,i)=>{
        const b=document.createElement('button');b.type='button';
        b.textContent=(i+1)+'. '+root.first+' & '+root.second+' · x ≈ '+L.fmt(root.x);
        b.addEventListener('click',()=>choose(root));out.append(b);
      });
      choose(null);
    } catch(error) {
      model=null;selected=null;out.replaceChildren();info.textContent='Plot valid axis bounds first.';
      message(error.message,true);draw();
    }
  }
  function changed() {
    dirty=true;
    out.replaceChildren();
    selected=null;
    message('Settings changed. Select Plot layers to apply them.');
    info.textContent='Plot these settings to inspect crossings.';
    draw();
  }
  function setView(view) {
    for(const key of fields) el(key).value=String(view[key]);
    plot();
  }
  function zoom(factor) {
    if(!model||dirty) return;
    const {xmin,xmax,ymin,ymax}=model.v;
    try {setView(L.scaleAt(model.v,factor,(xmin+xmax)/2,(ymin+ymax)/2));}
    catch(error){message(error.message,true);}
  }
  el('form').addEventListener('submit',event=>{event.preventDefault();plot();});
  el('form').addEventListener('input',event=>{if(event.target.type!=='checkbox')changed();});
  el('mode').addEventListener('change',changed);
  el('reset').addEventListener('click',()=>setView(L.DEFAULT));
  el('in').addEventListener('click',()=>zoom(.8));
  el('out').addEventListener('click',()=>zoom(1.25));
  for(const b of document.querySelectorAll('[data-layer-example]')) b.addEventListener('click',()=>{
    const example=examples[b.dataset.layerExample];
    input.forEach(({field,visible},i)=>{field.value=example[i];visible.checked=true;});
    el('mode').value='rad';
    setView(b.dataset.layerExample==='wave'?{xmin:-7,xmax:7,ymin:-1.7,ymax:1.7}:L.DEFAULT);
  });
  function pointAt(event) {
    const box=canvas.getBoundingClientRect();
    return [(event.clientX-box.left)/box.width*W,(event.clientY-box.top)/box.height*H];
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag||dirty||!model) return;
    canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,pos:pointAt(e)};
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId) return;
    const start=drag.pos;drag=null;
    if(dirty||!model) return;
    const end=pointAt(e),d=Math.hypot(end[0]-start[0],end[1]-start[1]);
    if(d<7) {
      const got=L.nearest(model.roots,project,end[0],end[1],16);
      choose(got);
      if(!got&&model.roots.length) info.textContent='No marker there. Try a numbered dot or a result below.';
    } else {
      const a=coords(...start),b=coords(...end);
      try {setView(L.shift(model.v,a[0]-b[0],a[1]-b[1]));}
      catch(error){message(error.message,true);}
    }
  });
  for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{drag=null;});
  canvas.addEventListener('keydown',e=>{
    if(!model||dirty) return;
    if(e.key==='+'||e.key==='-'||e.key==='=') {e.preventDefault();zoom(e.key==='-'?1.25:.8);return;}
    const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
    if(!dirs[e.key]) return;
    e.preventDefault();
    const {xmin,xmax,ymin,ymax}=model.v, [dx,dy]=dirs[e.key];
    try {setView(L.shift(model.v,dx*(xmax-xmin)*.12,dy*(ymax-ymin)*.12));}
    catch(error){message(error.message,true);}
  });
  plot();
}());
