'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const L=require('./layers');
const area=L.DEFAULT;
const graph=(eq,view=area,mode='rad')=>L.graph(eq.map(e=>typeof e==='string'?{expr:e,visible:true}:e),view,mode);
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,a+' should equal '+b);

test('parabola and line have two distinct checked crossings at ±2',()=>{
  const {roots}=graph(['x^2','4']);
  assert.equal(roots.length,2);
  close(roots[0].x,-2);close(roots[1].x,2);
  for(const r of roots) { close(r.y,4);close(r.a,r.b);assert.equal(r.first+r.second,'AB'); }
});
test('off-grid crossing is refined beyond sample spacing',()=>{
  const [r]=graph(['2*x+0.3','0.37242']).roots;
  close(r.x,.03621);close(r.y,.37242);
});
test('a sampled crossing is not counted twice',()=>{
  const g=graph(['x','0']);
  assert.equal(g.roots.length,1);assert.equal(g.roots[0].x,0);
});
test('out-of-view y crossings do not produce clickable markers',()=>{
  const {roots}=graph(['x^2','4'],{...area,ymax:3});
  assert.deepEqual(roots,[]);
});
test('hidden and empty layers do not produce ghosts',()=>{
  const g=graph(['x^2',{expr:'4',visible:false},'', '5']);
  assert.deepEqual(g.layers.map(r=>r.name),['A','D']);
  assert.ok(g.roots.every(r=>r.second==='D'));
});
test('invalid layer is isolated and y is not an independent 2D variable',()=>{
  const g=graph(['x','0','sin(y)','unknown(x)']);
  assert.equal(g.roots.length,1);assert.equal(g.layers.length,4);
  assert.match(g.layers[2].error,/only variable/);
  assert.match(g.layers[3].error,/unknown/);
});
test('unrelated layers retain their colors and math when a layer is removed',()=>{
  const g=graph([{expr:'7',visible:false},'x','0']);
  assert.equal(g.layers[0].color,L.COLORS[1]);
  assert.equal(g.roots[0].first,'B');
});
test('reciprocal pole creates no false intersection or bridge',()=>{
  const g=graph(['1/(x-0.137)','0']);
  assert.equal(g.roots.length,0);assert.equal(g.layers[0].segments.length,2);
  assert.ok(g.layers[0].segments.every(s=>!(s[0].x<.137&&s.at(-1).x>.137)));
});
test('off-grid even reciprocal power and a tangent pole do not create roots',()=>{
  assert.equal(graph(['1/(x-.137)^2','0']).roots.length,0);
  assert.equal(graph(['tan(x)','0'],{xmin:1,xmax:2,ymin:-60,ymax:60}).roots.length,0);
});
test('sqrt domain remains blank outside its real domain',()=>{
  const g=graph(['sqrt(x)','1']);
  assert.equal(g.roots.length,1);close(g.roots[0].x,1);
  assert.ok(g.layers[0].segments.flat().every(p=>p.x>=0));
});
test('coincident samples report overlap rather than hundreds of dots',()=>{
  const g=graph(['x+1','1+x','0']);
  assert.deepEqual(g.overlaps,['A / B']);assert.equal(g.roots.length,2);
});
test('unproven tangencies may be omitted; near-misses are never asserted as roots',()=>{
  assert.equal(graph(['(x-.123)^2+1e-6','0']).roots.length,0);
});
test('angle mode changes the crossings',()=>{
  const g=graph(['sin(x)','0'],{xmin:130,xmax:230,ymin:-1,ymax:1},'deg');
  assert.equal(g.roots.length,1);close(g.roots[0].x,180);
});
test('view controls, click target selection, and graph range validation',()=>{
  assert.deepEqual(L.shift(area,1,2),{xmin:-4,xmax:6,ymin:-2,ymax:10});
  assert.deepEqual(L.scaleAt(area,.5,0,2),{xmin:-2.5,xmax:2.5,ymin:-1,ymax:5});
  assert.throws(()=>L.bounds({...area,ymax:-4}),/greater/);
  assert.throws(()=>graph(['1','2','3','4','5']),/four/);
  const roots=graph(['x^2','4']).roots;
  assert.equal(L.nearest(roots,(x,y)=>[10*x,10*y],22,41).x,2);
  assert.equal(L.nearest(roots,(x,y)=>[10*x,10*y],60,60),null);
});
