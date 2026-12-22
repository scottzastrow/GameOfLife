/*
 * Life Planes — Local three-channel pixel art library
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const art=node?require('./pixel-art.js'):root.PixelArt;
const E=node?require('./life.js'):root.Planes;
const prefix='life-planes.mvo.v1.';
const colors=['Mint','Violet','Orange'];
function object(name,planes){
  if(!name||typeof name!=='string'||!name.trim()||name.length>40)throw new Error('Give your object a name of up to 40 characters.');
  if(!Array.isArray(planes)||planes.length!==3)throw new Error('An MVO object needs three layers.');
  const missing=colors.filter((_,i)=>!planes[i]?.length);
  if(missing.length)throw new Error('Add '+missing.join(' and ').toLowerCase()+' to complete the three colors.');
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  const copy=planes.map(layer=>{
    if(!Array.isArray(layer)||layer.length>128*128)throw new Error('Keep the artwork within 128 × 128 cells.');
    const unique=new Set();
    for(const pair of layer){
      if(!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isSafeInteger))throw new Error('Use whole grid positions.');
      const [x,y]=pair;
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
      unique.add(E.key(x,y));
    }
    return Array.from(unique,E.xy);
  });
  if(r-l>=128||b-t>=128)throw new Error('Keep the artwork within 128 × 128 cells.');
  // Preserve the position of a centered image, including intentional padding.
  // Translate distant drawings as one unit if needed to fit the format.
  const dx=l< -64||r>63?l+Math.floor((r-l+1)/2):0;
  const dy=t< -64||b>63?t+Math.floor((b-t+1)/2):0;
  const points=copy.map(layer=>layer.map(([x,y])=>[x-dx,y-dy]));
  return {name:name.trim(),planes:points};
}
function fits(item,limit){
  return !item.planes||limit!==13||item.planes.every(cells=>cells.every(([x,y])=>Math.abs(x)<=6&&Math.abs(y)<=6));
}
function icon(canvas,item){
  if(!item.planes)return root.LifeImages.renderIcon(canvas,item);
  if(item.tab)return root.LifeDocuments.thumbnail(canvas,item.planes.map(layer=>new Set(layer.map(([x,y])=>E.key(x,y)))));
  let radius=1;
  for(const layer of item.planes)for(const [x,y] of layer)radius=Math.max(radius,Math.abs(x),Math.abs(y));
  canvas.width=canvas.height=2*radius+1;
  const ctx=canvas.getContext('2d'),seen=new Set();
  item.planes.forEach((cells,i)=>{
    for(const [x,y] of cells){
      const p=E.key(x,y);
      ctx.fillStyle=seen.has(p)?'#ffffff':art.palette[i];
      ctx.fillRect(radius+x,radius+y,1,1);seen.add(p);
    }
  });
}
function list(storage){
  const items=[];
  for(let i=0;i<storage.length;i++){
    const key=storage.key(i);
    if(!key?.startsWith(prefix))continue;
    try{
      const {name,planes}=JSON.parse(storage.getItem(key));
      items.push({...object(name,planes),id:key});
    }catch{} // Skip a damaged entry without touching other drawings.
  }
  return items.sort((a,b)=>a.name.localeCompare(b.name));
}
function mount({capture,pause,onSaved,suggestedName}){
  const $=id=>document.getElementById(id);
  const dialog=$('objectDialog'),name=$('objectName'),save=$('storeObject');
  const note=$('objectNote'),menu=$('myObjects'),remove=$('removeObject');
  let draft,limit=128;
  const saved=()=>{try{return list(root.localStorage)}catch{return []}};
  function refresh(selected=menu.value){
    const items=saved();
    menu.replaceChildren(new Option('My objects ('+items.length+')',''));
    for(const item of items){
      const opt=new Option(item.name,item.id);
      if(!fits(item,limit)){opt.disabled=true;opt.text+=' · unbounded only'}
      menu.add(opt);
    }
    $('savedRow').hidden=!items.length;
    menu.value=items.some(item=>item.id===selected&&fits(item,limit))?selected:'';
    remove.disabled=!menu.value;
    remove.textContent='Delete';
    const item=items.find(it=>it.id===menu.value);
    $('savedPreview').hidden=!item;
    if(item)icon($('savedPreview'),item);
  }
  menu.onchange=()=>refresh();
  remove.onclick=()=>{
    if(!menu.value)return;
    if(remove.textContent!=='Confirm'){remove.textContent='Confirm';return}
    try{root.localStorage.removeItem(menu.value);refresh('');menu.dispatchEvent(new Event('change'))}
    catch{$('savedNote').textContent='This browser could not delete the object.'}
  };
  function open(planes,suggested=''){
    pause();
    name.value=suggested.slice(0,40);name.disabled=save.disabled=false;
    $('objectCounts').replaceChildren();
    colors.forEach((label,i)=>{
      const span=document.createElement('span');span.style.color=art.palette[i];
      span.textContent=label+' '+planes[i].length;
      $('objectCounts').append(span);
    });
    $('objectPreview').hidden=true;
    note.textContent='Saved on this browser. Pick your object in either Morph menu.';
    try{
      draft=object('Drawing',planes);
      icon($('objectPreview'),draft);$('objectPreview').hidden=false;
    }catch(err){
      draft=null;name.disabled=save.disabled=true;note.textContent=err.message;
    }
    dialog.showModal();
    if(draft)name.focus();
  }
  $('saveObject').onclick=()=>open(capture(),suggestedName());
  $('cancelObject').onclick=()=>dialog.close();
  $('objectForm').onsubmit=e=>{
    e.preventDefault();
    if(!draft)return;
    let item;
    try{
      item=object(name.value,draft.planes);
      if([...art.sprites,...saved()].some(s=>s.name.toLowerCase()===item.name.toLowerCase())){
        note.textContent='That name is in use. Choose another name.';return;
      }
    }catch(err){note.textContent=err.message;return}
    try{
      item.id=prefix+Date.now()+'-'+Math.random().toString(36).slice(2);
      root.localStorage.setItem(item.id,JSON.stringify(item));
    }catch{note.textContent='Storage is unavailable or full. Your drawing is still here.';return}
    dialog.close();refresh(item.id);onSaved(item);
  };
  return {saved,open,refresh(size){limit=size;refresh('')},
    selected:()=>saved().find(item=>item.id===menu.value)};
}
const api={object,fits,icon,list,mount};
if(node)module.exports=api;
else root.MvoObjects=api;
})(globalThis);
