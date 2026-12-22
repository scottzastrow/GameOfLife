/*
 * Life Planes — Regression tests for the coupled planes
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/life.js');
const {Timeline,population} = require('../js/timeline.js');
const {seed,setup} = require('../js/patterns.js');

function simulate(name, count, mode, ticks, extra={}) {
  const {boards,opts}=setup(name);
  Object.assign(opts,{count,mode},extra);
  let s=E.initial(boards,opts);
  for(let i=0;i<ticks;i++)s=E.advance(s,opts);
  return s.layers;
}
function counts(...args){return simulate(...args).map(l=>l.living.size)}
test('ten thousand empty ticks keep all three clocks and a rolling history',()=>{
  const {boards,opts}=setup('blank');
  const t=new Timeline(E.initial(boards,opts),opts);
  assert.equal(t.advanceTo(10000),true);
  assert.equal(t.current.tick,10000);
  assert.equal(t.firstTick,9680);
  assert.deepEqual(t.current.layers.map(l=>l.turns),[10000,5000,3333]);
  assert.equal(population(t.current),0);
  assert.throws(()=>t.advanceTo(9679),RangeError);
});
test('a lone cell dies and stays dead as time continues',()=>{
  const {boards,opts}=setup('blank');
  boards[0].add('0,0');
  const t=new Timeline(E.initial(boards,opts),opts);
  t.advanceTo(1);
  assert.equal(population(t.current),0);
  t.advanceTo(800);
  assert.equal(t.current.tick,800);
  assert.equal(population(t.current),0);
});
test('still lifes and oscillators survive a long run, a seek and resuming',()=>{
  const {opts}=setup('blank');
  opts.mode='isolated';
  const t=new Timeline(E.initial([seed('Block'),seed('Blinker'),new Set()],opts),opts);
  t.advanceTo(1000);
  const end=t.current;
  assert.deepEqual(end.layers[0].living,seed('Block'));
  assert.deepEqual(end.layers[1].living,seed('Blinker'));
  t.advanceTo(998);
  assert.notDeepEqual(t.current.layers[1].living,seed('Blinker'));
  t.advanceTo(1001);
  assert.deepEqual(t.current,E.advance(end,opts));
});
test('a large tick can yield or be canceled without publishing half a generation',()=>{
  const {boards,opts}=setup('blank');
  for(let i=0;i<4501;i++)for(const [x,y] of [[0,0],[1,0],[0,1],[1,1]]){
    boards[0].add(E.key(4*i+x,y));
  }
  const start=E.initial(boards,opts);
  const t=new Timeline(start,opts);
  assert.equal(t.advanceTo(1,-Infinity),false);
  assert.equal(t.current,start);
  t.cancel();
  assert.equal(t.pending,null);
  let yields=0;
  while(!t.advanceTo(1,-Infinity)){
    assert.equal(t.current,start);
    assert.ok(++yields<500);
  }
  assert.ok(yields>1);
  assert.equal(population(t.current),18004);
  assert.deepEqual(t.current.layers[0].living,boards[0]);
  assert.equal(t.advanceTo(2),true);
  assert.equal(population(t.current),18004);
});
test('blank opens three independently editable planes at tick zero',()=>{
  const {boards,opts}=setup('blank');
  const frame=E.initial(boards,opts);
  assert.equal(frame.tick,0);
  assert.deepEqual(frame.layers.map(l=>l.living.size),[0,0,0]);
  assert.deepEqual(opts.periods,[1,2,3]);
  assert.equal(opts.mode,'feedback');
  assert.equal(opts.effect,'overlap');
  boards[0].add('0,0');
  assert.deepEqual(boards.map(b=>b.size),[1,0,0]);
  assert.deepEqual(E.advance(frame,opts).layers.map(l=>l.living.size),[0,0,0]);
});
test('one edit to C reaches A at tick one and B at tick two',()=>{
  const {boards,opts}=setup('blank');
  for(const board of boards)for(const cell of seed('Blinker'))board.add(cell);
  let original=E.initial(boards,opts);
  boards[2].delete('1,0');
  let edited=E.initial(boards,opts);
  for(let tick=1;tick<=3;tick++){
    original=E.advance(original,opts);
    edited=E.advance(edited,opts);
    if(tick===1){
      assert.notDeepEqual(original.layers[0].living,edited.layers[0].living);
      assert.deepEqual(original.layers[1].living,edited.layers[1].living);
    }
    if(tick===2)assert.notDeepEqual(original.layers[1].living,edited.layers[1].living);
  }
  assert.deepEqual(original.layers.map(l=>l.living.size),[4,3,5]);
  assert.deepEqual(edited.layers.map(l=>l.living.size),[3,2,2]);
});
test('all local neighborhoods with and without a ninth neighbor',()=>{
  for(let n=0;n<512;n++){
    const board=new Set();
    let count=0;
    for(let b=0;b<9;b++)if(n&(1<<b)){
      const x=b%3-1,y=Math.floor(b/3)-1;
      board.add(E.key(x,y));if(b!==4)count++;
    }
    const live=k=>k===3||(k===2&&Boolean(n&16));
    const classic=E.evolve(board),coupled=E.evolve(board,0,new Set(['0,0']));
    assert.equal(classic.living.has('0,0'),live(count));
    assert.equal(coupled.living.has('0,0'),live(count+1));
    assert.equal(coupled.changed.has('0,0'),live(count)!==live(count+1));
  }
});
test('a single plane follows Life even when feedback was selected',()=>{
  for(const mode of ['isolated','feedback','chain']){
    const b=simulate('contact',1,mode,20);
    assert.equal(b.length,1);
    assert.deepEqual(b[0].living,seed('Blinker'));
  }
});
test('independent clocks update only on due ticks',()=>{
  assert.deepEqual(simulate('orbit',3,'feedback',11).map(l=>l.turns),[11,5,3]);
  assert.deepEqual(simulate('orbit',2,'feedback',11,{periods:[2,5]}).map(l=>l.turns),[5,2]);
});
test('the blinker and two blocks stay independent in isolation',()=>{
  for(const name of ['classic','contact']){
    assert.deepEqual(counts(name,3,'isolated',60),[3,4,4]);
    assert.deepEqual(simulate(name,3,'isolated',60).map(l=>l.living),setup(name).boards);
  }
});
test('unbounded overlap reproduces the first tick and earlier 60-tick run',()=>{
  assert.deepEqual(counts('contact',3,'feedback',1),[5,4,4]);
  assert.deepEqual(counts('contact',3,'feedback',10),[5,4,6]);
  assert.deepEqual(counts('contact',3,'feedback',60),[31,0,16]);
  assert.deepEqual(counts('contact',3,'chain',1),[3,4,4]);
});
test('13 by 13 original birth transfer matches previous checkpoints',()=>{
  assert.deepEqual(counts('classic',3,'chain',60),[3,13,38]);
  assert.deepEqual(counts('classic',3,'feedback',10),[5,16,10]);
  assert.deepEqual(counts('classic',3,'feedback',60),[54,74,71]);
});
test('two planes in feedback see each other, never an inactive plane',()=>{
  const {opts,boards}=setup('contact');opts.count=2;
  assert.deepEqual([E.source(0,opts),E.source(1,opts)],[1,0]);
  const frame=E.initial(boards,opts);
  boards[2]=seed('Random');
  assert.deepEqual(frame,E.initial(boards,opts));
  opts.mode='chain';assert.deepEqual([E.source(0,opts),E.source(1,opts)],[-1,0]);
});
test('queues honor latency and do not forward received cells',()=>{
  const {opts}=setup('classic');
  opts.periods=[1,2,3];opts.mode='chain';
  const initial=E.initial([seed('Blinker'),new Set(),new Set()],opts);
  const one=E.advance(initial,opts),two=E.advance(one,opts);
  assert.equal(initial.layers[1].queued.size,0);
  assert.equal(one.layers[1].living.size,0);
  assert.equal(one.layers[1].queued.size,2);
  assert.equal(two.layers[1].living.size,2);
  assert.equal(two.layers[2].queued.size,0);
  assert.equal(E.advance(two,opts).layers[2].living.size,0);
});
test('only a birth transfer can start a completely empty plane',()=>{
  const {opts}=setup('contact');opts.count=2;opts.mode='chain';
  for (const effect of ['overlap','births']){
    opts.effect=effect;
    let f=E.initial([seed('Blinker'),new Set()],opts);
    for(let j=1;j<=2;j++)f=E.advance(f,opts);
    assert.equal(f.layers[1].living.size,effect==='overlap'?0:2);
  }
});
test('feedback is simultaneous and cannot mutate a saved frame',()=>{
  const {opts,boards}=setup('orbit');opts.periods=[1,1,1];
  const a=E.initial(boards,opts),copy=structuredClone(a);
  const next=E.advance(a,opts);
  const rotated=E.advance(E.initial([boards[1],boards[2],boards[0]],opts),opts);
  assert.deepEqual(a,copy);
  assert.deepEqual(rotated.layers,[next.layers[1],next.layers[2],next.layers[0]]);
});
test('wraparound is optional and gliders travel beyond a finite display',()=>{
  assert.equal(E.key(7,-7,13),'-6,6');assert.equal(E.key(7,-7),'7,-7');
  const far=E.translate(seed('Glider'),1000000,-1000000);
  let b=far;
  for(let i=0;i<400;i++)b=E.evolve(b).living;
  assert.deepEqual(b,E.translate(far,100,100));
});
test('the introduction traces one tick of contact without changing the isolated block',()=>{
  const {boards,opts}=require('../js/patterns.js').singleContact();
  const isolated={...opts,mode:'isolated'};
  let attached=E.initial(boards,opts),alone=E.initial(boards,isolated);
  for(const [t,n] of [4,5,5,3,2,0].entries()){
    assert.equal(attached.layers[0].living.size,t===0?1:0);
    assert.equal(attached.layers[1].living.size,n);
    assert.deepEqual(alone.layers[1].living,boards[1]);
    assert.deepEqual(attached.layers[1].changed,t===1?new Set(['0,0']):new Set());
    attached=E.advance(attached,opts);
    alone=E.advance(alone,isolated);
  }
});

const I=require('../js/image-import.js');
test('image detail preserves aspect ratio and fits the wrapping grid',()=>{
  assert.deepEqual(I.dimensions(23,16,23),[23,16]);
  assert.deepEqual(I.dimensions(1024,512,128),[128,64]);
  assert.deepEqual(I.dimensions(1,1000,13),[1,13]);
  assert.deepEqual(I.dimensions(1000,1,13),[13,1]);
});
test('pixel art maps the three swatches to distinct layers and ignores transparency',()=>{
  const pixels={width:2,height:2,data:[91,239,198,255,181,154,255,255,255,181,104,255,0,0,0,0]};
  assert.equal(I.suggestFilter(pixels),'all');
  assert.deepEqual(I.convert(pixels,'all',128),[[[-1,-1]],[[0,-1]],[[-1,0]]]);
  assert.deepEqual(I.convert(pixels,'all',128,2),[[],[],[[-1,-1],[0,-1],[-1,0]]]);
});
test('white and black backgrounds can both be filtered from an image',()=>{
  const line=(a,b)=>({width:3,height:1,data:[a,a,a,255,b,b,b,255,a,a,a,255]});
  const dark=line(255,0),light=line(0,255);
  assert.equal(I.suggestFilter(dark),'dark');
  assert.equal(I.suggestFilter(light),'light');
  assert.deepEqual(I.convert(dark,'dark',128),[[],[[0,0]],[]]);
  assert.deepEqual(I.convert(light,'light',128),[[[0,0]],[],[]]);
  assert.deepEqual(I.convert(line(255,255),'dark',100),[[],[],[]]);
});
