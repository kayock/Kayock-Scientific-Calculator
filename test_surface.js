'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const C=require('./calculator.js'), S=require('./surface.js');
const window2={xmin:-1,xmax:1,ymin:-1,ymax:1,steps:24};
const close=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b);

test('surface grammar reuses calculator precedence, functions and x/y variables',()=>{
  close(C.compileSurface('sin(π / 2) × (x^2 - y)')(3,4).z,5);
  close(C.compileSurface('-x^2 + 2^3^2')(3,0).z,503);
  assert.throws(()=>C.evaluate('x+1','rad'),/unknown name/);
});
test('degree and radian plots are independent',()=>{
  close(C.compileSurface('sin(x)+cos(y)','deg')(90,180).z,0);
  close(C.compileSurface('sin(x)+cos(y)','rad')(Math.PI/2,0).z,2);
});
test('unknown calls, property access, statements and excess input are rejected',()=>{
  for(const source of ['pow(x,y)','x.constructor','x;1','x=3','window','sin(x,y)','x+'.repeat(81),'']) {
    assert.throws(()=>C.compileSurface(source),source);
  }
});
test('numerical domain and mesh size are bounded',()=>{
  for(const patch of [{xmin:1},{xmax:Infinity},{ymax:1e12},{steps:1000},{ymin:0,ymax:1e-13}]) {
    assert.throws(()=>S.mesh('x+y',{...window2,...patch}));
  }
});
test('plane is continuous and sampled range is correct',()=>{
  const g=S.mesh('x+2*y',window2);
  assert.equal(g.accepted,49*49);
  assert.equal(g.omitted.length,0);
  assert.equal(g.triangles.length,24*24*8);
  assert.deepEqual([g.min,g.max],[-3,3]);
});
test('smooth squared denominator has no false pole on an axis',()=>{
  const g=S.mesh('1/(1+x^2+y^2)',window2);
  assert.equal(g.omitted.length,0);
  assert.equal(g.max,1);
});
test('positive-base variable power has no false gap across exponent zero',()=>{
  assert.equal(S.mesh('(x+2)^y',window2).omitted.length,0);
});
test('constant and enormous finite surfaces stay projectable',()=>{
  for(const formula of ['4','1e300*x']) {
    const g=S.mesh(formula,window2), s=S.scene(g);
    assert.ok(s.faces.every(f=>f.pos.flat().every(Number.isFinite)));
    assert.ok(!S.svg(s).includes('NaN'));
  }
});
test('outside sqrt domain is genuinely empty while defined cells remain',()=>{
  const g=S.mesh('sqrt(x)',window2);
  assert.ok(g.invalid>0&&g.triangles.length>0);
  assert.ok(g.triangles.flat().every(p=>p.x>=0));
  assert.equal(S.probe(g,-.25,0),null);
  close(S.probe(g,.25,0).z,.5);
});
test('all undefined surfaces are reported, not drawn',()=>{
  assert.throws(()=>S.mesh('sqrt(-1)',window2),/No finite/);
});
test('off-grid reciprocal and squared poles leave open gaps',()=>{
  for(const expr of ['1/(x-.137)','1/(x-.137)^2','1/((x-.137)^2*(y+2))','(x-.137)^(-2)']) {
    const g=S.mesh(expr,window2);
    assert.ok(g.uncertain>=24,expr);
    assert.ok(!g.triangles.some(t=>t.some(p=>p.x<.137)&&t.some(p=>p.x>.137)),expr);
  }
});
test('tangent poles split faces even when not aligned to mesh samples',()=>{
  const g=S.mesh('tan(x)',{...window2,xmin:1,xmax:2});
  assert.ok(g.uncertain>0);
  assert.ok(!g.triangles.some(t=>t.some(p=>p.x<Math.PI/2)&&t.some(p=>p.x>Math.PI/2)));
  assert.equal(S.probe(g,Math.PI/2,0),null);
});
test('clicking a projected plane recovers x/y and evaluates z',()=>{
  const g=S.mesh('x/2+y/3',window2);
  for(const view of [S.VIEW,{yaw:.7,tilt:.7,zoom:.8}]) {
    const s=S.scene(g,view), x=.2,y=-.3,z=x/2+y/3;
    const screen=s.project(x,y,g.height(z));
    const got=S.hit(s,screen[0],screen[1]);
    close(got.x,x); close(got.y,y); close(got.z,z);
    assert.equal(S.hit(s,-500,-500),null);
  }
});
test('manual probe does not extrapolate outside the chosen window',()=>{
  const g=S.mesh('x^2+y^2',window2);
  assert.equal(S.probe(g,2,0),null);
  close(S.probe(g,.4,.2).z,.2);
});
test('SVG includes equation, x/y/z, bounds, sampled range and probe',()=>{
  const g=S.mesh('sin(x)',window2,'deg'), marker=S.probe(g,0,0), s=S.scene(g,S.VIEW,marker,true);
  const xml=S.svg(s,marker);
  for(const key of ['z = sin(x)','>x</text>','>y</text>','>z</text>','Sampled z range','DEG','Probe','<polygon','<circle']) assert.ok(xml.includes(key),key);
  const escaped=S.svg({...s,graph:{...g,equation:'<script>&'}});
  assert.ok(!escaped.includes('<script>'));
  assert.ok(escaped.includes('&lt;script&gt;&amp;'));
});
