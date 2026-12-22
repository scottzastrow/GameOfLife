/*
 * Life Planes — Two MVO histories on a shared timeline
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const H=node?require('./histories.js'):root.LifeHistories;
const objects=node?require('./objects.js'):root.MvoObjects;
function mount({sprites,library,begin,draw,end,slider,icon}){
  const $=id=>document.getElementById(id);
  const from=$('morphFrom'),to=$('morphTo'),clock=$('morphTime'),duration=$('morphDuration');
  const button=$('morphPlay'),toggle=$('morphButton'),link=$('linkObjects'),ticks=$('morphTicks');
  const repeat=$('morphRepeat'),note=$('morphNote');
  const playback=[button,$('morphStop'),clock,$('halfway'),$('useMorph')];
  let pair=null,position=0,request=0,preparing=0,start=0,config=null;
  const layer=$('morphLayer'),apply=$('useMorph'),timing=$('morphTiming');
  const hues=['Mint','Violet','Orange'];
  let choices=[],view,direction=1,holdUntil=0,scope=-1,auto=false;
  function saveSettings(){
    config.settings[scope]={from:from.value,to:to.value,ticks:ticks.value,duration:duration.value,
      linked:link.checked,repeat:repeat.checked,timing:timing.value,position,direction};
  }
  const choiceLabel=(s,fits)=>(s.tab?'Tab · ':'')+s.name+(fits?'':' · unbounded only');
  function populate(target,fallback={}){
    scope=target;layer.value=String(scope);
    const prefs=config.settings[scope]||fallback;
    const preferred=config.settings.preferred||[];
    delete config.settings.preferred;
    const tabs=config.tabs.filter(s=>objects.fits(s,config.limit));
    const self=tabs.find(s=>s.id===config.id);
    const other=tabs.find(s=>s!==self);
    choices=[...config.tabs,...sprites,...library.saved()];
    const first=preferred[0]||prefs.from||self?.id||sprites[0].name;
    const second=preferred[1]||prefs.to||other?.id||
      (self?.name===sprites[1].name?sprites[0].name:sprites[1].name);
    for(const [k,select] of [from,to].entries()){
      select.replaceChildren();
      for(const s of choices){
        const fits=objects.fits(s,config.limit);
        const option=new Option(choiceLabel(s,fits),s.id||s.name);
        option.disabled=!fits;
        select.add(option);
      }
      const valid=id=>Array.from(select.options).some(o=>o.value===id&&!o.disabled&&(!k||id!==from.value));
      select.value=[k?second:first,k?other?.id:self?.id,sprites[k].name,sprites[1-k].name].find(valid);
    }
    ticks.value=prefs.ticks||'100';duration.value=prefs.duration||'10';
    timing.value=prefs.timing||'midpoint';
    repeat.checked=prefs.repeat??(location.hash==='#mvo');
    link.checked=!!prefs.linked;
    apply.textContent=scope===-1?'Use as start':'Apply layer';
    apply.title=scope===-1?'Start Life with every visible cell on each layer. Undo restores the previous drawing.'
      :'Replace only '+hues[scope]+' on this tab. The other two layers stay in place.';
    return prefs.position||0;
  }
  function show(t){
    position=Math.max(0,Math.min(1,t));
    clock.value=Math.round(position*1000);slider(clock);
    view=H.sample(pair,position,scope,config.base,timing.value,direction);
    const a=+clock.value/10;
    $('morphPercent').textContent=a+'%';
    const first=view.settling&&view.backward?'1→0':view.firstTick;
    const last=view.settling&&!view.backward?'1→0':view.lastTick;
    $('firstTick').textContent='Tick '+first+' · '+((1000-clock.value)/10)+'%';
    $('lastTick').textContent='Tick '+last+' · '+a+'%';
    clock.setAttribute('aria-valuetext',$('firstName').textContent+' '+$('firstTick').textContent+
      ', '+$('lastName').textContent+' '+$('lastTick').textContent);
    draw(view,scope<0?pair.span:Math.max(pair.span,config.baseSpan));
  }
  function stop(){
    cancelAnimationFrame(request);request=0;holdUntil=0;
    cancelAnimationFrame(preparing);preparing=0;
  }
  function pause(t=position){
    stop();show(t);
    button.innerHTML=icon('play')+(position===1?'Replay':'Play morph');
  }
  const length=()=>Number(duration.value)*1000;
  function advance(now){
    if(now<holdUntil){request=requestAnimationFrame(advance);return}
    const t=(now-start)/length();
    if(t>=1){
      const edge=direction>0?1:0;
      if(!repeat.checked)return pause(edge);
      show(edge);direction*=-1;start=holdUntil=now+1100;
    }else show(direction>0?t:1-t);
    request=requestAnimationFrame(advance);
  }
  function play(intro=false){
    if(request)return pause();
    if(position===1){direction=1;show(0)}
    if(position===0)direction=1;
    holdUntil=performance.now()+(intro?900:0);
    start=holdUntil-(direction>0?position:1-position)*length();
    button.innerHTML=icon('pause')+'Pause';
    request=requestAnimationFrame(advance);
  }
  function describe(){
    note.textContent=scope>=0?hues[scope]+' changes. The other two colors stay in place.':link.checked
      ?'Matching colors can change survival across objects.'
      :timing.value==='midpoint'?'The incoming shape forms halfway and refines to the end.'
      :'Both histories play at the same speed in opposite directions.';
  }
  function load(t=0,autoplay=false,way=1){
    stop();pair=view=null;position=t;direction=way;auto=autoplay;
    const a=choices[from.selectedIndex],b=choices[to.selectedIndex];
    for(const [select,opposite] of [[from,to],[to,from]]){
      for(const opt of select.options)opt.disabled=opt.value===opposite.value||!objects.fits(choices[opt.index],config.limit);
    }
    objects.icon($('fromArt'),a);objects.icon($('toArt'),b);
    $('firstName').textContent=a.name;$('lastName').textContent=b.name;
    $('firstTick').textContent=$('lastTick').textContent='…';
    const iterator=H.prepare(a,b,config.limit,{options:config.options,ticks:+ticks.value,linked:link.checked});
    note.textContent='Recording both histories…';
    for(const el of playback)el.disabled=true;
    button.innerHTML=icon('clock')+'Recording';
    function collect(){
      const deadline=performance.now()+11;
      try{
        do{
          const result=iterator.next();
          if(result.done){
            pair=result.value;
            for(const el of playback)el.disabled=false;
            describe();
            pause(t);
            if(auto)play(true);
            return;
          }
        }while(performance.now()<deadline);
        preparing=requestAnimationFrame(collect);
      }catch(error){
        note.textContent=error.message;
        button.textContent='Play morph';
      }
    }
    collect();
  }
  function close(use,suspending=false){
    stop();saveSettings();
    const result=use?view.boards:null;
    pair=view=config=null;
    document.body.classList.remove('morphing');
    toggle.innerHTML=icon('morph')+'<span>Morph</span>';
    toggle.setAttribute('aria-label','Morph');
    toggle.title='Blend two histories of Life';
    end(result,scope,suspending);if(!suspending)toggle.focus({preventScroll:true});
  }
  function open(target=-1,resume=false){
    if(config)return;
    config=begin();
    if(!config)return;
    document.body.classList.add('morphing');
    toggle.innerHTML=icon('close')+'<span>Exit morph</span>';
    toggle.setAttribute('aria-label','Exit morph');toggle.title='Return to your previous drawing (Esc)';
    const demo=location.hash==='#mvo';
    const at=populate(target);
    const way=resume?config.settings[scope]?.direction||1:1;
    load(resume?at:0,demo&&!resume&&!matchMedia('(prefers-reduced-motion: reduce)').matches,way);
    if(!resume)from.focus({preventScroll:true});
  }
  toggle.onclick=()=>config?close(false):open();
  layer.onchange=()=>{
    saveSettings();
    const t=position,playing=!!request;
    populate(+layer.value,config.settings[scope]);load(t,playing,direction);
  };
  from.onchange=to.onchange=()=>load();
  link.onchange=ticks.onchange=()=>load(position,!!request,direction);
  timing.onchange=()=>{if(pair){describe();show(position)}};
  $('swapArt').onclick=()=>{
    const p=from.value;from.value=to.value;to.value=p;
    load(position===0?0:1-position);
  };
  clock.oninput=()=>pause(+clock.value/1000);
  $('halfway').onclick=()=>pause(.5);
  duration.onchange=()=>{if(request){holdUntil=0;start=performance.now()-(direction>0?position:1-position)*length()}};
  button.onclick=()=>play();
  $('morphStop').onclick=()=>{
    direction=1;auto=false;
    pause(0);
  };
  $('useMorph').onclick=()=>close(true);
  document.addEventListener('keydown',e=>{
    if(!config||document.querySelector('dialog[open]'))return;
    if(e.key==='Escape'&&e.target.tagName!=='SELECT')close(false);
    if(pair&&e.key===' '&&!/INPUT|SELECT|BUTTON/.test(e.target.tagName)){e.preventDefault();play()}
  });
  return {open,renameTab(doc){
    if(!config)return;
    const i=choices.findIndex(s=>s.tab&&s.id===doc.id);
    if(i<0)return;
    const item=choices[i];
    item.name=doc.name;
    for(const [select,id] of [[from,'firstName'],[to,'lastName']]){
      select.options[i].text=choiceLabel(item,objects.fits(item,config.limit));
      if(select.selectedIndex===i)$(id).textContent=item.name;
    }
    if(pair)show(position);
  },pausePreview(){
    auto=false;
    if(request)pause();
  },suspend(){
    if(!config)return null;
    const previous=scope;
    close(false,true);
    return previous;
  }};
}
const api={...H,mount};
if(node)module.exports=api;
else root.LifeMorph=api;
})(globalThis);
