/*
 * Life Planes — Canvas scale and wheel controls
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
  'use strict';
  // 100% always shows the same number of cells along the shorter edge.
  const base=size=>size?size+1:33;
  function fit(size,extent,initial){
    const span=base(size);
    if(size||!extent)return {span,zoom:1};
    const needed=Math.max(initial?span:14,Math.ceil(extent*1.2));
    return {span,zoom:span/needed};
  }
  function wheel(delta,mode){
    const distance=delta*(mode===1?16:mode===2?100:1);
    return Math.exp(-Math.max(-100,Math.min(100,distance))*.0008);
  }
  const step=1.1;
  function adjust(zoom,mult,span){
    // A manual Fit on a very large field can be below the normal lower limit.
    const limit=Math.min(3,span/7);
    const next=Math.max(Math.min(.1,zoom),Math.min(limit,zoom*mult));
    return Math.abs(next-1)<1e-10?1:next;
  }
  const api={base,fit,wheel,step,adjust};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.LifeViewport=api;
})(globalThis);
