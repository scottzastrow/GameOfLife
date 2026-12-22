/*
 * Life Planes — Independent clocks and the rules for coupling planes
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root) {
  'use strict';
  function key(x,y,size=0) {
    if(size) {
      const r=(size-1)/2;
      x=((x+r)%size+size)%size-r;
      y=((y+r)%size+size)%size-r;
    }
    return x+','+y;
  }
  function xy(p) {
    const i=p.indexOf(',');
    return [+p.slice(0,i),+p.slice(i+1)];
  }
  function translate(board,dx,dy,size=0) {
    const moved=new Set();
    for(const p of board) {
      const [x,y]=xy(p);
      moved.add(key(x+dx,y+dy,size));
    }
    return moved;
  }
  function source(i,options) {
    const {count,mode}=options;
    if(count===1||mode==='isolated'||(i===0&&mode==='chain'))return -1;
    return (i+count-1)%count;
  }
  function initial(seeds,opt) {
    const layers=seeds.slice(0,opt.count).map(cells=>({
      living:translate(cells,0,0,opt.size),changed:new Set(),queued:new Set(),turns:0
    }));
    return {tick:0,layers};
  }
  const lives=(n,alive)=>n===3||(n===2&&alive);
  // Yield between batches so playback can give the browser time for input.
  // A caller only gets a complete generation when the iterator finishes.
  function* evolveChunks(board,size=0,neighbor=null,peer=null) {
    const counts=new Map(),living=new Set(),changed=new Set(),born=new Set();
    let work=0;
    for(const p of board) {
      // Both external neighbors can sustain an otherwise isolated live cell.
      if(peer&&neighbor&&!counts.has(p))counts.set(p,0);
      const [x,y]=xy(p);
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(i||j){
        const k=key(x+i,y+j,size);
        counts.set(k,(counts.get(k)||0)+1);
      }
      if(++work%512===0)yield;
    }
    // Two external signals alone cannot cause a birth at an empty site.
    for(const [p,n] of counts) {
      const alive=board.has(p);
      const outcome=lives(n+Number(!!neighbor?.has(p))+Number(!!peer?.has(p)),alive);
      if(outcome!==lives(n,alive))changed.add(p);
      if(outcome) {
        living.add(p);
        if(!alive)born.add(p);
      }
      if(++work%2048===0)yield;
    }
    return {living,changed,born};
  }
  function* advanceChunks(previous,opt,peers=null) {
    const tick=previous.tick+1, old=previous.layers, births=[];
    const links=opt.effect==='births';
    const layers=[];
    let work=0;
    for(const [i,state] of old.entries()){
      births[i]=new Set();
      if(tick%opt.periods[i]){
        layers.push({...state,changed:new Set()});
        continue;
      }
      const from=source(i,opt);
      const neighbor=links||from<0?null:old[from].living;
      const {living,changed,born}=yield* evolveChunks(state.living,opt.size,neighbor,peers?.[i]);
      if(links)births[i]=born;
      if(links&&from>=0) for(const p of state.queued) {
        if(!living.has(p)) {living.add(p);changed.add(p)}
        if(++work%2048===0)yield;
      }
      layers.push({living,changed,queued:new Set(),turns:state.turns+1});
    }
    // Queue spontaneous births only after every plane has read the old frame.
    // Never forward an arrival on the same update.
    if(links)for(const [i,layer] of layers.entries()){
      const from=source(i,opt);
      if(from<0||!births[from].size)continue;
      layer.queued=new Set(layer.queued);
      for(const p of births[from]){
        layer.queued.add(p);
        if(++work%2048===0)yield;
      }
    }
    return {tick,layers};
  }
  function finish(iterator){
    let part=iterator.next();
    while(!part.done)part=iterator.next();
    return part.value;
  }
  function evolve(board,size,neighbor){return finish(evolveChunks(board,size,neighbor))}
  function advance(previous,opt){return finish(advanceChunks(previous,opt))}
  const api=Object.freeze({key,xy,translate,source,initial,evolve,advance,advanceChunks});
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.Planes=api;
})(globalThis);
