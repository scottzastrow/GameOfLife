/*
 * Life Planes — Forward and reverse playback of recorded MVO histories
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const E=node?require('./life.js'):root.Planes;
const images=node?require('./image-import.js'):root.LifeImages;
const art=node?require('./pixel-art.js'):root.PixelArt;
const patterns=node?require('./patterns.js'):root.Patterns;

function layers(object,limit=128){
  if(object.planes){
    if(object.planes.some(cells=>cells.some(([x,y])=>E.key(x,y,limit===13?13:0)!==x+','+y)))
      throw new Error('Switch to the unbounded grid to use this object.');
    return object.planes;
  }
  return images.compose([object],images.measure([object],limit),'all',128,-1);
}

// A fixed spatial threshold lets a gradually widening fraction of sites
// receive a whole additional neighbor. Scrubbing never rerolls a decision.
function signal(history,step,ticks){
  const t=step/ticks, strength=4*t*(1-t);
  return history[ticks-step].map(cells=>({
    has(p){
      if(!cells.has(p))return false;
      const [x,y]=E.xy(p);
      const rank=((x*37+y*61)%101+101)%101;
      return (rank+.5)/101<strength;
    }
  }));
}
function* record(object,opts,ticks,other=null){
  const seed=layers(object,opts.size||128).map(pts=>new Set(pts.map(([x,y])=>E.key(x,y))));
  if(seed.length!==3||(!object.tab&&seed.some(board=>!board.size)))throw new Error('Use mint, violet and orange in each object.');
  let state=E.initial(seed,opts);
  const frames=[state.layers.map(l=>l.living)];
  for(let k=1;k<=ticks;k++){
    const peers=other?signal(other,k,ticks):null;
    state=yield* E.advanceChunks(state,opts,peers);
    frames.push(state.layers.map(l=>l.living));
    yield;
  }
  return frames;
}
function* prepare(from,to,limit=128,settings={}){
  const {ticks=100,linked=false,options=patterns.setup('blank').opts}=settings;
  if(!Number.isInteger(ticks)||ticks<2||ticks>100)throw new Error('Choose between 2 and 100 ticks.');
  const opts={...options,count:3,size:limit===13?13:0};
  let left=yield* record(from,opts,ticks),right=yield* record(to,opts,ticks);
  // Freeze both references before the optional second pass. Neither side
  // depends on the order in which we calculate the other side's new history.
  if(linked){
    const first=left;
    left=yield* record(from,opts,ticks,right);
    right=yield* record(to,opts,ticks,first);
  }
  let radius=4;
  for(const history of [left,right])for(const frame of history){
    for(const board of frame)for(const p of board){
      const [x,y]=E.xy(p);
      radius=Math.max(radius,Math.abs(x),Math.abs(y));
    }
    yield;
  }
  return {left,right,ticks,linked,span:opts.size?14:2*radius+5};
}
function plan(...args){
  const iterator=prepare(...args);
  let r;
  do{r=iterator.next()}while(!r.done);
  return r.value;
}

// Each layer stays on the integer grid. An occupied site contributes its
// timeline weight. The same color at the same site in both frames stays lit.
function sample(path,t,scope=-1,base=null){
  const b=Math.max(0,Math.min(1000,Math.round(t*1000))),a=1000-b;
  // Round the earlier time, then use its complement. Ties retrace exactly.
  const early=Math.round(Math.min(a,b)*path.ticks/1000);
  const j=b<=a?early:path.ticks-early,i=path.ticks-j;
  // Both histories evolve in full. For a single-color edit, both sides
  // display the same unmodified canvas on the two unselected channels.
  const project=frame=>scope<0?frame:frame.map((board,k)=>k===scope?board:base[k]);
  const left=project(path.left[j]),right=project(path.right[i]);
  const alphas=left.map((cells,k)=>{
    const alpha=new Map();
    if(a)for(const p of cells)alpha.set(p,a/1000);
    if(b)for(const p of right[k])alpha.set(p,alpha.has(p)?1:b/1000);
    return alpha;
  });
  return {left,right,firstTick:j,lastTick:i,firstWeight:a/1000,lastWeight:b/1000,
    alphas,boards:alphas.map(map=>new Set(map.keys()))};
}
const rgb=art.palette.map(hex=>hex.slice(1).match(/../g).map(c=>parseInt(c,16)));
const tones=[null,rgb[0],rgb[1],[255,255,255],rgb[2],[255,255,255],[255,255,255],[255,255,255]];
// Flatten each object's coincident colors to white, then mix the two pictures
// at their own intensities. A faint late arrival cannot turn a bright cell white.
function composite(view){
  const bits=new Map(),mixed=new Map(),cache=new Map();
  for(const [layers,offset,weight] of [[view.left,0,view.firstWeight],[view.right,3,view.lastWeight]]){
    if(weight)layers.forEach((cells,k)=>{
      for(const p of cells)bits.set(p,(bits.get(p)||0)|(1<<(k+offset)));
    });
  }
  for(const [p,mask] of bits){
    if(!cache.has(mask)){
      const x=tones[mask&7],y=tones[mask>>3];
      const a=x?view.firstWeight:0,b=y?view.lastWeight:0;
      const channels=[0,1,2].map(k=>Math.round((a*(x?.[k]||0)+b*(y?.[k]||0))/(a+b)));
      cache.set(mask,'rgba('+channels.join(',')+','+(a+b)+')');
    }
    mixed.set(p,cache.get(mask));
  }
  return mixed;
}
const api={layers,plan,prepare,sample,composite,frame:(path,t)=>sample(path,t).boards};
if(node)module.exports=api;
else root.LifeHistories=api;
})(globalThis);
