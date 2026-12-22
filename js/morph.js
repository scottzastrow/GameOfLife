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
  const playback=[button,clock,$('halfway'),$('useMorph')];
  let pair=null,position=0,request=0,preparing=0,start=0,config=null;
  let choices=[],preferred=[],view,direction=1,holdUntil=0;
  function populate(){
    choices=[...sprites,...library.saved()];
    const values=[preferred[0]||from.value,preferred[1]||to.value];
    for(const [k,select] of [from,to].entries()){
      select.replaceChildren();
      for(const s of choices){
        const fits=objects.fits(s,config.limit);
        const option=new Option(s.name+(fits?'':' · unbounded only'),s.id||s.name);
        option.disabled=!fits;
        select.add(option);
      }
      const value=values[k];
      if(Array.from(select.options).some(o=>o.value===value&&!o.disabled))select.value=value;
      else select.selectedIndex=k;
    }
    if(from.value===to.value)to.selectedIndex=from.selectedIndex===1?0:1;
    preferred=[];
  }
  function show(t){
    position=Math.max(0,Math.min(1,t));
    clock.value=Math.round(position*1000);slider(clock);
    view=H.sample(pair,position);
    const a=+clock.value/10;
    $('morphPercent').textContent=a+'%';
    $('firstTick').textContent='Tick '+view.firstTick+' · '+((1000-clock.value)/10)+'%';
    $('lastTick').textContent='Tick '+view.lastTick+' · '+a+'%';
    clock.setAttribute('aria-valuetext',$('firstName').textContent+' '+$('firstTick').textContent+
      ', '+$('lastName').textContent+' '+$('lastTick').textContent);
    draw(view,pair.span);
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
  function load(t=0,autoplay=false){
    stop();pair=view=null;position=t;direction=1;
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
            note.textContent=link.checked
              ?'Matching colors add a neighbor across objects. The link peaks halfway.'
              :'Each object follows its own MVO rules. The second history plays in reverse.';
            pause(t);
            if(autoplay)play(true);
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
  function close(use){
    stop();
    const result=use?view.boards:null;
    pair=view=config=null;
    document.body.classList.remove('morphing');
    toggle.innerHTML=icon('morph')+'<span>Morph</span>';
    toggle.setAttribute('aria-label','Morph');
    toggle.title='Blend two histories of Life';
    end(result);toggle.focus({preventScroll:true});
  }
  toggle.onclick=()=>{
    if(config)return close(false);
    config=begin();
    if(!config)return;
    document.body.classList.add('morphing');
    toggle.innerHTML=icon('close')+'<span>Exit morph</span>';
    toggle.setAttribute('aria-label','Exit morph');toggle.title='Return to your previous drawing (Esc)';
    const demo=location.hash==='#mvo';
    if(demo)repeat.checked=true;
    populate();load(0,demo&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
    from.focus({preventScroll:true});
  };
  from.onchange=to.onchange=()=>load();
  link.onchange=ticks.onchange=()=>load(position,!!request);
  $('swapArt').onclick=()=>{
    const p=from.value;from.value=to.value;to.value=p;
    load(position===0?0:1-position);
  };
  clock.oninput=()=>{direction=1;pause(+clock.value/1000)};
  $('halfway').onclick=()=>{direction=1;pause(.5)};
  duration.onchange=()=>{if(request){holdUntil=0;start=performance.now()-(direction>0?position:1-position)*length()}};
  button.onclick=()=>play();
  $('useMorph').onclick=()=>close(true);
  document.addEventListener('keydown',e=>{
    if(!config)return;
    if(e.key==='Escape'&&e.target.tagName!=='SELECT')close(false);
    if(pair&&e.key===' '&&!/INPUT|SELECT|BUTTON/.test(e.target.tagName)){e.preventDefault();play()}
  });
  return {prefer(id){
    preferred=preferred.length===1?[preferred[0],id]:[id];
  }};
}
const api={...H,mount};
if(node)module.exports=api;
else root.LifeMorph=api;
})(globalThis);
