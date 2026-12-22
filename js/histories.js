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

// On the incoming side, run the reverse recording down to its first
// generation by halfway. Ease into that generation, then dissolve just
// the differences between tick one and the original over the remaining time.
function arrival(ticks,elapsed){
  const remaining=Math.max(0,1-2*elapsed);
  return 1+Math.round((ticks-1)*remaining**1.5);
}
function sample(path,t,scope=-1,base=null,timing='linear',direction=1){
  const b=Math.max(0,Math.min(1000,Math.round(t*1000))),a=1000-b;
  const early=Math.round(Math.min(a,b)*path.ticks/1000);
  let j=b<=a?early:path.ticks-early,i=path.ticks-j;
  const backward=direction<0,progress=(backward?a:b)/1000;
  const midpoint=timing==='midpoint';
  if(midpoint){
    const tick=progress===1?0:arrival(path.ticks,progress);
    if(backward)j=tick;
    else i=tick;
  }
  // Both histories evolve in full. For a single-color edit, all frames
  // display the same unmodified canvas on the two unselected channels.
  const project=frame=>scope<0?frame:frame.map((board,k)=>k===scope?board:base[k]);
  const left=project(path.left[j]),right=project(path.right[i]);
  const parts=[{layers:left,weight:a/1000},{layers:right,weight:b/1000}];
  const settling=midpoint&&progress>.5&&progress<1;
  if(settling){
    const original=project(backward?path.left[0]:path.right[0]);
    // Only recorded sites contribute. A site present in both ticks
    // keeps its full share. No coordinates are interpolated.
    const weight=progress*(2*progress-1);
    parts[backward?0:1].weight=progress-weight;
    parts.push({layers:original,weight});
  }
  const alphas=left.map((_,k)=>{
    const alpha=new Map();
    for(const {layers,weight} of parts)if(weight)for(const p of layers[k]){
      alpha.set(p,Math.min(1,(alpha.get(p)||0)+weight));
    }
    return alpha;
  });
  return {left,right,firstTick:j,lastTick:i,firstWeight:a/1000,lastWeight:b/1000,
    settling,backward,parts,alphas,boards:alphas.map(map=>new Set(map.keys()))};
}
const rgb=art.palette.map(hex=>hex.slice(1).match(/../g).map(c=>parseInt(c,16)));
const tones=[null,rgb[0],rgb[1],[255,255,255],rgb[2],[255,255,255],[255,255,255],[255,255,255]];
// Flatten each object's coincident colors to white, then mix the two pictures
// at their own intensities. A faint late arrival cannot turn a bright cell white.
function composite(view){
  const bits=new Map(),mixed=new Map(),cache=new Map();
  const parts=view.parts||[{layers:view.left,weight:view.firstWeight},{layers:view.right,weight:view.lastWeight}];
  parts.forEach(({layers,weight},index)=>{
    if(weight)layers.forEach((cells,k)=>{
      for(const p of cells)bits.set(p,(bits.get(p)||0)|(1<<(3*index+k)));
    });
  });
  for(const [p,mask] of bits){
    if(!cache.has(mask)){
      const channels=[0,0,0];
      let alpha=0;
      parts.forEach(({weight},index)=>{
        const tint=tones[(mask>>(3*index))&7];
        if(!tint)return;
        alpha+=weight;
        for(let k=0;k<3;k++)channels[k]+=tint[k]*weight;
      });
      const color=channels.map(c=>Math.round(c/alpha));
      cache.set(mask,'rgba('+color.join(',')+','+Math.min(1,alpha)+')');
    }
    mixed.set(p,cache.get(mask));
  }
  return mixed;
}
const api={layers,plan,prepare,sample,composite,frame:(path,t)=>sample(path,t).boards};
if(node)module.exports=api;
else root.LifeHistories=api;
})(globalThis);
