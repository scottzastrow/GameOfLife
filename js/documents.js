/*
 * Life Planes — Independent image tabs and snapshots for Morph
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const E=node?require('./life.js'):root.Planes;
const art=node?require('./pixel-art.js'):root.PixelArt;

class Documents {
  constructor(){
    this.items=[];this.active=null;this.serial=0;this.closed=null;
  }
  uniqueName(base,except=null){
    let name=base;
    for(let n=2;this.items.some(d=>d!==except&&d.name===name);n++)name=base+' ('+n+')';
    return name;
  }
  rename(doc,title){
    const base=title.trim();
    if(!base||base===doc.name||!this.items.includes(doc))return false;
    doc.name=this.uniqueName(base,doc);
    doc.renamed=true;
    return true;
  }
  create(title){
    const name=this.uniqueName(title.trim()||'Untitled');
    const doc={id:'tab-'+(++this.serial),name,settings:{},state:null};
    this.items.push(doc);
    return doc;
  }
  close(doc){
    const i=this.items.indexOf(doc);
    if(i<0||this.items.length===1)return;
    this.closed={doc,i};
    this.items.splice(i,1);
    if(doc===this.active)this.active=this.items[Math.min(i,this.items.length-1)];
  }
  reopen(){
    if(!this.closed)return;
    const {doc,i}=this.closed;
    doc.name=this.uniqueName(doc.name);
    this.items.splice(i,0,doc);this.closed=null;
    return doc;
  }
  sources(frame){
    const entries=[this.active,...this.items.slice().reverse().filter(d=>d!==this.active)];
    const choices=[];
    for(const doc of entries){
      const layers=(doc===this.active?frame:doc.state.timeline.current).layers;
      if(!layers.some(l=>l.living.size))continue;
      if(layers.some(l=>l.living.size>128*128))continue;
      const planes=layers.map(layer=>Array.from(layer.living,E.xy));
      choices.push({id:doc.id,name:doc.name,tab:true,planes});
    }
    return choices;
  }
}
function thumbnail(canvas,boards){
  const size=32;
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  let radius=1;
  for(const board of boards)for(const p of board){
    const [x,y]=E.xy(p);
    radius=Math.max(radius,Math.abs(x),Math.abs(y));
  }
  const s=size/(radius*2+1);
  const seen=new Set();
  boards.forEach((board,i)=>{
    for(const p of board){
      const [x,y]=E.xy(p);
      ctx.fillStyle=seen.has(p)?'#fff':art.palette[i];
      ctx.fillRect(Math.floor((x+radius)*s),Math.floor((y+radius)*s),Math.ceil(s),Math.ceil(s));
      seen.add(p);
    }
  });
}
function mount({docs,activate,add,close,reopen,boards,icon,onRename}){
  const list=document.getElementById('imageTabs'),restore=document.getElementById('reopenTab');
  document.getElementById('newTab').onclick=add;
  restore.onclick=reopen;
  function render(focus=false){
    list.replaceChildren();
    restore.hidden=!docs.closed;
    if(docs.closed)restore.title='Reopen '+docs.closed.doc.name;
    let selected;
    docs.items.forEach((doc,i)=>{
      const wrap=document.createElement('div'),tab=document.createElement('button');
      wrap.className='imageTab';
      const active=doc===docs.active;
      tab.setAttribute('role','tab');tab.setAttribute('aria-selected',String(active));
      tab.setAttribute('aria-controls','imageEditor');tab.id=doc.id;
      tab.tabIndex=active?0:-1;
      const caption=document.createElement('span');
      const cells=active?boards():doc.state.seeds;
      if(cells.some(s=>s.size)){
        const thumb=document.createElement('canvas');
        thumb.setAttribute('aria-hidden','true');thumbnail(thumb,cells);tab.append(thumb);
      }
      tab.append(caption);wrap.append(tab);
      const pencil=document.createElement('button');
      pencil.className='tabRename';pencil.innerHTML=icon('draw');
      wrap.append(pencil);
      const x=document.createElement('button');
      function label(){
        caption.textContent=doc.name;
        tab.title=active?doc.name+' · Click to rename':doc.name;
        pencil.title='Rename '+doc.name;
        pencil.setAttribute('aria-label',pencil.title);
        x.title='Close '+doc.name;x.setAttribute('aria-label',x.title);
      }
      label();
      function edit(){
        if(wrap.querySelector('input'))return;
        const input=document.createElement('input');
        input.className='tabName';input.value=doc.name;
        input.setAttribute('aria-label','Tab name');
        input.setAttribute('enterkeyhint','done');
        input.autocomplete='off';input.spellcheck=false;
        function finish(save,focus=false){
          input.onblur=null;
          input.remove();
          if(save&&docs.rename(doc,input.value)){
            label();onRename(doc);
          }
          if(focus)(active?tab:pencil).focus({preventScroll:true});
        }
        input.onblur=()=>finish(true);
        input.onkeydown=e=>{
          e.stopPropagation();
          if(e.isComposing)return;
          if(e.key==='Enter'||e.key==='Escape'){
            e.preventDefault();finish(e.key==='Enter',true);
          }
        };
        wrap.append(input);input.focus();input.select();
      }
      pencil.onclick=edit;
      tab.onclick=()=>active?edit():activate(doc,true);
      tab.onkeydown=e=>{
        if(e.key==='F2'){e.preventDefault();edit();return}
        const n=docs.items.length;
        const j={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
        if(j===undefined)return;
        e.preventDefault();activate(docs.items[j],true);
      };
      if(docs.items.length>1){
        x.className='tabClose';
        x.innerHTML=icon('close');x.onclick=()=>close(doc);wrap.append(x);
      }
      if(active)selected=tab;
      list.append(wrap);
    });
    document.getElementById('imageEditor').setAttribute('aria-labelledby',selected.id);
    if(focus)selected.focus({preventScroll:true});
    const el=selected.parentElement;
    if(el.offsetLeft<list.scrollLeft)list.scrollLeft=el.offsetLeft;
    else if(el.offsetLeft+el.offsetWidth>list.scrollLeft+list.clientWidth)
      list.scrollLeft=el.offsetLeft+el.offsetWidth-list.clientWidth;
  }
  return {render};
}
const api={Documents,mount,thumbnail};
if(node)module.exports=api;
else root.LifeDocuments=api;
})(globalThis);
