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
  function evolve(board,size=0,neighbor=null) {
    const counts=new Map(),living=new Set(),changed=new Set(),born=new Set();
    for(const p of board) {
      const [x,y]=xy(p);
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(i||j){
        const k=key(x+i,y+j,size);
        counts.set(k,(counts.get(k)||0)+1);
      }
    }
    // A ninth neighbor alone cannot produce a birth or save a lone cell.
    for(const [p,n] of counts) {
      const alive=board.has(p);
      const outcome=lives(n+(neighbor?.has(p)?1:0),alive);
      if(outcome!==lives(n,alive))changed.add(p);
      if(outcome) {
        living.add(p);
        if(!alive)born.add(p);
      }
    }
    return {living,changed,born};
  }
  function advance(previous,opt) {
    const tick=previous.tick+1, old=previous.layers, births=[];
    const links=opt.effect==='births';
    const layers=old.map((state,i)=>{
      births[i]=new Set();
      if(tick%opt.periods[i])return {...state,changed:new Set()};
      const from=source(i,opt);
      const neighbor=links||from<0?null:old[from].living;
      const {living,changed,born}=evolve(state.living,opt.size,neighbor);
      births[i]=born;
      if(links&&from>=0) for(const p of state.queued) {
        if(!living.has(p)) {living.add(p);changed.add(p)}
      }
      return {living,changed,queued:new Set(),turns:state.turns+1};
    });
    // Queue spontaneous births only after every plane has read the old frame.
    // Never forward an arrival on the same update.
    if(links)layers.forEach((layer,i)=>{
      const from=source(i,opt);
      if(from<0||!births[from].size)return;
      layer.queued=new Set(layer.queued);
      for(const p of births[from])layer.queued.add(p);
    });
    return {tick,layers};
  }
  const api=Object.freeze({key,xy,translate,source,initial,evolve,advance});
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.Planes=api;
})(globalThis);
