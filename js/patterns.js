/*
 * Life Planes — Starting patterns and experiments
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
  'use strict';
  const {key}=typeof module!=='undefined'&&module.exports?require('./life.js'):root.Planes;
  function seed(name,size=0) {
    const cells=new Set();
    const on=(x,y)=>cells.add(key(x,y));
    const stamp=(rows,x,y)=>rows.forEach((s,j)=>[...s].forEach((c,i)=>{if(c==='#')on(i+x,j+y)}));
    // Radial stamps are arrays of live cells, not a bitmap backdrop.
    const mirror=(pts)=>pts.forEach(([x,y])=>{
      for(const u of [-1,1])for(const v of [-1,1]){on(u*x,v*y);on(v*y,u*x)}
    });
    const turn=pts=>pts.forEach(([x,y])=>{on(x,y);on(-y,x);on(-x,-y);on(y,-x)});
    if(name==='Bloom'){
      mirror([[0,2],[1,2],[2,4],[3,4],[4,4],[0,6],[1,6],[2,7],[3,8],[3,9],[4,10],
        [5,10],[6,10],[6,7],[7,7],[1,12],[2,12],[0,13],[9,9],[9,11],[10,11]]);
    }else if(name==='Vortex'){
      turn([[0,0],[1,1],[1,2],[2,3],[3,3],[4,3],[5,2],[5,1],[5,0],[4,-1],[4,-3],[5,-4],[6,-5],
        [7,-5],[8,-4],[8,-3],[8,-2],[8,-1],[8,0],[9,1],[9,2],[9,3],[8,4],[7,5],[6,5],[5,6],
        [6,8],[7,8],[8,8],[9,7],[10,7],[11,6],[12,5],[12,4],[12,3],[11,2],[10,-7],[11,-7],
        [11,-8],[2,-12],[3,-12],[4,-12],[1,5],[0,6],[0,7],[1,8]]);
    }else if(name==='Lattice'){
      mirror([[0,1],[2,2],[2,3],[2,4],[1,5],[0,5],[4,5],[4,6],[5,7],[6,6],
        [2,8],[3,8],[4,9],[4,10],[5,11],[6,12],[7,12],[8,11],[8,10],[8,8],[9,9],[10,10],[0,10],[0,11],[1,11]]);
    }else if(name==='Fleet'){
      // Lightweight spaceships in formation, with clearance for their full cycle.
      const ship=['.#..#','#....','#...#','####.'];
      const formation=size===13?[[1,-3],[-1,3]]:[[4,-8],[-4,0],[4,8]];
      for(const [x,y] of formation)stamp(ship,x-2,y-2);
    }else if(name==='Wave'){
      // Staggered blinkers keep their spacing in either phase.
      const count=size===13?1:2;
      for(let i=-count;i<=count;i++)stamp(['###'],5*i-1,[0,-3,0,3,0][i+2]);
    }else if(name==='Collision'){
      stamp(['.#.','..#','###'],-4,-4);
      stamp(['###','#..','.#.'],2,2);
    }else if(name==='Acorn'){
      stamp(['.#.....','...#...','##..###'],-3,-1);
    }else if(name==='Pulsar'){
      for(const a of [-6,-1,1,6])for(const b of [-4,-3,-2,2,3,4]){on(a,b);on(b,a)}
    }else if(name==='Block')stamp(['##','##'],0,0);
    else if(name==='Glider')stamp(['.#.','..#','###'],-1,-1);
    else if(name==='Blinker')stamp(['###'],-1,0);
    else if(name==='Random'){
      for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++)if(Math.random()<.29)on(x,y);
    }
    return cells;
  }
  function setup(name){
    const opts={count:3,periods:[1,2,3],mode:'feedback',effect:'overlap',size:0};
    if(name==='blank'||name==='random'){
      const boards=Array.from({length:opts.count},()=>seed(name==='blank'?'Empty':'Random'));
      return {opts,boards};
    }
    let boards=['Bloom','Vortex','Lattice'].map(name=>seed(name));
    if(name==='classic'||name==='contact'){
      boards=[seed('Blinker'),new Set(['0,-2','1,-2','0,-1','1,-1']),new Set(['-2,-1','-1,-1','-2,0','-1,0'])];
      if(name==='classic'){opts.effect='births';opts.size=13}
    }
    if(name==='gliders'){
      boards=['Glider','Glider','Glider'].map(name=>seed(name));
      boards[1]=new Set(['-2,0','-1,0','-3,1','-2,1','-1,2']);
      boards[2]=seed('Pulsar');
    }
    return {opts,boards};
  }
  // A disappears on the first update. Only the linked block can feel its presence.
  function singleContact(){
    const boards=[new Set(['0,0']),new Set(['0,1','1,1','0,2','1,2'])];
    const opts={count:2,periods:[1,1],mode:'chain',effect:'overlap',size:0};
    return {boards,opts};
  }
  const api={seed,setup,singleContact};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.Patterns=api;
})(globalThis);
