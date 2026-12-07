'use strict';
(function(root,factory) {
  if(typeof module==='object') module.exports=factory(require('./calculator.js'));
  else root.kayockLayers=factory(root.calc);
}(typeof self!=='undefined'?self:this,function(calc) {
  const COLORS=Object.freeze(['#64ddc3','#ffc577','#96adff','#ff93bd']);
  const DEFAULT=Object.freeze({xmin:-5,xmax:5,ymin:-4,ymax:8});
  const N=800;
  const LIMIT=48;
  const fmt=x=>x===0?'0':Number(x.toPrecision(8)).toString();

  function bounds(v) {
    for(const key of ['xmin','xmax','ymin','ymax']) if(!Number.isFinite(v[key])||Math.abs(v[key])>1e9)
      throw new Error('Use finite axis bounds between −1 billion and +1 billion.');
    if(v.xmax-v.xmin<1e-9||v.ymax-v.ymin<1e-9)
      throw new Error('Each axis needs a maximum greater than its minimum (at least 0.000000001 apart).');
    return {xmin:v.xmin,xmax:v.xmax,ymin:v.ymin,ymax:v.ymax};
  }
  function scaleAt(v,factor,x,y) {
    return bounds({xmin:x+(v.xmin-x)*factor,xmax:x+(v.xmax-x)*factor,
                   ymin:y+(v.ymin-y)*factor,ymax:y+(v.ymax-y)*factor});
  }
  function shift(v,x,y) {
    return bounds({xmin:v.xmin+x,xmax:v.xmax+x,ymin:v.ymin+y,ymax:v.ymax+y});
  }
  function point(run,x) {
    const value=run(x,0);
    return value ? {x,y:value.z,region:value.region} : null;
  }
  function joined(a,m,b) {
    if(!a||!m||!b||a.region!==m.region||m.region!==b.region) return false;
    const k=Math.max(Math.abs(a.y),Math.abs(m.y),Math.abs(b.y));
    if(!k) return true;
    const l=a.y/k, c=m.y/k, r=b.y/k;
    const outside=Math.max(0,c-Math.max(l,r),Math.min(l,r)-c);
    return outside<=0.48+1.4*Math.abs(l-r);  // likely jump, not a proof
  }
  function evaluateLayer(spec,index,xs,mode) {
    const name=String.fromCharCode(65+index), expr=spec.expr.trim();
    if(!spec.visible||!expr) return null;
    const out={name,expr,index,color:COLORS[index]};
    let run;
    try { run=calc.compileSurface(expr,mode,['x']); }
    catch(error) { return {...out,error:error.message}; }
    const samples=xs.map(x=>point(run,x)), segments=[];
    let path=[];
    const safe=Array(N).fill(false);
    for(let i=0;i<N;i++) {
      const a=samples[i], b=samples[i+1];
      const m=a&&b ? point(run,(a.x+b.x)/2) : null;
      if(joined(a,m,b)) {
        if(!path.length) path.push(a);
        path.push(b);
        safe[i]=true;
      } else if(path.length) { segments.push(path); path=[]; }
    }
    if(path.length) segments.push(path);
    return {...out,run,samples,safe,segments};
  }
  function compare(a,b) { return a.y===b.y?0:a.y<b.y?-1:1; }
  function pairAt(a,b,x,regions=null) {
    const ap=point(a.run,x),bp=point(b.run,x);
    if(!ap||!bp||regions&&(ap.region!==regions[0]||bp.region!==regions[1])) return null;
    return {x,a:ap,b:bp,sign:compare(ap,bp)};
  }
  function refine(a,b,left,lo,hi) {
    const regions=[left.a.region,left.b.region];
    let winner=null;
    for(let i=0;i<45;i++) {
      const mid=(lo+hi)/2, check=pairAt(a,b,mid,regions);
      if(!check) return null;
      winner=check;
      if(!check.sign||mid===lo||mid===hi) break;
      if(check.sign===left.sign) lo=mid;
      else hi=mid;
    }
    return winner;
  }
  function crossingPairs(layers,v) {
    const roots=[], overlaps=[], valid=layers.filter(s=>!s.error);
    let capped=false;
    for(let i=0;i<valid.length;i++) for(let j=i+1;j<valid.length;j++) {
      const a=valid[i],b=valid[j];
      const pairs=a.samples.map((p,k)=>p&&b.samples[k]?compare(p,b.samples[k]):null);
      const sampled=pairs.filter(p=>p!==null);
      if(sampled.length>1&&sampled.every(p=>p===0)) {overlaps.push(a.name+' / '+b.name);continue;}
      const found=[];
      function keep(hit) {
        if(!hit) return;
        const y=hit.a.y/2+hit.b.y/2, scale=Math.max(1,Math.abs(hit.a.y),Math.abs(hit.b.y));
        if(Math.abs(hit.a.y/scale-hit.b.y/scale)>2e-9||y<v.ymin||y>v.ymax) return;
        const window=v.xmax-v.xmin, tol=Math.max(window*1e-10,Number.EPSILON*Math.abs(hit.x)*4);
        if(found.some(p=>Math.abs(p.x-hit.x)<=tol)) return;
        if(found.length>=LIMIT) {capped=true;return;}
        found.push({x:hit.x,y,first:a.name,second:b.name,a:hit.a.y,b:hit.b.y});
      }
      for(let k=0;k<=N;k++) {
        if(pairs[k]===0&&pairs[k-1]!==0&&pairs[k+1]!==0&&(a.safe[k-1]&&b.safe[k-1]||a.safe[k]&&b.safe[k]))
          keep(pairAt(a,b,a.samples[k].x));
        if(k>=N||!a.safe[k]||!b.safe[k]||!pairs[k]||!pairs[k+1]||pairs[k]===pairs[k+1]) continue;
        const lo=a.samples[k].x, hi=a.samples[k+1].x;
        keep(refine(a,b,{a:a.samples[k],b:b.samples[k],sign:pairs[k]},lo,hi));
      }
      roots.push(...found);
    }
    roots.sort((a,b)=>a.x-b.x||a.y-b.y||a.first.localeCompare(b.first));
    if(roots.length>LIMIT) capped=true;
    return {roots:roots.slice(0,LIMIT),overlaps,capped};
  }
  function graph(specs,raw,mode='rad') {
    const v=bounds(raw);
    if(!Array.isArray(specs)||specs.length>COLORS.length) throw new Error('Use up to four layers.');
    const xs=Array.from({length:N+1},(_,i)=>v.xmin+(v.xmax-v.xmin)*i/N);
    const layers=specs.map((l,i)=>evaluateLayer(l,i,xs,mode)).filter(Boolean);
    return {v,layers,...crossingPairs(layers,v)};
  }
  function ticks(lo,hi,target=7) {
    const raw=(hi-lo)/target, unit=10**Math.floor(Math.log10(raw));
    const step=([1,2,5,10].find(x=>x*unit>=raw)||10)*unit, start=Math.ceil(lo/step);
    const out=[];
    for(let i=0;i<20;i++) {
      const x=(start+i)*step;
      if(x>hi) break;
      if(x>=lo) out.push(x===0?0:x);
    }
    return out;
  }
  function nearest(roots,project,x,y,r=15) {
    let best=null, distance=r;
    for(const item of roots) {
      const p=project(item.x,item.y), d=Math.hypot(x-p[0],y-p[1]);
      if(d<distance) {best=item;distance=d;}
    }
    return best;
  }
  return {COLORS,DEFAULT,bounds,scaleAt,shift,graph,ticks,nearest,fmt};
}));
