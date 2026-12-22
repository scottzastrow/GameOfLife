/*
 * Life Planes — Timed transformations between original pixel patterns
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
'use strict';
const images=typeof module!=='undefined'&&module.exports?require('./image-import.js'):root.LifeImages;

// Pair every point by minimum total squared travel (Hungarian assignment).
// Duplicate points evenly on the smaller side so routes can split or converge.
// Only the small built-in patterns are matched here.
function routes(left,right){
  const n=Math.max(left.length,right.length);
  if(!left.length||!right.length)throw new Error('Preset is missing a color');
  const expand=points=>Array.from({length:n},(_,i)=>points[Math.floor(i*points.length/n)]);
  const a=expand(left),b=expand(right);
  const costs=a.map(([x,y])=>Float64Array.from(b,([u,v])=>(u-x)**2+(v-y)**2));
  const u=new Float64Array(n+1),v=new Float64Array(n+1);
  const owner=new Int32Array(n+1),via=new Int32Array(n+1);
  const used=new Uint8Array(n+1),best=new Float64Array(n+1);
  for(let i=1;i<=n;i++){
    owner[0]=i;used.fill(0);best.fill(Infinity);
    let j=0;
    do{
      used[j]=1;
      const row=owner[j],cost=costs[row-1];
      let delta=Infinity,next=0;
      for(let k=1;k<=n;k++)if(!used[k]){
        const d=cost[k-1]-u[row]-v[k];
        if(d<best[k]){best[k]=d;via[k]=j}
        if(best[k]<delta){delta=best[k];next=k}
      }
      for(let k=0;k<=n;k++){
        if(used[k]){u[owner[k]]+=delta;v[k]-=delta}
        else best[k]-=delta;
      }
      j=next;
    }while(owner[j]);
    do{const k=via[j];owner[j]=owner[k];j=k}while(j);
  }
  return b.map(([x,y],i)=>[...a[owner[i+1]-1],x,y]);
}
function layers(sprite,limit){
  return images.compose([sprite],images.measure([sprite],limit),'all',128,-1);
}
function plan(from,to,limit=128){
  // Canonical order makes swapping the endpoints retrace the exact same paths.
  const reverse=from.name>to.name;
  const a=layers(reverse?to:from,limit),b=layers(reverse?from:to,limit);
  const tracks=a.map((points,i)=>routes(points,b[i]));
  const extent=Math.max(...tracks.flat(2).map(Math.abs));
  return {tracks,reverse,span:Math.max(13,2*extent+5)};
}
function frame(plan,t,snap=true){
  const p=Math.max(0,Math.min(1,plan.reverse?1-t:t));
  const weight=p*p*(3-2*p);
  const interpolate=(a,b)=>{
    const n=a+(b-a)*weight;
    return snap?Math.round(n):Math.round(n*100)/100;
  };
  return plan.tracks.map(paths=>{
    const living=new Set();
    for(const [x,y,u,v] of paths)living.add(interpolate(x,u)+','+interpolate(y,v));
    return living;
  });
}
function mount({sprites,begin,draw,end,slider,icon}){
  const $=id=>document.getElementById(id);
  const from=$('morphFrom'),to=$('morphTo'),clock=$('morphTime'),duration=$('morphDuration');
  const button=$('morphPlay'),toggle=$('morphButton');
  let paths=null,position=0,request=0,start=0,limit=128;
  sprites.forEach((p,i)=>{
    for(const select of [from,to])select.add(new Option(p.name,String(i)));
  });
  from.value='0';to.value='1';
  function show(t,snap=true){
    position=Math.max(0,Math.min(1,t));
    clock.value=Math.round(position*1000);slider(clock);
    $('morphPercent').textContent=Math.round(position*100)+'%';
    draw(frame(paths,position,snap),paths.span);
  }
  function pause(t=position){
    cancelAnimationFrame(request);request=0;
    show(t);
    button.innerHTML=icon('play')+(position===1?'Replay':'Play morph');
  }
  const length=()=>Number(duration.value)*1000;
  function advance(now){
    const t=(now-start)/length();
    if(t>=1)return pause(1);
    show(t,false);request=requestAnimationFrame(advance);
  }
  function play(){
    if(request)return pause();
    if(position===1)show(0);
    start=performance.now()-position*length();
    button.innerHTML=icon('pause')+'Pause';
    request=requestAnimationFrame(advance);
  }
  function load(t=0){
    const a=sprites[+from.value],b=sprites[+to.value];
    for(const opt of from.options)opt.disabled=opt.value===to.value;
    for(const opt of to.options)opt.disabled=opt.value===from.value;
    images.renderIcon($('fromArt'),a);images.renderIcon($('toArt'),b);
    paths=plan(a,b,limit);
    pause(t);
  }
  function close(use){
    cancelAnimationFrame(request);request=0;
    const result=use?frame(paths,position):null;
    paths=null;
    document.body.classList.remove('morphing');
    toggle.innerHTML=icon('morph')+'<span>Morph</span>';
    toggle.setAttribute('aria-label','Morph');
    toggle.title='Transform one pixel pattern into another';
    end(result);toggle.focus({preventScroll:true});
  }
  toggle.onclick=()=>{
    if(paths)return close(false);
    limit=begin();
    if(!limit)return;
    document.body.classList.add('morphing');
    toggle.innerHTML=icon('close')+'<span>Exit morph</span>';
    toggle.setAttribute('aria-label','Exit morph');toggle.title='Return to your previous drawing (Esc)';
    load();button.focus({preventScroll:true});
  };
  from.onchange=to.onchange=()=>load();
  $('swapArt').onclick=()=>{
    const p=from.value;from.value=to.value;to.value=p;
    load(position===0?0:1-position);
  };
  clock.oninput=()=>pause(+clock.value/1000);
  $('halfway').onclick=()=>pause(.5);
  duration.onchange=()=>{if(request)start=performance.now()-position*length()};
  button.onclick=play;
  $('useMorph').onclick=()=>close(true);
  document.addEventListener('keydown',e=>{
    if(!paths)return;
    if(e.key==='Escape'&&e.target.tagName!=='SELECT')close(false);
    if(e.key===' '&&!/INPUT|SELECT|BUTTON/.test(e.target.tagName)){e.preventDefault();play()}
  });
}
const api={plan,frame,layers,mount};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.LifeMorph=api;
})(globalThis);
