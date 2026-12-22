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
  assert.deepEqual(I.convert(pixels,'all',128),[[[-1,-1]],[[0,-1]],[[-1,0]]]);
  assert.deepEqual(I.convert(pixels,'all',128,2),[[],[],[[-1,-1],[0,-1],[-1,0]]]);
});
test('white and black backgrounds can both be filtered from an image',()=>{
  const line=(a,b)=>({width:3,height:1,data:[a,a,a,255,b,b,b,255,a,a,a,255]});
  const dark=line(255,0),light=line(0,255);
  assert.deepEqual(I.convert(dark,'dark',128),[[],[[0,0]],[]]);
  assert.deepEqual(I.convert(light,'light',128),[[[0,0]],[],[]]);
  assert.deepEqual(I.convert(line(255,255),'dark',100),[[],[],[]]);
});

const art=require('../js/pixel-art.js');
const M=require('../js/morph.js');
function boardOf(sprite,limit=128){
  return M.layers(sprite,limit).map(points=>new Set(points.map(p=>E.key(...p))));
}
test('static file headers allow the five formats and reject unsupported content',()=>{
  for(const [header,expected] of [
    ['\x89PNG\r\n\x1a\n','PNG'],['GIF87a','GIF'],['GIF89a','GIF'],['BM','BMP'],
    ['\xff\xd8\xff','JPEG'],['RIFF1234WEBP','WebP'],['RIFF1234WAVE',null],['<svg>',null],['',null]
  ])assert.equal(I.format(Buffer.from(header,'latin1')),expected);
});
test('original sizes through 128 are pixel exact, including rectangular art and alpha cutoffs',()=>{
  for(const n of [16,32,64,97,128]){
    const image={width:n,height:n-3,data:new Uint8ClampedArray(n*(n-3)*4)};
    image.data.set([255,0,0,127,0,255,0,128]);
    image.data.set([0,0,255,255],image.data.length-4);
    const info=I.measure([image],128);
    assert.equal(info.scale,1);
    assert.equal(I.resample(image,info.width,info.height),image);
    const layers=I.compose([image],info,'all',128,-1);
    assert.deepEqual(layers.map(l=>l.length),[1,1,0]);
    assert.deepEqual(layers[0][0],[1-Math.floor(n/2),-Math.floor((n-3)/2)]);
  }
  const large=I.measure([{width:320,height:200}],128);
  assert.deepEqual([large.width,large.height],[128,80]);
  assert.equal(I.measure([null,null,null],128).native,0);
});
test('separate layers center differently sized pictures without stretching or losing overlaps',()=>{
  const centered=(width,height)=>{
    const data=new Uint8ClampedArray(width*height*4);
    data.set([91,239,198,255],4*(Math.floor(width/2)+width*Math.floor(height/2)));
    return {width,height,data};
  };
  const pics=[centered(16,16),centered(32,64),centered(3,5)];
  const info=I.measure(pics,128);
  assert.deepEqual([info.width,info.height],[32,64]);
  assert.deepEqual(I.compose(pics,info,'all',128,'slots'),[[[0,0]],[[0,0]],[[0,0]]]);
  assert.deepEqual(I.compose([null,pics[1],null],info,'all',128,'slots'),[[],[[0,0]],[]]);
});
test('nearest-neighbor resizing keeps pixel art edges and distinct colors',()=>{
  const pic={width:2,height:1,data:Uint8ClampedArray.from([91,239,198,255,255,181,104,255])};
  const layers=I.compose([pic],I.measure([pic],128,16),'all',128,-1);
  assert.deepEqual(layers.map(layer=>layer.length),[64,0,64]);
  assert.ok(layers[0].every(([x])=>x<0)&&layers[2].every(([x])=>x>=0));
});
test('eight distinct static presets have three populated layers in both grid modes',()=>{
  assert.equal(art.sprites.length,8);
  assert.equal(new Set(art.sprites.map(p=>p.name)).size,8);
  for(const s of art.sprites){
    assert.equal(s.data.length,s.width*s.height*4);
    for(const limit of [128,13]){
      for(const plane of boardOf(s,limit)){
        assert.ok(plane.size>0);
        for(const p of plane)assert.ok(E.xy(p).every(x=>Math.abs(x)<=Math.floor(limit/2)));
      }
    }
  }
  assert.deepEqual(boardOf(art.sprites[1]).map(p=>p.size),[64,62,39]);
});
test('every preset morph reaches exact endpoints and reverses through the same midpoint',()=>{
  for(const limit of [128,13]){
    for(const [i,a] of art.sprites.entries())for(const b of art.sprites.slice(i+1)){
      const path=M.plan(a,b,limit),back=M.plan(b,a,limit);
      assert.deepEqual(M.frame(path,0),boardOf(a,limit));
      assert.deepEqual(M.frame(path,1),boardOf(b,limit));
      assert.deepEqual(M.frame(path,.5),M.frame(back,.5));
      assert.deepEqual(M.frame(path,.25),M.frame(back,.75));
      assert.deepEqual(M.frame(path,0),M.frame(back,1));
    }
  }
});
test('the flower and butterfly midpoint is a reproducible, editable generation zero',()=>{
  const [flower,butterfly]=art.sprites;
  const path=M.plan(flower,butterfly);
  const seed=M.frame(path,.5);
  assert.deepEqual(seed.map(s=>s.size),[47,155,102]);
  assert.notDeepEqual(seed,boardOf(flower));
  assert.notDeepEqual(seed,boardOf(butterfly));
  const {opts}=setup('blank');
  const initial=E.initial(seed,opts);
  const first=E.advance(initial,opts);
  assert.deepEqual(first.layers.map(l=>l.living.size),[48,155,102]);
  const timeline=new Timeline(initial,opts);
  timeline.advanceTo(20);
  const replay=new Timeline(E.initial(M.frame(path,.5),opts),opts);
  replay.advanceTo(20);
  assert.deepEqual(replay.current,timeline.current);
  assert.deepEqual(M.frame(path,.5),seed);
  assert.equal(initial.tick,0);
});

test('both independent recordings reproduce every actual tick, in opposite directions',()=>{
  const [a,b]=art.sprites;
  const {opts}=setup('blank');
  const path=M.plan(a,b);
  let first=E.initial(boardOf(a),opts),last=E.initial(boardOf(b),opts);
  for(let k=0;k<=100;k++){
    const f=M.sample(path,k/100),r=M.sample(path,(100-k)/100);
    assert.equal(f.firstTick,k);assert.equal(f.lastTick,100-k);
    assert.deepEqual(f.left,first.layers.map(l=>l.living));
    assert.deepEqual(r.right,last.layers.map(l=>l.living));
    for(const [i,board] of f.boards.entries())for(const p of board){
      assert.ok(E.xy(p).every(Number.isInteger));
      assert.ok(f.left[i].has(p)||f.right[i].has(p));
      const alpha=(f.left[i].has(p)?100-k:0)+(f.right[i].has(p)?k:0);
      assert.equal(f.alphas[i].get(p),alpha/100);
    }
    first=E.advance(first,opts);last=E.advance(last,opts);
  }
  const v=M.sample(path,.5);
  assert.deepEqual(v.left.map(l=>l.size),[23,52,66]);
  assert.deepEqual(v.right.map(l=>l.size),[24,116,45]);
  assert.deepEqual(M.composite(v),M.composite(M.sample(M.plan(b,a),.5)));
});
test('timeline respects the actual editor clocks, interactions and boundaries',()=>{
  for(const name of ['classic','blank']){
    const {opts}=setup(name);
    opts.periods=[3,1,2];
    for(const mode of ['feedback','isolated','chain']){
      opts.mode=mode;
      const a=art.sprites[5],b=art.sprites[6],limit=opts.size||128;
      const path=M.plan(a,b,limit,{options:opts,ticks:24});
      let expected=E.initial(boardOf(a,limit),opts);
      for(let i=0;i<=24;i++){
        assert.deepEqual(path.left[i],expected.layers.map(l=>l.living));
        expected=E.advance(expected,opts);
      }
    }
  }
});
test('optional same-channel links change survival symmetrically and retain both seeds',()=>{
  const [a,b]=art.sprites;
  const linked=M.plan(a,b,128,{linked:true}),back=M.plan(b,a,128,{linked:true});
  const normal=M.plan(a,b);
  assert.notDeepEqual(linked.left[50],normal.left[50]);
  assert.notDeepEqual(linked.right[50],normal.right[50]);
  assert.deepEqual(linked.left,back.right);assert.deepEqual(linked.right,back.left);
  assert.deepEqual(M.frame(linked,0),boardOf(a));
  assert.deepEqual(M.frame(linked,1),boardOf(b));
  for(const t of [.123,.25,.5,.845]){
    assert.deepEqual(M.composite(M.sample(linked,t)),M.composite(M.sample(back,1-t)));
  }
});
const O=require('../js/objects.js');
test('MVO storage preserves overlapping channels, drawings, and preset imports',()=>{
  const item=O.object(' My shape ',[[[1,1],[1,1]],[[1,1]],[[1,1]]]);
  assert.equal(item.name,'My shape');
  const keys=new Map([['life-planes.mvo.v1.abc',JSON.stringify(item)],['other','{}'],['life-planes.mvo.v1.bad','{']]);
  const library=O.list({length:keys.size,key:i=>[...keys.keys()][i],getItem:k=>keys.get(k)});
  assert.equal(library.length,1);
  const a=library[0];
  const b=O.object('Flower copy',M.layers(art.sprites[0]));
  const path=M.plan(a,b,128,{ticks:12});
  assert.deepEqual(M.frame(path,0),[new Set(['1,1']),new Set(['1,1']),new Set(['1,1'])]);
  assert.deepEqual(M.frame(path,1),boardOf(art.sprites[0]));
  assert.ok(path.left[1][0].size===0);
  assert.equal(M.composite(M.sample(path,0)).get('1,1'),'rgba(255,255,255,1)');
  assert.equal(O.fits(b,13),false);
  assert.throws(()=>M.plan(a,b,13),/unbounded/);
  const copy=O.object('Distant',[[[1000,1]],[[1002,2]],[[1004,3]]]);
  assert.deepEqual(copy.planes,[[[-2,1]],[[0,2]],[[2,3]]]);
});
test('missing MVO colors, oversize and invalid coordinates fail before saving',()=>{
  const one=[[0,0]];
  assert.throws(()=>O.object('Art',[one,[],one]),/violet/);
  assert.throws(()=>O.object('Art',[one,one,[[128,0]]]),/128/);
  assert.throws(()=>O.object('Art',[one,one,[[1.5,1]]]),/whole/);
  assert.throws(()=>O.object(' ',[one,one,one]),/name/);
});
test('empty histories stay empty and reversing a real recording recovers the end',()=>{
  const tiny=O.object('3 cells',[[[0,0]],[[1,1]],[[2,2]]]);
  const path=M.plan(tiny,tiny,128,{ticks:24});
  assert.deepEqual(path.left[2].map(s=>s.size),[0,0,1]); // Orange waits until tick 3.
  for(const t of [.13,.3,.5,.8])assert.deepEqual(M.frame(path,t),[new Set(),new Set(),new Set()]);
  assert.deepEqual(M.frame(path,1),boardOf(tiny));
});

test('opposing clocks remain complementary and symmetric on rounding boundaries',()=>{
  const [a,b]=art.sprites;
  for(const ticks of [12,24,50,100]){
    const path=M.plan(a,b,128,{ticks});
    for(let n=0;n<=1000;n+=5){
      const t=n/1000,frame=M.sample(path,t);
      assert.equal(frame.firstTick+frame.lastTick,ticks);
      assert.equal(frame.firstTick,M.sample(path,1-t).lastTick);
    }
  }
});

test('an isolated cell can survive with both a loop and an object neighbor',()=>{
  const {opts}=setup('blank');
  const here=new Set(['0,0']),initial=E.initial([here,new Set(),here],opts);
  assert.equal(E.advance(initial,opts).layers[0].living.size,0);
  const run=E.advanceChunks(initial,opts,[here,new Set(),new Set()]);
  let r;
  do{r=run.next()}while(!r.done);
  assert.deepEqual(r.value.layers[0].living,here);
});

const {Documents}=require('../js/documents.js');
test('image tabs have distinct names and retain separate timelines, settings and undo stacks',()=>{
  const tabs=new Documents(),a=tabs.create('Flower'),b=tabs.create('Flower');
  assert.equal(b.name,'Flower (2)');assert.notEqual(a.id,b.id);
  const {opts}=setup('blank');
  const f=boardOf(art.sprites[0]),g=boardOf(art.sprites[1]);
  a.state={seeds:f,timeline:new Timeline(E.initial(f,opts),opts),undoStack:[f]};
  a.state.timeline.advanceTo(5);
  a.settings[1]={ticks:12};
  tabs.active=b;
  const other=E.initial(g,opts);
  const [current,earlier]=tabs.sources(other);
  assert.deepEqual(boardOf(current),g);
  assert.deepEqual(boardOf(earlier),a.state.timeline.current.layers.map(l=>l.living));
  current.planes[0].length=0;
  assert.equal(other.layers[0].living.size,64);
  assert.equal(b.settings[1],undefined);
  tabs.close(a);assert.equal(tabs.active,b);
  assert.equal(tabs.reopen(),a);
  assert.equal(a.state.timeline.current.tick,5);assert.deepEqual(a.state.undoStack,[f]);
  tabs.close(b);assert.equal(tabs.active,a);
  tabs.close(a);assert.equal(tabs.items.length,1);
});
test('closing, duplicating and reopening an image keeps three distinct tab names',()=>{
  const tabs=new Documents();
  tabs.active=tabs.create('Blank');
  tabs.close(tabs.create('Art'));
  tabs.create('Art');tabs.reopen();
  assert.deepEqual(tabs.items.map(t=>t.name),['Blank','Art (2)','Art']);
});
test('layer-only previews and application keep every other channel at its original sites',()=>{
  const [a,b,c]=art.sprites;
  const base=boardOf(c),copy=boardOf(c);
  for(const linked of [true,false]){
    const path=M.plan(a,b,128,{ticks:12,linked});
    for(let k=0;k<3;k++)for(const t of [0,.25,.5,.75,1]){
      const single=M.sample(path,t,k,base),all=M.sample(path,t);
      for(let i=0;i<3;i++){
        assert.deepEqual(single.boards[i],i===k?all.boards[i]:base[i]);
        if(i!==k)assert.ok([...single.alphas[i].values()].every(w=>w===1));
      }
      single.boards[k].clear();
      assert.deepEqual(base,copy);
    }
  }
});
test('a one-color tab morphs without inventing the two missing colors',()=>{
  const one={tab:true,planes:[[],[[0,0],[1,0],[2,0]],[]]};
  const to={tab:true,planes:[[],[[1,1],[2,1],[1,2],[2,2]],[]]};
  const path=M.plan(one,to,128,{ticks:12});
  assert.deepEqual(M.frame(path,0),boardOf(one));
  assert.deepEqual(M.frame(path,1),boardOf(to));
  assert.deepEqual(M.frame(path,.5).map(s=>s.size),[0,6,0]);
  assert.throws(()=>M.plan({...one,tab:false},to),/mint, violet and orange/);
});

test('renaming any tab preserves its identity, edits, settings and selection',()=>{
  const docs=new Documents(),a=docs.create('Untitled'),b=docs.create('Butterfly.png');
  docs.active=a;
  const {opts}=setup('blank');
  const frame=E.initial(boardOf(art.sprites[1]),opts);
  b.state={timeline:new Timeline(frame,opts),undoStack:[frame]};
  b.settings[1]={from:b.id,position:.375};
  const {id,state,settings}=b;
  assert.ok(docs.rename(a,'  First sketch  '));
  assert.equal(a.name,'First sketch');
  assert.ok(docs.rename(b,'Wings'));
  assert.equal(docs.active,a);
  assert.equal(b.id,id);assert.equal(b.state,state);assert.equal(b.settings,settings);
  assert.deepEqual(docs.sources(frame).map(s=>s.name),['First sketch','Wings']);
  docs.close(b);assert.equal(docs.reopen().name,'Wings');
  assert.ok(docs.rename(b,'Second sketch'));
  assert.equal(b.name,'Second sketch');
});
test('tab renames keep blank input unchanged and disambiguate collisions',()=>{
  const docs=new Documents(),a=docs.create('Untitled'),b=docs.create('Flower');
  assert.equal(docs.rename(a,'  '),false);
  assert.equal(a.name,'Untitled');
  assert.equal(docs.rename(a,'Untitled'),false);
  assert.equal(docs.rename(a,'Flower'),true);
  assert.equal(a.name,'Flower (2)');assert.equal(b.name,'Flower');
  assert.equal(docs.create('Flower').name,'Flower (3)');
});

test('midpoint timing reaches a recognizable butterfly at equal weight, with no moved cells',()=>{
  const [flower,butterfly]=art.sprites,path=M.plan(flower,butterfly);
  const mid=M.sample(path,.5,-1,null,'midpoint');
  const even=M.sample(path,.5,-1,null,'linear');
  assert.deepEqual([mid.firstTick,mid.lastTick,mid.firstWeight,mid.lastWeight],[50,1,.5,.5]);
  assert.deepEqual(mid.left,even.left);
  const overlap=view=>view.right.reduce((n,layer,k)=>n+[...layer].filter(p=>path.right[0][k].has(p)).length,0);
  assert.ok(overlap(mid)>=.88*165);
  assert.ok(overlap(even)<.23*165);
  assert.deepEqual(mid.boards.map(b=>b.size),[96,103,100]);
  assert.deepEqual(mid.right,E.advance(E.initial(boardOf(butterfly),setup('blank').opts),setup('blank').opts).layers.map(l=>l.living));
  assert.deepEqual(M.sample(path,.5),even);
});
test('the incoming clock reaches the first tick by halfway in both directions at all lengths',()=>{
  for(const ticks of [12,24,50,100])for(const linked of [true,false]){
    const [a,b]=art.sprites,path=M.plan(a,b,128,{ticks,linked});
    for(const direction of [1,-1]){
      const incoming=direction===1?path.right:path.left;
      const at=t=>M.sample(path,direction===1?t:1-t,-1,null,'midpoint',direction);
      let prev=ticks;
      for(const time of [0,.05,.15,.25,.45,.49,.5,.55,.75,.9,.999,1]){
        const f=at(time),tick=direction===1?f.lastTick:f.firstTick;
        assert.ok(tick<=prev);prev=tick;
        assert.equal(f.parts.reduce((sum,p)=>sum+p.weight,0).toFixed(8),'1.00000000');
        assert.ok(f.parts.every(p=>p.weight>=0));
        if(time===.5)assert.equal(tick,1);
        if(time>.5&&time<1){
          assert.equal(f.settling,true);
          assert.equal(f.parts.at(-1).layers,incoming[0]);
          assert.equal(f.parts[direction===1?1:0].layers,incoming[1]);
        }
      }
      assert.deepEqual(at(0).boards,boardOf(direction===1?a:b));
      assert.deepEqual(at(1).boards,boardOf(direction===1?b:a));
    }
  }
});
test('late changes blend only recorded sites and preserve unselected layers',()=>{
  const [a,b,c]=art.sprites,path=M.plan(a,b),original=boardOf(c);
  const f=M.sample(path,.75,-1,null,'midpoint');
  assert.deepEqual(f.parts.map(p=>p.weight),[.25,.375,.375]);
  for(const k of [0,1,2]){
    for(const [site,alpha] of f.alphas[k]){
      const expected=.25*path.left[75][k].has(site)+.375*path.right[1][k].has(site)+.375*path.right[0][k].has(site);
      assert.ok(expected>0);assert.equal(alpha,expected);
    }
    const single=M.sample(path,.75,k,original,'midpoint');
    single.boards.forEach((board,i)=>assert.deepEqual(board,i===k?f.boards[i]:original[i]));
  }
  assert.deepEqual(M.composite(f),M.composite(M.sample(M.plan(b,a),.25,-1,null,'midpoint',-1)));
});

const lesson=require('../js/about.js');
test('About’s bracket equation matches the engine for every 3 × 3 arrangement',()=>{
  for(let bits=0;bits<512;bits++){
    const board=new Set();
    for(let i=0;i<9;i++)if(bits&(1<<i))board.add(E.key(i%3-1,Math.floor(i/3)-1));
    const center=board.has('0,0');
    const {three,state,two}=lesson.terms(center,board.size-Number(center));
    assert.equal(three+state*two,Number(E.evolve(board).living.has('0,0')));
  }
});
test('About’s master tick advances each agent on its own schedule and shows the whole pattern',()=>{
  for(const edit of [false,true]){
    const trace=lesson.traceAgents(edit);
    assert.equal(trace.length,7);
    for(const [t,frame] of trace.entries()){
      assert.deepEqual(frame.layers.map(l=>l.turns),[t,Math.floor(t/2),Math.floor(t/3)]);
      for(const layer of frame.layers)for(const p of layer.living){
        assert.ok(E.xy(p).every(v=>Math.abs(v)<=2));
      }
    }
    assert.deepEqual(trace[3].layers.map(l=>l.living.size),edit?[3,2,2]:[4,3,5]);
    assert.deepEqual(trace[6].layers.map(l=>l.living.size),edit?[0,1,2]:[4,0,8]);
  }
});

const picker=require('../js/pattern-picker.js');
const viewport=require('../js/viewport.js');
test('pattern previews use the original cells and a fixed window across 16 generations',()=>{
  for(const size of [0,13]){
    const signatures=new Set();
    for(const [name] of picker.choices){
      const {frames,bounds:[x,y,w,h]}=picker.preview(name,size);
      assert.equal(frames.length,17);
      if(name!=='Random'){
        assert.deepEqual(frames[0],E.translate(seed(name,size),0,0,size));
        const signature=[...frames[0]].sort().join('|');
        assert.ok(!signatures.has(signature));signatures.add(signature);
      }
      for(const [index,board] of frames.entries()){
        if(index)assert.deepEqual(board,E.evolve(frames[index-1],size).living);
        for(const p of board){
          const [a,b]=E.xy(p);
          assert.ok(Math.abs(a-x)<= (w-1)/2&&Math.abs(b-y)<= (h-1)/2);
        }
      }
    }
  }
});
test('new presets have distinct motion on both grids',()=>{
  for(const size of [0,13]){
    const frames=name=>picker.preview(name,size).frames;
    const fleet=frames('Fleet'),wave=frames('Wave'),collision=frames('Collision'),acorn=frames('Acorn');
    assert.deepEqual(fleet[4],E.translate(fleet[0],-2,0,size));
    assert.notDeepEqual(wave[1],wave[0]);
    assert.deepEqual(wave[2],wave[0]);
    assert.equal(collision[0].size,10);
    assert.equal(collision[16].size,0);
    assert.equal(acorn[0].size,7);
    assert.ok(acorn[16].size>7);
  }
});
test('100% keeps a fixed scale across small and large starting shapes',()=>{
  for(const [name] of picker.choices){
    const max=Math.max(...[...seed(name)].flatMap(p=>E.xy(p).map(Math.abs)));
    assert.deepEqual(viewport.fit(0,max*2+1,true),{span:33,zoom:1});
  }
  assert.deepEqual(viewport.fit(13,13,true),{span:14,zoom:1});
  assert.ok(viewport.fit(0,3,false).zoom>1);
  const far=viewport.fit(0,2000,false);
  assert.ok(far.span/far.zoom>2000);
  assert.ok(viewport.adjust(far.zoom,viewport.step,far.span)<.1);
});
test('wheel zoom follows distance, ignores zero and limits large scrolls',()=>{
  const {wheel,adjust,step}=viewport;
  assert.equal(wheel(0,0),1);
  assert.ok(Math.abs(wheel(1,0)**100-wheel(100,0))<1e-10);
  assert.equal(wheel(1,1),wheel(16,0));
  assert.ok(wheel(-1000,0)<1.09);
  assert.equal(adjust(adjust(1,step,33),1/step,33),1);
  assert.equal(adjust(1,100,33),3);
  assert.equal(adjust(1,100,14),2);
  assert.equal(adjust(1,.001,33),.1);
});

const editorInput=require('../js/editor-input.js');
function dispatch(target,type,props={},cancelable=true){
  const event=Object.assign(new Event(type,{cancelable}),props);
  target.dispatchEvent(event);
  return event.defaultPrevented;
}
function touchButton(select){
  const button=new EventTarget();
  button.getBoundingClientRect=()=>({left:250,right:294,top:110,bottom:154});
  editorInput.bindLayer(button,select);
  return button;
}
function press(button,type,props={}){
  dispatch(button,type,{pointerType:'touch',pointerId:7,isPrimary:true,button:0,clientX:260,clientY:130,...props});
}
test('the first tap selects each layer without a click, even with noncancelable touchend',()=>{
  const choices=[];
  const layers=['A','B','C'].map(name=>touchButton(()=>choices.push(name)));
  const finger={identifier:3,clientX:260,clientY:130};
  for(const index of [1,2,0]){
    const button=layers[index];
    press(button,'pointerdown');
    dispatch(button,'touchstart',{touches:[finger]});
    press(button,'pointerup',{clientX:264});
    dispatch(button,'touchend',{touches:[],changedTouches:[finger]},false);
    assert.equal(choices.at(-1),'ABC'[index]);
  }
  assert.deepEqual(choices,['B','C','A']);
});
test('one mouse, pen or touch press selects once even if a click follows',()=>{
  for(const pointerType of ['mouse','pen','touch']){
    let changes=0;
    const button=touchButton(()=>changes++);
    for(let n=1;n<=2;n++){
      press(button,'pointerdown',{pointerType});
      press(button,'pointerup',{pointerType});
      assert.equal(changes,n);
      dispatch(button,'click',{detail:n});
      assert.equal(changes,n);
    }
  }
});
test('keyboard and standalone clicks still work after a tap without a click',()=>{
  let changes=0;
  const button=touchButton(()=>changes++);
  dispatch(button,'click',{detail:1});
  press(button,'pointerdown');press(button,'pointerup');
  dispatch(button,'click',{detail:0});
  assert.equal(changes,3);
});
test('canceled presses, swipes, off-button releases and secondary contacts cannot select C',()=>{
  let changes=0;
  const button=touchButton(()=>changes++);
  press(button,'pointerdown');press(button,'pointercancel');press(button,'pointerup');
  press(button,'pointerdown');press(button,'pointerup',{clientX:286});
  press(button,'pointerdown');press(button,'pointerup',{clientX:248});
  press(button,'pointerdown');press(button,'pointerup',{pointerId:9});
  for(const props of [{isPrimary:false},{button:2}]){
    press(button,'pointerdown',props);press(button,'pointerup',props);
  }
  assert.equal(changes,0);
  press(button,'pointerdown');press(button,'pointerup');
  assert.equal(changes,1);
});
test('a stroke ends on finger lift, cancellation, capture loss or window blur, only once',()=>{
  for(const event of ['pointerup','pointercancel','lostpointercapture','blur']){
    const host=new EventTarget();
    let current={id:23},completed=0;
    editorInput.bindStrokeEnd(host,()=>current,()=>{current=null;completed++});
    dispatch(host,'pointercancel',{pointerId:2});
    assert.equal(completed,0);
    dispatch(host,event,{pointerId:23});
    assert.equal(completed,1);
    dispatch(host,'lostpointercapture',{pointerId:23});
    assert.equal(completed,1);
  }
});

test('read-only boards leave scroll and touch events to the browser until editing is restored',()=>{
  let locked=false;
  const edits=[];
  const events=['pointerdown','pointermove','keydown','wheel'];
  const boards=Array.from({length:4},(_,i)=>{
    const canvas=new EventTarget();
    editorInput.bindCanvas(canvas,()=>locked,Object.fromEntries(events.map(type=>[type,e=>{
      edits.push([i,type]);e.preventDefault();
    }])));
    return canvas;
  });
  assert.equal(dispatch(boards[0],'pointerdown',{pointerType:'touch'}),true);
  locked=true;
  for(const canvas of boards){
    for(const type of events){
      assert.equal(dispatch(canvas,type,{pointerType:'touch',key:'x',deltaY:120}),false);
    }
    assert.equal(dispatch(canvas,'wheel',{deltaY:-120}),false);
  }
  assert.deepEqual(edits,[[0,'pointerdown']]);
  locked=false;
  assert.equal(dispatch(boards[3],'pointerdown',{pointerType:'touch'}),true);
  assert.deepEqual(edits.at(-1),[3,'pointerdown']);
});
