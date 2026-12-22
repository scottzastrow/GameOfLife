/*
 * Life Planes — Interactive explanations of Conway’s rule, three agents and Morph
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const E=node?require('./life.js'):root.Planes;
const P=node?require('./patterns.js'):root.Patterns;

// The lesson displays the arithmetic alongside the result of the actual engine.
function terms(alive,n){
  return {three:Number(n===3),state:Number(alive),two:Number(n===2)};
}
function traceAgents(edit){
  const {opts}=P.setup('blank');
  const boards=Array.from({length:3},()=>P.seed('Blinker'));
  if(edit)boards[2].delete(E.key(1,0));
  const trace=[E.initial(boards,opts)];
  for(let tick=1;tick<=6;tick++)trace.push(E.advance(trace[tick-1],opts));
  return trace;
}

function mount({slider,icon,pause}){
  const $=id=>document.getElementById(id),all=sel=>Array.from(document.querySelectorAll(sel));
  const about=$('about');
  const tabs=all('#aboutTopics [role=tab]');
  function drawGrid(id,living,top=-2,mark=false){
    const cells=document.createDocumentFragment();
    for(let y=top;y<top+5;y++)for(let x=-2;x<=2;x++){
      const tile=document.createElement('i');
      if(living.has(E.key(x,y)))tile.classList.add('living');
      if(mark&&x===0&&y===0)tile.classList.add('target');
      cells.append(tile);
    }
    $(id).replaceChildren(cells);
  }
  function stepButton(id,replay){
    $(id).innerHTML=replay?icon('reset')+'Replay':icon('step')+'Step';
  }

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
      drawGrid(id,boards[i].living,-1,t<=1);
    });
    $('demoTime').value=t;slider($('demoTime'));
    $('demoTick').textContent='Tick '+t+' / 5';
    $('demoNote').textContent=captions[t];
    stepButton('demoStep',t===5);
  }
  $('demoTime').oninput=e=>illustrate(+e.target.value);
  $('demoStep').onclick=()=>illustrate((+$('demoTime').value+1)%6);

  const traces=[traceAgents(false),traceAgents(true)];
  const captionsByTick=[
    'Start with three blinkers. Toggle the orange cell at any tick to compare both histories.',
    'Mint reads orange. Toggle the edit to see whether the rightmost mint cell survives.',
    'Violet reads mint’s previous pattern. Toggle the orange edit to see its effect on violet.',
    'Orange reads violet, completing the loop. Toggle the edit to compare the counts for all three agents.',
    'Mint and violet update together. They both read the previous tick, so neither can see a new cell from this tick.',
    'Only mint updates. Violet and orange keep their patterns until their clocks call for a change.',
    'All three agents update together. Toggle the orange edit to see how their histories diverged.'
  ];
  function showAgents(t){
    const trace=traces[Number($('editAgent').checked)];
    const frame=trace[t];
    frame.layers.forEach((layer,i)=>{
      const id=['agentA','agentB','agentC'][i];
      drawGrid(id,layer.living);
      const phase=!t?'start':layer.turns===trace[t-1].layers[i].turns?'wait':'update';
      $(id).nextElementSibling.textContent=layer.living.size+' live · '+phase;
    });
    $('agentTime').value=t;slider($('agentTime'));
    $('agentTick').textContent='Tick '+t+' / 6';
    $('agentNote').textContent=captionsByTick[t];
    stepButton('agentStep',t===6);
  }
  $('agentTime').oninput=$('editAgent').onchange=()=>showAgents(+$('agentTime').value);
  $('agentStep').onclick=()=>showAgents((+$('agentTime').value+1)%7);

  // Compute this example only on demand. It never reads the user's open tabs.
  let pair=null;
  function showBlend(){
    const history=root.LifeHistories,art=root.PixelArt.sprites;
    if(!pair)pair=history.plan(art[0],art[1]);
    const t=+$('blendTime').value;
    for(const method of ['linear','midpoint']){
      const view=history.sample(pair,t/100,-1,null,method);
      const canvas=$(method+'Demo'),ctx=canvas.getContext('2d');
      const size=canvas.width/pair.span,center=(pair.span-1)/2;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      for(const [p,color] of history.composite(view)){
        const [x,y]=E.xy(p);
        ctx.fillStyle=color;
        ctx.fillRect((x+center)*size,(y+center)*size,size-1,size-1);
      }
      $(method+'Tick').textContent='Ticks '+view.firstTick+' / '+(view.settling?'1→0':view.lastTick);
    }
    $('flowerWeight').textContent='Flower '+(100-t)+'%';
    $('butterflyWeight').textContent='Butterfly '+t+'%';
    slider($('blendTime'));
  }
  $('blendTime').oninput=showBlend;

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
      const {three,state,two}=terms(alive,count);
      $('ruleValues').textContent='n = '+count+'     s′ = '+three+' + '+state+' × '+two+' = '+Number(survives);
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
      const demo=$('rules').querySelector('.ruleDemo');
      if(demo.getBoundingClientRect().top<about.querySelector('.modalbar').getBoundingClientRect().bottom){
        about.scrollTop=demo.offsetTop-about.querySelector('.modalbar').offsetHeight-8;
      }
    });
    return ()=>example(examples[0]);
  }
  const startRules=setupRules();
  function selectTopic(tab){
    tabs.forEach(button=>{
      const selected=button===tab;
      button.setAttribute('aria-selected',selected);
      button.tabIndex=selected?0:-1;
      $(button.getAttribute('aria-controls')).hidden=!selected;
    });
    if(tab===$('blendTab'))showBlend();
    about.scrollTop=0;
  }
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>selectTopic(tab);
    tab.onkeydown=e=>{
      const index={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
      if(!Number.isInteger(index))return;
      e.preventDefault();
      selectTopic(tabs[index]);
      tabs[index].focus({preventScroll:true});
    };
  });
  function open(tab=tabs[0]){
    if(about.open){
      selectTopic(tab);tab.focus({preventScroll:true});
      return;
    }
    pause();
    startRules();
    $('editAgent').checked=false;
    $('blendTime').value=50;
    for(const item of all('#about details'))item.open=false;
    showAgents(0);illustrate(0);selectTopic(tab);
    about.showModal();tab.focus({preventScroll:true});about.scrollTop=0;
  }
  all('[aria-controls="about"]').forEach(button=>button.onclick=()=>open());
  $('backFromAbout').onclick=$('closeAbout').onclick=()=>about.close();
  const topics=new Map([['#about',$('mathTab')],['#about-agents',$('agentsTab')],['#about-morph',$('blendTab')]]);
  about.onclose=()=>{
    if(topics.has(location.hash)){
      try{history.replaceState(null,'',location.pathname+location.search)}catch{}
    }
  };
  return function openLinkedLesson(){
    const topic=topics.get(location.hash);
    if(!topic)return false;
    open(topic);
    return true;
  };
}
if(node)module.exports={traceAgents,terms};
else root.LifeAbout={mount};
})(globalThis);
