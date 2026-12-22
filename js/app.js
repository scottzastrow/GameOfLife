/*
 * Life Planes — Simulation interface and interactive introduction
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(() => {
'use strict';
const E=window.Planes,P=window.Patterns;
const $=id=>document.getElementById(id), all=sel=>Array.from(document.querySelectorAll(sel));
const icons={
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.8 2.8 0 0 1 5.45.65c0 2.15-2.75 2.4-2.75 4M12 17h.01"/>',
  draw:'<path d="m14.8 5.5 3.7 3.7m-15.8 12.1 4.8-1.1L21 6.7a1.8 1.8 0 0 0 0-2.5L19.8 3a1.8 1.8 0 0 0-2.5 0L3.8 16.5z"/>',
  erase:'<path d="m11.8 20 9-9a2 2 0 0 0 0-2.8l-5-5a2 2 0 0 0-2.8 0L2.7 13.5a2 2 0 0 0 0 2.8L6.4 20H22M7 9.5l7.6 7.6"/>',
  hand:'<path d="M7 13V5.8a1.65 1.65 0 0 1 3.3 0V11M10.3 6V3.8a1.7 1.7 0 0 1 3.4 0V11m0-5a1.65 1.65 0 1 1 3.3 0v6m0-3.8a1.7 1.7 0 1 1 3.4 0v6.4c0 5.5-3.1 7.4-7 7.4-2.4 0-4.5-.8-6-2.7l-5-6.4c-1.3-2 1-3.6 2.5-2z"/>',
  undo:'<path d="M4 5v6h6M4 11c2-3 5.1-4.7 9-4.7 5.2 0 8 3.8 8 7.8a8 8 0 0 1-2.8 6"/>',
  fit:'<path d="M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4m0 6v4a2 2 0 0 1-2 2h-4M9 21H5a2 2 0 0 1-2-2v-4"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  step:'<path fill="currentColor" stroke="none" d="M4.5 4.2q0-1.4 1.25-.72l10.9 7.65q1.1.87 0 1.7L5.75 20.5q-1.25.7-1.25-.7zM18.5 4h2.3v16h-2.3z"/>',
  play:'<path d="M6 4.5q0-2 1.7-1l12 7.5q1.4 1 0 2l-12 7.5q-1.7 1-1.7-1Z" stroke-width=".5" fill="currentColor"/>',
  stop:'<rect fill="currentColor" stroke="none" x="4" y="4" width="16" height="16" rx="2"/>',
  pause:'<rect fill="currentColor" stroke="none" x="5" y="4" width="5" height="16" rx="1"/><rect fill="currentColor" stroke="none" x="14" y="4" width="5" height="16" rx="1"/>',
  reset:'<path d="M3.5 10A8.5 8.5 0 1 1 5 17M3.5 4.5V10H9"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+icons[name]+'</svg>'}
Object.assign(icons,{
  down:'<path d="m6 9 6 6 6-6"/>',
  move:'<path d="M12 3v18M3 12h18M8.5 6.5 12 3l3.5 3.5m-7 11L12 21l3.5-3.5m-9-9L3 12l3.5 3.5m11-7L21 12l-3.5 3.5"/>',
  pan:icons.hand,
  save:'<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v6h8V3M7 21v-8h10v8"/>',
  morph:'<circle cx="6" cy="12" r="4"/><path d="M10 5h2m-2 14h2m2-11h7v8h-7z"/>',
  swap:'<path d="M3 8h18l-5-5M21 16H3l5 5"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.7"/><path d="m3 17 5-5 3 3 5-6 5 6"/>',
  examples:'<rect x="3" y="3" width="7" height="7" rx="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/>',
  split:'<circle cx="6" cy="12" r="3.5"/><circle cx="18" cy="12" r="3.5"/>',
  chain:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M6 9v4a5 5 0 0 0 5 5h4"/>',
  cycle:'<circle cx="12" cy="4.5" r="3"/><circle cx="4.5" cy="18.5" r="3"/><circle cx="19.5" cy="18.5" r="3"/><path d="M10.6 7.1l-4.7 8.8M7.5 18.5h9M18.1 15.9l-4.7-8.8"/>',
  intersect:'<circle cx="8" cy="12" r="6.7"/><circle cx="16" cy="12" r="6.7"/>',
  stack:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.6 2"/>',
  dots:'<g fill="currentColor" stroke="none">'+[4,12,20].flatMap(i=>[4,12,20].map(j=>'<rect x="'+(i-2)+'" y="'+(j-2)+'" width="4" height="4" rx="1"/>')).join('')+'</g>',
  trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 14q0 1 1 1h10q1 0 1-1l1-14M10 10v7m4-7v7"/>',
  bounds:'<rect x="3" y="3" width="18" height="18" rx="2" stroke-dasharray="3 4"/>'
});
const colors=window.PixelArt.palette,names=['A','B','C'];
const hues=['Mint','Violet','Orange'];
const fmt=n=>n.toLocaleString('en-US');
const cards=[],tabs=[],stack=$('combined');
let options,seeds,timeline,undoStack=[],running=false,last=0,raf=0,timer;
let fields=1,active=0,tool='draw',zoom=1,center=[0,0],span=33;
let pointer=null,hover=null,morphFrame=null,savedView=null;
const {Timeline,population:pop}=window.LifePlayback;
const current=()=>timeline.current;
const docs=new window.LifeDocuments.Documents();
docs.active=docs.create('Untitled');
let imageTabs,shownSeeds=null;
const frameBudget=10; // milliseconds of simulation work before yielding to input and paint
function tell(s,delay=3300) {
  clearTimeout(timer);$('notice').textContent=s;
  timer=setTimeout(()=>$('notice').textContent='',delay);
}
function selection(el,items){
  for(const [value,label] of items)el.add(new Option(label,value));
}
function frameZero(){
  timeline=new Timeline(E.initial(seeds,options),options);
}
function seek(t){
  stop();
  if(t<timeline.firstTick)frameZero();
  function visit(){
    const ready=timeline.advanceTo(t,performance.now()+frameBudget);
    display();
    if(!ready)raf=requestAnimationFrame(visit);
  }
  visit();
}
function stop(){
  cancelAnimationFrame(raf);
  timeline?.cancel();
  if(!running)return;
  running=false;
  $('play').innerHTML=icon('play')+'Play';
  updateClock();
}
function loop(t){
  if(!running)return;
  const period=1000/Number($('speed').value);
  if(timeline.pending||t-last>=period){
    if(!timeline.pending)last=t-((t-last)%period);
    if(timeline.advanceTo(current().tick+1,performance.now()+frameBudget))display();
  }
  raf=requestAnimationFrame(loop);
}
function play(){
  if(running)return stop();
  stop(); // Cancel a pending seek before starting the clock.
  hover=null;running=true;last=performance.now();
  $('play').innerHTML=icon('pause')+'Pause';
  display();
  raf=requestAnimationFrame(loop);
}
function step(){seek(current().tick+1)}
function rewind(){
  stop();frameZero();fit(true);display();tell('Back at your editable start.');
}
function reset(){
  load('blank');
  $('speed').value=$('speed').defaultValue;
  $('speed').oninput();
  window.scrollTo(0,0);
  openWelcome();
}
function changeRule(update,rewind=false){
  stop();const tick=current().tick;
  update();frameZero();
  if(!rewind&&tick>0&&tick<=300&&tick*pop(current())<=280000){
    seek(tick);
    tell('Replaying to tick '+fmt(tick)+' from the same start.');
  }else if(tick>0)tell('Restarted from the same starting cells.');
  layout();if(rewind)fit(true);display();
}
function load(name){
  stop();pointer=null;
  const setup=P.setup(name);options=setup.opts;seeds=setup.boards;
  undoStack=[];active=0;fields=1;
  frameZero();layout();fit(true);setTool('draw');display();
  $('examples').value='';
  tell('');
}
function remember(){
  stop();
  const frame=current();
  undoStack.push({seeds,frame,signature:JSON.stringify(options)});
  if(undoStack.length>28)undoStack.shift();
  seeds=seeds.map((s,i)=>new Set(frame.layers[i]?.living||s));
  if(frame.tick)tell('This edit becomes your new start. Undo restores the previous state.');
}
function undo(){
  if(!undoStack.length)return;
  stop();
  const old=undoStack.pop();seeds=old.seeds;
  if(old.signature===JSON.stringify(options)){
    timeline=new Timeline(old.frame,options);
  }else frameZero();
  if(old.view){
    zoom=old.view.zoom;center=old.view.center;span=old.view.span;fields=old.view.fields;
    layout();
  }
  tell('Edit undone');display()
}
function setTool(t){
  tool=t;document.body.dataset.toolActive=t;
  $('drawLabel').textContent=({draw:'Draw on',erase:'Erase on',move:'Move',pan:'Layer'})[t];
  all('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===t));
}
function fit(initial=false){
  center=[0,0];zoom=1;hover=null;
  if(options.size){span=options.size+1;return}
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const w of current().layers)for(const p of w.living){
    const [x,y]=E.xy(p);
    left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
  }
  if(!isFinite(left)){span=25;return}
  center=[(left+right)/2,(top+bottom)/2];
  const extent=Math.max(right-left+1,bottom-top+1);
  span=Math.max(initial?13:8,Math.ceil(extent*1.2)+1);
}
function zoomBy(mult,canvas,point){
  if(pointer)return;
  const from=canvas?view(canvas):null;
  zoom=Math.max(.15,Math.min(1.1*span,zoom*mult));
  if(point){
    const after=view(canvas);
    center[0]+=(point[0]-from.w/2)*(1/from.s-1/after.s);
    center[1]+=(point[1]-from.h/2)*(1/from.s-1/after.s);
  }
  hover=null;paint();
}
function view(el){
  const w=el.clientWidth,h=el.clientHeight,s=Math.min(w,h)*zoom/span;
  return {w,h,s,x:w/2-center[0]*s,y:h/2-center[1]*s};
}
function locate(el,pt){
  const v=view(el);return [Math.round((pt[0]-v.x)/v.s),Math.round((pt[1]-v.y)/v.s)];
}
function inside([x,y]){return !options.size||Math.max(Math.abs(x),Math.abs(y))<=Math.floor(options.size/2)}
function render(canvas,layer,color,mixed){
  const ratio=Math.min(2,window.devicePixelRatio||1);
  const {w,h,s,x,y}=view(canvas);
  if(!w||!h)return;
  const ctx=canvas.getContext('2d');
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  }
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.fillStyle='#090d15';ctx.fillRect(0,0,w,h);
  ctx.save();
  if(options.size){
    const width=s*options.size;
    ctx.strokeStyle='#58637c';ctx.lineWidth=2;ctx.strokeRect(x-width/2,y-width/2,width,width);
    ctx.beginPath();ctx.rect(x-width/2,y-width/2,width,width);ctx.clip()
  }
  const gradient=ctx.createRadialGradient(w/2,h*.47,0,w/2,h/2,Math.max(w,h)*.66);
  gradient.addColorStop(0,color+'0c');gradient.addColorStop(1,color+'00');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
  const step=s>=4?s:s*5;
  if(step>=3){
    ctx.beginPath();
    for(let u=(x-s/2)%step;u<w;u+=step){let a=Math.round(u)+.5;ctx.moveTo(a,0);ctx.lineTo(a,h)}
    for(let v=(y-s/2)%step;v<h;v+=step){let b=Math.round(v)+.5;ctx.moveTo(0,b);ctx.lineTo(w,b)}
    ctx.strokeStyle=s<8?'#ffffff0e':'#ffffff15';ctx.lineWidth=.82;ctx.stroke();
    if(s>7){
      ctx.fillStyle='#384053';
      for(let u=(x-s/2)%(s*5);u<w;u+=s*5)for(let v=(y-s/2)%(s*5);v<h;v+=s*5)ctx.fillRect(Math.round(u)-.5,Math.round(v)-.5,2,2);
    }
  }
  const size=Math.max(1,s-(s>=5?Math.max(1.3,s*.13):s>=2?.6:0));
  const visible=[];
  for(const p of layer.living){
    const [i,j]=E.xy(p),a=x+i*s,b=y+j*s;
    if(a< -s||b< -s||a>w+s||b>h+s)continue;
    visible.push([a-size/2,b-size/2,mixed?mixed.get(p):color,layer.alpha?.get(p)??1]);
  }
  if(s>5&&visible.length<1300){
    ctx.globalAlpha=.26;ctx.shadowBlur=Math.min(20,s*1.05)*ratio;
    for(const [a,b,tint,alpha] of visible){ctx.globalAlpha=.26*alpha;ctx.shadowColor=ctx.fillStyle=tint;ctx.fillRect(a,b,size,size)}
    ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.shadowColor='transparent';
  }
  for(const [a,b,tint,alpha] of visible){
    ctx.globalAlpha=alpha;ctx.fillStyle=tint;
    if(size>5&&ctx.roundRect){
      ctx.beginPath();ctx.roundRect(a,b,size,size,Math.min(3,size*.17));ctx.fill()
    }else ctx.fillRect(a,b,size,size)
  }
  ctx.globalAlpha=1;
  if(!mixed){
    ctx.fillStyle='#ffffff';ctx.strokeStyle='#e3ebff';ctx.lineWidth=Math.max(1,Math.min(2,size*.12));
    for(const p of layer.changed){
      const [i,j]=E.xy(p),a=x+i*s,b=y+j*s;
      ctx.beginPath();ctx.arc(a,b,Math.max(1.15,size*.29),0,Math.PI*2);
      if(layer.living.has(p))ctx.fill();else ctx.stroke()
    }
  }
  if(hover&&inside(hover)&&!running){
    const a=x+hover[0]*s,b=y+hover[1]*s;
    ctx.strokeStyle='#eef5ff';ctx.lineWidth=1.4;ctx.strokeRect(a-s/2,b-s/2,s,s);
  }
  ctx.restore()
}
function paint(){
  const frame=morphFrame||current();
  $('magnification').textContent=Math.round(100*zoom)+'%';
  if(!$('mix').hidden){
    const mixed=frame.mixed||new Map();let shared=0;
    if(frame.mixed){
      for(const p of mixed.keys())if(frame.layers.filter(l=>l.living.has(p)).length>1)shared++;
    }else frame.layers.forEach((l,i)=>{
      for(const p of l.living){
        if(mixed.has(p)&&mixed.get(p)!=='#ffffff')shared++;
        mixed.set(p,mixed.has(p)?'#ffffff':colors[i]);
      }
    });
    $('shared').textContent=fmt(shared)+' shared';
    $('mixHint').hidden=!!mixed.size;
    $('mixHint').textContent=morphFrame||running||frame.tick?'No live cells':'Pick a color above and draw here';
    render(stack,{living:mixed.keys()},colors[active],mixed);
  }
  frame.layers.forEach((layer,i)=>{
    if(!cards[i].el.hidden)render(cards[i].canvas,layer,colors[i]);
  });
}
function selectLayer(i){
  active=i;
  tabs.forEach((button,j)=>{
    button.setAttribute('aria-pressed',i===j);
    cards[j].el.classList.toggle('selected',i===j);
    cards[j].edit.setAttribute('aria-pressed',i===j);
  });
}
// The view never participates in the update rules. All layers keep their clocks.
function layout(){
  const isolated=options.mode==='isolated';
  const mix=$('mix'),single=fields===1;
  $('boards').dataset.n=fields;
  all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.view)===fields));
  all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===options.mode));
  $('effect').disabled=isolated;$('effect').value=options.effect;
  $('effectLabel').textContent=options.effect==='overlap'?'Overlap':'Birth transfer';
  $('bounds').value=String(options.size);$('boundsText').textContent=options.size?'13 × 13 wrap':'Unbounded grid';
  mix.hidden=!single;
  mix.style.setProperty('--tint',colors[active]);
  $('mixTitle').textContent=hues[active];
  $('morphActive').setAttribute('aria-label','Morph '+hues[active]+' layer');
  $('morphActive').title='Morph only '+hues[active];
  $('morphActive').querySelector('span').textContent='Morph '+hues[active];
  stack.setAttribute('aria-label',savedView?'Morph with all three layers':'Shared canvas. Editing '+hues[active]+' layer.');
  $('legendText').textContent=!mix.hidden?'White cells belong to multiple colors'
    :isolated?'Each layer runs independently':'White marks cells affected by another layer';
  cards.forEach((c,i)=>{
    c.el.hidden=single;
    c.canvas.setAttribute('aria-label',savedView?hues[i]+' morph layer':'Editable plane '+names[i]+'. Arrow keys select a cell. X toggles it.');
    // Keep one clock and pattern menu per color across all layouts.
    const host=single&&i===active?mix:c.el;
    const bar=host.querySelector('.bar'),meta=host.querySelector('.meta');
    if(c.clock.parentElement.parentElement!==bar){
      bar.append(c.clock.parentElement);
      meta.append(c.pattern.parentElement);
    }
    c.clock.value=options.periods[i];c.clock.previousElementSibling.previousElementSibling.textContent=c.clock.selectedOptions[0].text;
    c.el.style.setProperty('--from',colors[E.source(i,options)]||'#999');
  });
  selectLayer(active);
}
function slider(el){el.style.setProperty('--fill',100*(el.value-el.min)/Math.max(1,el.max-el.min)+'%')}
function updateClock(){
  const tick=$('tick'),end=$('end');
  tick.min=timeline.firstTick;
  tick.max=Math.max(60,Math.ceil(timeline.lastTick/60)*60);
  tick.value=current().tick;slider(tick);
  $('now').textContent=fmt(current().tick);
  end.textContent=running?'∞':fmt(+tick.max);
  end.title=running?'Continuous playback. Pause to stop the clock.':'End of the current timeline window';
  end.classList.toggle('running',running);
}
function display(){
  const f=current();
  f.layers.forEach((l,i)=>{
    const c=cards[i],from=E.source(i,options);
    c.pop.textContent=fmt(l.living.size)+' live';
    c.delta.innerHTML=from<0?'Independent':fmt(l.changed.size)+' <span class="affected">changed </span>from <b>'+names[from]+'</b>';
    c.delta.title=from<0?'No incoming link':'Cell outcomes changed this tick by plane '+names[from];
    c.hint.hidden=l.living.size>0||l.changed.size||l.queued.size;
    c.hint.textContent=running||f.tick?'No live cells':'Draw in '+hues[i].toLowerCase();
    c.total.textContent=fmt(l.living.size);
    c.total.title=hues[i]+' · '+c.pop.textContent;
    c.clock.title=fmt(l.turns)+' updates so far';
  });
  updateClock();
  if(!pointer&&shownSeeds!==seeds){
    shownSeeds=seeds;
    imageTabs?.render();
  }
  $('undo').disabled=!undoStack.length;$('clear').disabled=!pop(f);
  paint();
}
function stroke(i,a,b,ink){
  const dx=b[0]-a[0],dy=b[1]-a[1],steps=Math.max(1,Math.abs(dx),Math.abs(dy));
  for(let k=0;k<=steps;k++){
    const p=[a[0]+Math.round(dx*k/steps),a[1]+Math.round(dy*k/steps)];
    if(inside(p))seeds[i][ink?'add':'delete'](E.key(...p));
  }
}
function wire(canvas,index){
  const pos=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  const plane=()=>index===-1?active:index;
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onwheel=e=>{
    if(savedView)return;
    if(e.ctrlKey||e.metaKey)return;
    e.preventDefault();zoomBy(e.deltaY<0?1.15:1/1.15,canvas,pos(e))
  };
  canvas.onpointerdown=e=>{
    if(savedView||pointer||!e.isPrimary)return;
    e.preventDefault();canvas.focus({preventScroll:true});
    const mode=e.button!==0||e.shiftKey?'pan':tool;
    const cell=locate(canvas,pos(e)),i=plane();
    if(mode!=='pan'&&view(canvas).s<1)return tell('Zoom in before editing.');
    if(mode!=='pan'&&!inside(cell))return;
    canvas.setPointerCapture(e.pointerId);
    pointer={id:e.pointerId,start:pos(e),mode,origin:center,cell,i,ink:false};
    if(mode==='pan'){hover=null;return}
    if(i!==active)selectLayer(i);
    remember();hover=cell;
    if(mode==='move')pointer.before=seeds[i];
    else{
      pointer.ink=mode==='draw'&&!seeds[i].has(E.key(...cell));
      stroke(i,cell,cell,pointer.ink)
    }
    frameZero();display()
  };
  canvas.onpointermove=e=>{
    if(savedView)return;
    const pt=pos(e),cell=locate(canvas,pt),p=pointer;
    if(!p){
      if(!running&&tool!=='pan'&&(hover?.[0]!==cell[0]||hover?.[1]!==cell[1])){hover=cell;paint()}
      return
    }
    if(e.pointerId!==p.id)return;
    if(p.mode==='pan'){
      const s=view(canvas).s;
      center=p.origin.map((v,j)=>v-(pt[j]-p.start[j])/s);paint();return
    }
    hover=cell;
    if(p.mode==='move'){
      seeds[p.i]=E.translate(p.before,cell[0]-p.cell[0],cell[1]-p.cell[1],options.size)
    }else{
      stroke(p.i,p.cell,cell,p.ink);p.cell=cell
    }
    frameZero();display()
  };
  canvas.onpointercancel=()=>{pointer=null;hover=null;display()};
  canvas.onpointerleave=()=>{if(!pointer){hover=null;paint()}};
  canvas.onlostpointercapture=e=>{if(pointer?.id===e.pointerId){pointer=null;hover=null;display()}};
  canvas.onkeydown=e=>{
    if(savedView)return;
    if(!e.key.startsWith('Arrow')&&e.key.toLowerCase()!=='x')return;
    if(plane()!==active)selectLayer(plane());
    e.preventDefault();stop();
    const p=hover?hover.slice():center.map(Math.round);
    if(e.key==='ArrowUp')p[1]--;
    if(e.key==='ArrowDown')p[1]++;
    if(e.key==='ArrowLeft')p[0]--;
    if(e.key==='ArrowRight')p[0]++;
    if(!inside(p))return;
    if(e.key.toLowerCase()==='x'){
      remember();stroke(plane(),p,p,!seeds[plane()].has(E.key(...p)));frameZero();
    }
    hover=p;
    const v=view(canvas);
    if(Math.abs(p[0]-center[0])*v.s>v.w/2-8||Math.abs(p[1]-center[1])*v.s>v.h/2-8)center=p.slice();
    display()
  }
}
names.forEach((name,i)=>{
  const el=$('plane').content.firstElementChild.cloneNode(true);
  el.style.setProperty('--tint',colors[i]);
  const get=q=>el.querySelector(q);
  get('.name').textContent=hues[i]+' · '+name;
  const clock=get('.clock select'),pattern=get('.pattern select'),canvas=get('canvas');
  clock.setAttribute('aria-label','Plane '+name+' clock');
  selection(clock,[1,2,3,4,5,6,8,10].map(n=>[n,n===1?'Every tick':'Every '+n+' ticks']));
  clock.onchange=()=>changeRule(()=>options.periods[i]=+clock.value);
  pattern.setAttribute('aria-label','Pattern on plane '+name);
  selection(pattern,['Pattern','Bloom','Vortex','Lattice','Glider','Pulsar','Block','Blinker','Random','Empty'].map(n=>[n,n]));
  pattern.options[0].disabled=true;
  pattern.onchange=()=>{
    selectLayer(i);
    remember();
    seeds[i]=E.translate(P.seed(pattern.value),0,0,options.size);
    pattern.selectedIndex=0;frameZero();fit(true);display()
  };
  const edit=get('.layerEdit'),singleMorph=get('.layerMorph');
  edit.title='Edit '+hues[i]+' layer';singleMorph.title='Morph '+hues[i]+' layer';
  for(const control of [edit,singleMorph])control.setAttribute('aria-label',control.title);
  edit.onclick=()=>{setTool('draw');tabs[i].click()};
  singleMorph.onclick=()=>{if(!pointer)morph.open(i)};
  wire(canvas,i);
  const total=document.createElement('span');
  total.style.setProperty('--tint',colors[i]);$('totals').append(total);
  cards.push({el,clock,pattern,canvas,total,edit,pop:get('.pop'),delta:get('.delta'),hint:get('.hint')});
  $('boards').append(el);
  const tab=document.createElement('button');
  tab.style.setProperty('--tint',colors[i]);
  tab.innerHTML='<span class="swatch">'+name+'</span>';
  tab.title=hues[i]+' layer ('+name+')';tab.setAttribute('aria-label',tab.title);
  tab.onclick=()=>{
    if(pointer)return;
    active=i;hover=null;
    if(tool==='pan')setTool('draw');
    layout();paint();
    const target=fields===1?stack:canvas;
    target.focus({preventScroll:true});
    if(fields===3)target.scrollIntoView({block:'nearest'});
  };
  tabs.push(tab);$('tabs').append(tab)
});
wire(stack,-1);
all('i[data-icon]').forEach(el=>{
  const name=el.dataset.icon;el.outerHTML=name==='down'?icon(name).replace('<svg ','<svg class="down" '):icon(name)
});
all('[data-view]').forEach(b=>b.onclick=()=>{
  if(pointer)return;
  fields=Number(b.dataset.view);hover=null;
  layout();paint();
});
all('[data-mode]').forEach(b=>b.onclick=()=>{
  if(options.mode!==b.dataset.mode)changeRule(()=>options.mode=b.dataset.mode);
});
all('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
$('effect').onchange=e=>changeRule(()=>options.effect=e.target.value);
$('examples').onchange=e=>load(e.target.value);
$('bounds').onchange=e=>changeRule(()=>options.size=+e.target.value,true);
$('undo').onclick=undo;
$('clear').onclick=()=>{
  remember();seeds=seeds.map(()=>new Set());setTool('draw');
  frameZero();fit(true);display();
};
$('out').onclick=()=>zoomBy(.8);$('in').onclick=()=>zoomBy(1.25);
$('fit').onclick=()=>{fit();paint()};
$('magnification').onclick=()=>{zoom=1;paint()};
$('play').onclick=play;$('step').onclick=step;$('reset').onclick=reset;
$('stopLife').onclick=rewind;
$('tick').oninput=e=>seek(+e.target.value);
$('speed').oninput=()=>{slider($('speed'));$('rate').textContent=$('speed').value+'/s'};
$('speed').oninput();
// The introduction uses the same engine as the editor, with independent frames.
const contact=P.singleContact();
const linked=[E.initial(contact.boards,contact.opts)];
const isolated=[E.initial(contact.boards,contact.opts)];
for(let t=1;t<=5;t++){
  linked.push(E.advance(linked[t-1],contact.opts));
  isolated.push(E.advance(isolated[t-1],{...contact.opts,mode:'isolated'}));
}
const captions=[
  'The outlined square on B has two live neighbors. Link the planes and the cell at that same spot on A counts as a third.',
  'A’s only cell dies. Its last influence brings the outlined square on B to life. The block in isolation stays intact.',
  'Plane A is empty. The five cells on the linked plane rearrange themselves under their own local rules.',
  'Only three cells remain on the linked plane. The same four cells still form a square on the isolated plane.',
  'The two remaining cells on the linked plane each have just one neighbor. Neither can survive the next tick.',
  'One tick of contact changed the outcome. The isolated block still lives. The linked plane is empty.'
];
function illustrate(t){
  const boards=[linked[t].layers[0],isolated[t].layers[1],linked[t].layers[1]];
  ['sourceDemo','aloneDemo','linkedDemo'].forEach((id,i)=>{
    const cells=document.createDocumentFragment();
    for(let y=-1;y<=3;y++)for(let x=-2;x<=2;x++){
      const tile=document.createElement('i');
      if(boards[i].living.has(E.key(x,y)))tile.classList.add('living');
      if(t<=1&&x===0&&y===0)tile.classList.add('target');
      cells.append(tile)
    }
    $(id).replaceChildren(cells);
  });
  $('demoTime').value=t;slider($('demoTime'));
  $('demoTick').textContent='Tick '+t+' / 5';
  $('demoNote').textContent=captions[t];
  $('demoStep').innerHTML=t===5?icon('reset')+'Replay':icon('step')+'Step';
}
$('demoTime').oninput=e=>illustrate(+e.target.value);
$('demoStep').onclick=()=>illustrate((+$('demoTime').value+1)%6);
const welcome=$('welcome'),about=$('about'),guide=$('guide'),rules=$('rules');
const dialogs=[welcome,guide,about,rules,$('importer'),$('objectDialog')];
const library=window.MvoObjects.mount({
  pause:stop,
  capture:()=>current().layers.map(l=>Array.from(l.living,E.xy)),
  suggestedName:()=>docs.active.renamed?docs.active.name:'',
  onSaved(item){
    $('importer').close();
    if(savedView)morph.suspend();
    const cfg=docs.active.settings;
    cfg.preferred=cfg.preferred?.length===1?[cfg.preferred[0],item.id]:[item.id];
    tell('Saved “'+item.name+'”. Open Morph to try it.',5500);
  }
});
window.LifeImages.mount({
  colors,hues,slider,library,
  pause(){stop();morph.pausePreview()},
  canOpen:()=>!pointer&&!dialogs.some(d=>d.open),
  settings:()=>({active,limit:options.size||128,preview:!!savedView}),
  place(layers,title,here){
    if(!here){
      openImage(title,layers);
      return;
    }
    const [cx,cy]=options.size?[0,0]:center.map(Math.round);
    remember();
    layers.forEach((cells,i)=>{
      for(const [x,y] of cells)seeds[i].add(E.key(cx+x,cy+y,options.size));
    });
    setTool('draw');frameZero();fit(true);display();
    tell('Image added. Press Play to see it change.');
  }
});

const morph=window.LifeMorph.mount({
  sprites:window.PixelArt.sprites,slider,icon,library,
  begin(){
    if(pointer||dialogs.some(d=>d.open))return 0;
    savedView={zoom,center,span,running,fields};
    stop();hover=null;zoom=1;center=[0,0];
    tell('');layout();
    const base=current().layers.map(l=>l.living);
    let radius=4;
    for(const board of base)for(const p of board){
      const [x,y]=E.xy(p);
      radius=Math.max(radius,Math.abs(x),Math.abs(y));
    }
    return {limit:options.size||128,options,base,baseSpan:2*radius+5,
      id:docs.active.id,settings:docs.active.settings,tabs:docs.sources(current())};
  },
  draw(view,extent){
    span=options.size?options.size+1:extent;
    morphFrame={mixed:window.LifeMorph.composite(view),layers:view.boards.map((living,i)=>{
      const count=fmt(living.size);
      cards[i].pop.textContent=count+' cells';
      cards[i].total.textContent=count;cards[i].total.title=hues[i]+' · '+count+' cells';
      cards[i].hint.hidden=true;
      return {living,alpha:view.alphas[i],changed:new Set()};
    })};
    paint();
  },
  end(boards,scope,suspending){
    if(['#mvo','#morph'].includes(location.hash)){
      try{history.replaceState(null,'',location.pathname+location.search)}catch{}
    }
    const old=savedView;
    morphFrame=null;savedView=null;
    if(boards){
      remember();undoStack.at(-1).view=old;seeds=boards;
      if(scope>=0)active=scope;
      frameZero();setTool('draw');fit(true);
      tell(scope<0?'Starting pattern set. Press Play to let Life take over.':hues[scope]+' layer applied. Undo restores your edit.');
    }else{
      zoom=old.zoom;center=old.center;span=old.span;fields=old.fields;
    }
    layout();display();
    if(!boards&&old.running&&!suspending)play();
  }
});

$('morphActive').onclick=()=>morph.open(active);

// An inactive document owns its timeline and undo stack. Only the selected
// surface schedules animation frames. Restoring a tab never advances its clock.
function stash(){
  const morphScope=morph.suspend();
  stop();hover=null;
  docs.active.state={options,seeds,timeline,undoStack,fields,active,tool,zoom,center,span,
    speed:$('speed').value,morphScope};
}
function restore(focus=true){
  const state=docs.active.state;
  ({options,seeds,timeline,undoStack,fields,active,zoom,center,span}=state);
  docs.active.state=null;
  $('speed').value=state.speed;$('speed').oninput();
  tell('');setTool(state.tool);layout();shownSeeds=seeds;
  imageTabs.render(focus);display();
  if(state.morphScope!==null)morph.open(state.morphScope,true);
}
function activate(doc,focus){
  if(pointer||doc===docs.active)return;
  stash();docs.active=doc;restore(focus);
}
function openImage(title,cells=null){
  if(pointer)return;
  stash();
  docs.active=docs.create(title);
  // Copy the rule choices while keeping new drawings and clocks independent.
  options={...options,periods:options.periods.slice()};
  seeds=cells?cells.map(points=>new Set(points.map(([x,y])=>E.key(x,y,options.size))))
    :[new Set(),new Set(),new Set()];
  active=Math.max(0,seeds.findIndex(board=>board.size));
  fields=1;undoStack=[];frameZero();setTool('draw');layout();fit(true);
  shownSeeds=seeds;imageTabs.render(true);display();
  tell(cells?'Opened in a new tab. Edit a color or choose Morph.':'');
}
imageTabs=window.LifeDocuments.mount({
  docs,icon,activate,boards:()=>seeds,onRename:doc=>morph.renameTab(doc),
  add:()=>openImage('Untitled'),
  close(doc){
    if(pointer||docs.items.length===1)return;
    const selected=doc===docs.active;
    if(selected)stash();
    docs.close(doc);
    if(selected)restore();
    else imageTabs.render(true);
  },
  reopen(){
    if(pointer)return;
    const doc=docs.reopen();
    if(doc)activate(doc,true);
  }
});

// This independent neighborhood always uses classic Life, regardless of the editor settings.
function setupRules(){
  const examples=all('.ruleExamples button');
  const positions=['Top left','Top middle','Top right','Middle left','Center','Middle right','Bottom left','Bottom middle','Bottom right'];
  const living=new Set();
  const cells=positions.map((name,i)=>{
    const key=E.key(i%3-1,Math.floor(i/3)-1);
    const now=document.createElement('button'),next=document.createElement('span');
    now.setAttribute('aria-label',name+' cell');
    now.onclick=()=>{
      if(living.has(key))living.delete(key);
      else living.add(key);
      update();
    };
    $('ruleNow').append(now);
    $('ruleNext').append(next);
    return {key,now,next};
  });
  function update(){
    const future=E.evolve(living).living;
    cells.forEach(({key,now,next})=>{
      now.setAttribute('aria-pressed',living.has(key));
      next.classList.toggle('living',future.has(key));
    });
    const center=cells[4].key,alive=living.has(center),survives=future.has(center);
    const count=living.size-Number(alive);
    const outcome=alive
      ?(survives?'The center survives.':'The center dies.')
      :(survives?'The center comes to life.':'The center stays empty.');
    $('ruleResult').textContent=count+' live neighbor'+(count===1?'':'s')+'. '+outcome;
    const pattern=cells.map(({key},i)=>living.has(key)?i:'').join('');
    examples.forEach(b=>b.setAttribute('aria-pressed',pattern===b.dataset.cells));
  }
  function example(button){
    living.clear();
    for(const i of button.dataset.cells)living.add(cells[i].key);
    update();
  }
  examples.forEach(b=>b.onclick=()=>{
    example(b);
    const demo=rules.querySelector('.ruleDemo');
    if(demo.getBoundingClientRect().top<rules.querySelector('.modalbar').getBoundingClientRect().bottom){
      rules.scrollTop=demo.offsetTop-rules.querySelector('.modalbar').offsetHeight-8;
    }
  });
  // The calling dialog stays open underneath, preserving its state and focus on return.
  all('[aria-controls="rules"]').forEach(b=>b.onclick=()=>{
    example(examples[0]);
    rules.showModal();
    rules.scrollTop=0;
  });
  $('closeRules').onclick=$('backFromRules').onclick=()=>rules.close();
}
setupRules();
const welcomeKey='life-planes.skipWelcome';
const skipWelcome=$('skipWelcome'),showWelcome=$('showWelcome');
function syncWelcome(skip){
  skipWelcome.checked=skip;
  showWelcome.checked=!skip;
}
function saveWelcome(skip){
  syncWelcome(skip);
  try{
    if(skip)localStorage.setItem(welcomeKey,'1');
    else localStorage.removeItem(welcomeKey);
  }catch{} // The checkboxes still remember this choice for the current visit.
}
function openWelcome(){
  if(!skipWelcome.checked){
    welcome.showModal();
    welcome.scrollTop=0;
  }
}
try{syncWelcome(localStorage.getItem(welcomeKey)==='1')}catch{syncWelcome(false)}
skipWelcome.onchange=()=>saveWelcome(skipWelcome.checked);
showWelcome.onchange=()=>saveWelcome(!showWelcome.checked);
window.addEventListener('storage',e=>{
  if(e.key===welcomeKey||e.key===null)syncWelcome(e.newValue==='1');
});
$('begin').onclick=()=>welcome.close();
function showAbout(){
  if(about.open||savedView)return;
  stop();rules.close();welcome.close();guide.close();
  illustrate(0);about.showModal();about.scrollTop=0;
}
$('aboutButton').onclick=showAbout;
$('explore').onclick=$('closeAbout').onclick=()=>about.close();
about.onclose=()=>{
  if(location.hash==='#about'){
    try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  }
};
$('importer').addEventListener('close',()=>{
  if(location.hash==='#import'){
    try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  }
});
function showLinkedMode(){
  if(location.hash==='#import'){
    if(!$('importer').open){
      for(const dialog of dialogs)dialog.close();
      $('importButton').click();
    }
    return true;
  }
  if(location.hash==='#about'){showAbout();return true}
  if(!['#mvo','#morph'].includes(location.hash))return false;
  if(!savedView){
    for(const dialog of dialogs)dialog.close();
    $('morphButton').click();
  }
  return true;
}
window.addEventListener('hashchange',showLinkedMode);
$('help').onclick=()=>{stop();guide.showModal();guide.scrollTop=0};
$('close').onclick=()=>guide.close();
for(const dialog of dialogs)dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
};
document.addEventListener('keydown',e=>{
  if(savedView||pointer||dialogs.some(d=>d.open)||/INPUT|SELECT/.test(e.target.tagName)||e.altKey)return;
  if(e.ctrlKey||e.metaKey){if(e.key.toLowerCase()==='z'){e.preventDefault();undo()}return}
  if(e.key===' '&&e.target.tagName==='BUTTON')return;
  const actions={' ':play,n:step,r:reset,f:()=>$('fit').click(),d:()=>setTool('draw'),e:()=>setTool('erase'),m:()=>setTool('move'),h:()=>setTool('pan'),'+':()=>zoomBy(1.25),'=':()=>zoomBy(1.25),'-':()=>zoomBy(.8)};
  const action=actions[e.key.toLowerCase()];
  if(action){e.preventDefault();action()}
});
load('blank');
const resize=new ResizeObserver(paint);
for(const c of cards)resize.observe(c.canvas);
resize.observe(stack);
if(!showLinkedMode())openWelcome();
})();
