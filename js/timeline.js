/*
 * Life Planes — Continuous playback with a rolling history
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
  'use strict';
  const engine=typeof module!=='undefined'&&module.exports?require('./life.js'):root.Planes;
  const population=frame=>frame.layers.reduce((n,l)=>n+l.living.size+l.queued.size,0);
  // The limits apply to cached history only. The current world is never pruned.
  const historyWeight=frame=>frame.layers.reduce((n,l)=>n+l.changed.size,population(frame));

  class Timeline {
    constructor(frame,options){
      this.options=options;
      this.frames=[frame];
      this.cursor=0;
      this.weight=historyWeight(frame);
      this.pending=null;
    }
    get current(){return this.frames[this.cursor]}
    get firstTick(){return this.frames[0].tick}
    get lastTick(){return this.frames.at(-1).tick}
    cancel(){this.pending=null}

    // A busy tick may span several browser frames. Only publish completed ticks.
    advanceTo(target,deadline=Infinity){
      if(!Number.isSafeInteger(target)||target<this.firstTick)throw new RangeError('Invalid or expired tick');
      if(target<=this.lastTick){
        this.cancel();
        this.cursor=target-this.firstTick;
        return true;
      }
      this.cursor=this.frames.length-1;
      do{
        this.pending??=engine.advanceChunks(this.current,this.options);
        const part=this.pending.next();
        if(part.done){
          this.pending=null;
          this.frames.push(part.value);
          this.cursor++;
          this.weight+=historyWeight(part.value);
          while(this.cursor>1&&(this.cursor>320||this.weight>370000)){
            this.weight-=historyWeight(this.frames.shift());
            this.cursor--;
          }
          if(this.current.tick===target)return true;
        }
      }while(performance.now()<deadline);
      return false;
    }
  }
  const api={Timeline,population};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.LifePlayback=api;
})(globalThis);
