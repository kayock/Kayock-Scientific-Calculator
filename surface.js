'use strict';
(function (root, factory) {
  if (typeof module === 'object') module.exports = factory(require('./calculator.js'));
  else root.kayockSurface = factory(root.calc);
}(typeof self !== 'undefined' ? self : this, function (calc) {
  const WIDTH = 960, HEIGHT = 660;
  const VIEW = Object.freeze({yaw: -0.66, tilt: 0.56, zoom: 1});
  const THEMES = {
    ink: '#edf6ff', muted: '#acc5d7', background: '#081320', panel: '#0d1d2c',
    grid: '#2a4559', x: '#ffbc80', y: '#70ead7', z: '#a9afff',
  };
  const colorStops = [[78,92,227], [45,163,218], [64,220,177], [255,208,113]];
  function validated({xmin, xmax, ymin, ymax, steps}) {
    const bounds = [xmin, xmax, ymin, ymax];
    if (!bounds.every(v => Number.isFinite(v) && Math.abs(v) <= 1e9))
      throw new Error('Bounds must be numbers between −1 billion and +1 billion.');
    if (!(xmax > xmin && ymax > ymin)) throw new Error('Each maximum must exceed its minimum.');
    if (xmax-xmin < 1e-9 || ymax-ymin < 1e-9)
      throw new Error('Choose a span of at least 0.000000001 on each axis.');
    if (![24,40,64].includes(steps)) throw new Error('Choose a supported mesh size.');
    return {xmin,xmax,ymin,ymax,steps};
  }

  function mesh(equation, raw, mode = 'rad') {
    const opts = validated(raw), {xmin,xmax,ymin,ymax,steps} = opts;
    const run = calc.compileSurface(equation, mode), n = 2*steps+1;
    const points = [];
    let min = Infinity, max = -Infinity, accepted = 0, invalid = 0, uncertain = 0;
    for (let j=0; j<n; j++) for (let i=0; i<n; i++) {
      const x=xmin+(xmax-xmin)*i/(n-1), y=ymin+(ymax-ymin)*j/(n-1);
      const s=run(x,y);
      if (s) {
        min=Math.min(min,s.z);
        max=Math.max(max,s.z);
        accepted++;
      }
      points.push(s ? {...s,x,y} : null);
    }
    if (!accepted) throw new Error('No finite values in this window. Try another domain.');
    const zFactor = Math.max(Math.abs(min),Math.abs(max)) || 1;
    const zl = min/zFactor, zh = max/zFactor;
    const height = z => zh === zl ? 0 : ((z/zFactor-zl)/(zh-zl)*2-1)*0.72;
    const triangles=[], omitted=[];
    function at(i,j) { return points[j*n+i]; }
    function jump(a,m,b) {
      // A midpoint far outside its endpoints can signal a missed pole.
      const aa=a.z/zFactor, mm=m.z/zFactor, bb=b.z/zFactor;
      const width=Math.abs(aa-bb);
      const scale=Math.max(Math.abs(aa),Math.abs(mm),Math.abs(bb));
      const outside=Math.max(0,mm-Math.max(aa,bb),Math.min(aa,bb)-mm);
      return outside > 1.5*width+0.45*scale+1e-14;
    }
    for (let j=0;j<n-1;j+=2) for (let i=0;i<n-1;i+=2) {
      const p=[at(i,j),at(i+1,j),at(i+2,j),at(i,j+1),at(i+1,j+1),at(i+2,j+1),at(i,j+2),at(i+1,j+2),at(i+2,j+2)];
      if (p.some(s => s === null)) { invalid++; omitted.push([i/2,j/2]); continue; }
      if (p.some(s => s.region !== p[0].region) || [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8]].some(([a,m,b]) => jump(p[a],p[m],p[b]))) {
        uncertain++; omitted.push([i/2,j/2]); continue;
      }
      // Four quads use the sampled x/y edge midpoints and center as real vertices.
      for (const [a,b,c,d] of [[0,1,4,3],[1,2,5,4],[3,4,7,6],[4,5,8,7]]) {
        triangles.push([p[a],p[b],p[c]],[p[a],p[c],p[d]]);
      }
    }
    return {equation:equation.trim(),mode,...opts,min,max,height,triangles,omitted,invalid,uncertain,accepted,run};
  }

  function fmt(x) {
    if (Object.is(x,-0) || x===0) return '0';
    return Number(x.toPrecision(6)).toString();
  }
  function projection(view) {
    const {yaw,tilt,zoom}=view, cy=Math.cos(yaw), sy=Math.sin(yaw), ct=Math.cos(tilt), st=Math.sin(tilt);
    return (x,y,z) => {
      const horizontal = cy*x-sy*y, forward=sy*x+cy*y;
      return [WIDTH/2+horizontal*174*zoom, HEIGHT*0.504+(forward*st-z*ct)*174*zoom, forward*ct+z*st];
    };
  }
  function world(graph,p) {
    return [2*((p.x-graph.xmin)/(graph.xmax-graph.xmin))-1,2*((p.y-graph.ymin)/(graph.ymax-graph.ymin))-1,graph.height(p.z)];
  }
  function color(raw) {
    const q=Math.max(0, Math.min(2.99999, raw*3));
    const lo=Math.floor(q), t=q-lo;
    return '#' + colorStops[lo].map((v,i)=>Math.round(v+(colorStops[lo+1][i]-v)*t).toString(16).padStart(2,'0')).join('');
  }
  function scene(graph, view=VIEW, marker=null, wire=false) {
    const project=projection(view);
    const lines=[], labels=[], faces=[], overlay=[];
    const p=(x,y,z) => project(x,y,z).slice(0,2);
    const line=(a,b,stroke,width=1) => lines.push({a:p(...a),b:p(...b),stroke,width});
    const label=(x,y,z,text,fill=THEMES.muted) => {
      const pos=p(x,y,z);
      // Keep axis labels on the exported canvas even when a zoomed scene is clipped.
      labels.push({at:[Math.max(20,Math.min(923,pos[0])),Math.max(96,Math.min(574,pos[1]))],text,fill});
    };
    const floor=-0.74;
    for (let t=-1;t<=1;t+=.5) {
      line([t,-1,floor],[t,1,floor],THEMES.grid);
      line([-1,t,floor],[1,t,floor],THEMES.grid);
    }
    line([-1,-1,floor],[1.10,-1,floor],THEMES.x,2);
    line([-1,-1,floor],[-1,1.10,floor],THEMES.y,2);
    line([-1,-1,floor],[-1,-1,.90],THEMES.z,2);
    label(1.20,-1,floor,'x',THEMES.x);
    label(-1,1.20,floor,'y',THEMES.y);
    label(-1,-1,.99,'z',THEMES.z);
    const cache=new Map();
    for(const tri of graph.triangles) {
      const pos=tri.map(v => {
        if(!cache.has(v)) cache.set(v,project(...world(graph,v)));
        return cache.get(v);
      });
      const mean=tri.reduce((a,v)=>a+graph.height(v.z)/3,0);
      faces.push({tri,pos,depth:pos.reduce((a,v)=>a+v[2]/3,0),fill:color((mean/.72+1)/2)});
    }
    faces.sort((a,b)=>a.depth-b.depth);
    if(marker) overlay.push({at:p(...world(graph,marker)),text:'Probe'});
    return {lines,labels,faces,overlay,wire,project,graph};
  }
  function hit(scene,x,y) {
    for(let i=scene.faces.length-1;i>=0;i--) {
      const {tri,pos}=scene.faces[i], [a,b,c]=pos;
      const det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
      if(Math.abs(det)<1e-9) continue;
      const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/det;
      const v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/det, w=1-u-v;
      if(Math.min(u,v,w)<-1e-6) continue;
      const px=u*tri[0].x+v*tri[1].x+w*tri[2].x, py=u*tri[0].y+v*tri[1].y+w*tri[2].y;
      return probe(scene.graph,px,py);
    }
    return null;
  }
  function probe(g,x,y) {
    if(!Number.isFinite(x)||!Number.isFinite(y)||x<g.xmin||x>g.xmax||y<g.ymin||y>g.ymax) return null;
    const value=g.run(x,y);
    return value ? {x,y,z:value.z} : null;
  }
  const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
  function svg(s, marker=null) {
    const g=s.graph, n=(v)=>v.toFixed(2), xy=p=>p.slice(0,2).map(n).join(',');
    const el=(x,y,value,fill,size=16)=>'<text x="'+n(x)+'" y="'+n(y)+'" fill="'+fill+'" font-size="'+size+'">'+escape(value)+'</text>';
    const parts=['<svg xmlns="http://www.w3.org/2000/svg" width="'+WIDTH+'" height="'+HEIGHT+'" viewBox="0 0 '+WIDTH+' '+HEIGHT+'">',
      '<title>'+escape('Kayock 3D Surface · z = '+g.equation)+'</title>',
      '<rect width="100%" height="100%" fill="'+THEMES.background+'"/>',
      '<g font-family="system-ui, sans-serif">',
      el(24,36,'KAYOCK / 3D SURFACE',THEMES.ink,21),
      el(24,61,'z = '+g.equation,THEMES.y,Math.min(17,1480/(g.equation.length+4))),
      el(24,HEIGHT-48,'x ['+fmt(g.xmin)+', '+fmt(g.xmax)+']   ·   y ['+fmt(g.ymin)+', '+fmt(g.ymax)+']',THEMES.muted,14),
      el(24,HEIGHT-27,'Sampled z range ['+fmt(g.min)+', '+fmt(g.max)+']   ·   '+g.mode.toUpperCase()+'   ·   axes scaled independently',THEMES.muted,14)];
    parts.push('<defs><clipPath id="plot"><rect x="8" y="73" width="944" height="516"/></clipPath></defs><g clip-path="url(#plot)">');
    for(const line of s.lines) parts.push('<polyline points="'+xy(line.a)+' '+xy(line.b)+'" fill="none" stroke="'+line.stroke+'" stroke-width="'+line.width+'"/>');
    for(const face of s.faces) parts.push('<polygon points="'+face.pos.map(xy).join(' ')+'" fill="'+face.fill+'" stroke="'+(s.wire?THEMES.background:face.fill)+'" stroke-width="'+'.55'+'"/>');
    for(const label of s.labels) parts.push(el(label.at[0],label.at[1],label.text,label.fill,16));
    for(const item of s.overlay) parts.push('<circle cx="'+n(item.at[0])+'" cy="'+n(item.at[1])+'" r="6" stroke="'+THEMES.background+'" stroke-width="2" fill="#fff"/>');
    parts.push('</g>');
    if(marker) parts.push(el(24,HEIGHT-9,'Probe · x '+fmt(marker.x)+' · y '+fmt(marker.y)+' · z '+fmt(marker.z),THEMES.ink,13));
    parts.push('</g></svg>');
    return parts.join('\n');
  }
  return {WIDTH,HEIGHT,VIEW,THEMES,validated,mesh,projection,scene,probe,hit,fmt,svg};
}));
