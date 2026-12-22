/*
 * Life Planes — A visual library of single-plane starting patterns
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
  'use strict';
  const node=typeof module!=='undefined'&&module.exports;
  const E=node?require('./life.js'):root.Planes;
  const P=node?require('./patterns.js'):root.Patterns;
  const choices=[
    ['Glider','Diagonal travel'],['Wave','Flips in place'],['Fleet','Travels left'],['Collision','Two gliders'],
    ['Block','Stays still'],['Blinker','Two phases'],['Acorn','Seven-cell start'],['Pulsar','Three phases'],
    ['Bloom','Petals'],['Vortex','Spiral arms'],['Lattice','Mirror symmetry'],['Random','New scatter']
  ];
  function preview(name,size){
    // Generate the seed just once, including Random. Only frame zero is placed.
    const start=E.translate(P.seed(name,size),0,0,size);
    const frames=[start];
    for(let t=1;t<=16;t++)frames.push(E.evolve(frames[t-1],size).living);
    // One set of bounds for the whole preview lets motion stay visible.
    let l=Infinity,r=-Infinity,b=-Infinity,top=Infinity;
    for(const frame of frames)for(const p of frame){
      const [x,y]=E.xy(p);
      l=Math.min(l,x);r=Math.max(r,x);top=Math.min(top,y);b=Math.max(b,y);
    }
    const bounds=size||!start.size?[0,0,13,13]:[(l+r)/2,(top+b)/2,r-l+1,b-top+1];
    return {frames,bounds};
  }
  function draw(canvas,color,{frames,bounds},t){
    const [cx,cy,w,h]=bounds,{width,height}=canvas,ctx=canvas.getContext('2d');
    const step=Math.min(40,Math.floor((width-8)/w),Math.floor((height-8)/h));
    const side=Math.max(1,step-Math.max(1,Math.round(step*.1)));
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle=color;
    for(const p of frames[t]){
      const [x,y]=E.xy(p);
      const u=Math.round(width/2+(x-cx)*step-side/2),v=Math.round(height/2+(y-cy)*step-side/2);
      ctx.fillRect(u,v,side,side);
    }
  }
  function mount({colors,hues,slider,icon,apply}){
    const $=id=>document.getElementById(id);
    const dialog=$('patternDialog'),grid=$('patternChoices'),empty=$('emptyPattern');
    const time=$('patternTime'),play=$('previewPatterns');
    let tiles=[],timer=null,plane=0;
    function pause(){
      clearInterval(timer);timer=null;
      play.innerHTML=icon('play')+'Preview';
    }
    function show(t){
      for(const tile of tiles){
        draw(tile.canvas,colors[plane],tile.data,t);
        tile.gone.hidden=!!tile.data.frames[t].size;
      }
      time.value=t;slider(time);
      $('patternGeneration').textContent='Step '+t;
      if(t===+time.max)pause();
    }
    play.onclick=()=>{
      if(timer!==null)return pause();
      if(+time.value===+time.max)show(0);
      play.innerHTML=icon('pause')+'Pause';
      timer=setInterval(()=>show(+time.value+1),230);
    };
    time.oninput=()=>{pause();show(+time.value)};
    dialog.addEventListener('close',()=>{pause();tiles=[];grid.replaceChildren()});
    $('closePatterns').onclick=()=>dialog.close();
    function choose(name,cells){
      dialog.close();
      apply(plane,name,new Set(cells));
    }
    empty.onclick=()=>choose('Empty',[]);
    return function open(i,size,board){
      plane=i;pause();
      dialog.style.setProperty('--tint',colors[i]);
      $('patternHeading').textContent='Patterns for '+hues[i];
      $('patternHelp').textContent='Pick a starting shape for '+hues[i]+'. The other two colors stay in place.';
      $('patternBoundary').textContent='Preview shows this layer alone'+(size?' on the 13 × 13 wrap':'')+'. Links can change its motion.';
      empty.querySelector('span').textContent='Clear '+hues[i];
      tiles=choices.map(([name,hint])=>{
        const data=preview(name,size),start=data.frames[0];
        const button=document.createElement('button');
        const canvas=document.createElement('canvas'),gone=document.createElement('span');
        const title=document.createElement('b'),caption=document.createElement('small');
        canvas.width=300;canvas.height=196;canvas.setAttribute('aria-hidden','true');
        title.textContent=name;
        caption.textContent=size&&['Bloom','Vortex','Lattice','Pulsar'].includes(name)?'Wrapped grid':hint;
        gone.className='extinct';gone.textContent='No live cells';
        button.setAttribute('aria-label',name);
        button.title=name+' · '+start.size+' starting cells';
        if(start.size===board.size&&[...start].every(p=>board.has(p)))button.setAttribute('aria-current','true');
        button.append(canvas,gone,title,caption);
        button.onclick=()=>choose(name,start);
        grid.append(button);
        return {canvas,data,gone};
      });
      show(0);dialog.showModal();dialog.scrollTop=0;
    };
  }
  const api={choices,preview,mount};
  if(node)module.exports=api;
  else root.LifePatternPicker=api;
})(globalThis);
