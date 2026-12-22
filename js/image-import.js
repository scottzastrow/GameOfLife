/*
 * Life Planes — Local image conversion and preview
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
'use strict';

function dimensions(width,height,edge){
  const scale=edge/Math.max(width,height);
  return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
}
const brightness=(r,g,b)=>.2126*r+.7152*g+.0722*b;
function layerFor(r,g,b){
  // Group hues by their dominant channel. Use three tones for gray artwork.
  if(Math.max(r,g,b)-Math.min(r,g,b)<20){
    const level=brightness(r,g,b);
    return level<85?1:level<170?2:0;
  }
  if(g>=r&&g>=b)return 0;
  return b>r?1:2;
}
function convert({data,width,height},filter,threshold,layer=-1){
  const cells=[[],[],[]];
  for(let i=0;i<data.length;i+=4){
    if(data[i+3]<128)continue;
    const r=data[i],g=data[i+1],b=data[i+2],level=brightness(r,g,b);
    if((filter==='dark'&&level>threshold)||(filter==='light'&&level<threshold))continue;
    const index=layer<0?layerFor(r,g,b):layer;
    cells[index].push([i/4%width-Math.floor(width/2),Math.floor(i/4/width)-Math.floor(height/2)]);
  }
  return cells;
}

// Read the format from the file itself. The picker can supply an empty MIME type.
function format(bytes){
  const ascii=(i,n)=>String.fromCharCode(...bytes.slice(i,i+n));
  if(ascii(0,8)==='\x89PNG\r\n\x1a\n')return 'PNG';
  if(ascii(0,3)==='\xff\xd8\xff')return 'JPEG';
  if(['GIF87a','GIF89a'].includes(ascii(0,6)))return 'GIF';
  if(ascii(0,4)==='RIFF'&&ascii(8,4)==='WEBP')return 'WebP';
  if(ascii(0,2)==='BM')return 'BMP';
  return null;
}

// These presets use the same sampling convention in the importer and in Morph.
function resample(picture,width,height){
  if(picture.width===width&&picture.height===height)return picture;
  const data=new Uint8ClampedArray(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const u=Math.floor((x+.5)*picture.width/width);
    const v=Math.floor((y+.5)*picture.height/height);
    const i=(v*picture.width+u)*4;
    data.set(picture.data.subarray(i,i+4),(y*width+x)*4);
  }
  return {width,height,data};
}
function renderIcon(canvas,sprite){
  canvas.width=sprite.width;canvas.height=sprite.height;
  canvas.getContext('2d').putImageData(new ImageData(sprite.data,sprite.width,sprite.height),0,0);
}
function measure(pictures,limit,requested=0){
  const width=Math.max(...pictures.map(p=>p?.width||0));
  const height=Math.max(...pictures.map(p=>p?.height||0));
  if(!width||!height)return {width:1,height:1,native:0,scale:1};
  const native=Math.max(width,height),edge=Math.min(limit,requested||native);
  const [w,h]=dimensions(width,height,edge);
  return {width:w,height:h,native,scale:edge/native};
}
// Scale all files together. Do not stretch smaller layers to fill the frame.
function compose(pictures,layout,filter,threshold,target,sample=resample){
  const cells=[[],[],[]];
  pictures.forEach((picture,i)=>{
    if(!picture)return;
    const pixels=sample(picture,Math.max(1,Math.round(picture.width*layout.scale)),Math.max(1,Math.round(picture.height*layout.scale)));
    const split=convert(pixels,filter,threshold,target==='slots'?i:target);
    split.forEach((layer,j)=>{if(layer.length)cells[j]=layer});
  });
  return cells;
}
function mount({colors,hues,settings,canOpen,pause,place,slider,library}){
  const $=id=>document.getElementById(id);
  const dialog=$('importer'),picker=$('imageFile'),size=$('imageSize'),filter=$('pixelFilter');
  const preview=$('imagePreview'),apply=$('placeImage'),cutoff=$('cutoff'),error=$('imageError');
  const sampler=document.createElement('canvas'),source=sampler.getContext('2d',{willReadFrequently:true});
  const art=root.PixelArt.sprites,buttons=[],slots=[];
  let inputs=[],active=0,slot=0,mode='all',limit=128,version=0;
  const reading=new Set(),save=$('saveImport');
  let picked=null;
  const index=()=>mode==='slots'?slot+1:0;
  function clearSelection(){
    if(!picked)return;
    picked=null;library.refresh(limit);
  }
  function release(){
    version++;reading.clear();
    inputs.forEach(item=>item?.bitmap?.close());inputs=[];
    picker.value='';sampler.width=preview.width=1;
  }
  function sample(image,width,height){
    if(image.data)return resample(image,width,height);
    sampler.width=width;sampler.height=height;
    source.imageSmoothingEnabled=false;
    source.drawImage(image.bitmap,0,0,width,height);
    return source.getImageData(0,0,width,height);
  }
  function update(){
    const multiple=mode==='slots'&&!picked,selected=picked||inputs[index()];
    const pictures=multiple?inputs.slice(1):[inputs[0]];
    const target=multiple?'slots':mode==='all'?-1:active;
    const requested=size.value==='custom'?+$('customEdge').value:+size.value;
    const layout=measure(pictures,limit,requested);
    let {width,height,native}=layout;
    const cells=picked?.planes||compose(pictures,layout,filter.value,+cutoff.value,target,sample);
    if(picked){
      let radius=1;
      for(const plane of cells)for(const [x,y] of plane)radius=Math.max(radius,Math.abs(x),Math.abs(y));
      width=height=radius*2+1;
    }
    $('gridPicker').hidden=$('filterRow').hidden=save.hidden=!!picked;
    const count=cells.reduce((n,layer)=>n+layer.length,0);
    $('imageCount').textContent=count.toLocaleString('en-US')+(count===1?' cell':' cells');
    $('imageName').textContent=selected?.name||(multiple?'Choose a picture for '+hues[slot]:'');
    $('dimensions').textContent=pictures.some(Boolean)?width+' × '+height:'';
    size.options[0].text=native>limit?'Fit to '+limit:'Original';
    $('customRow').hidden=!!picked||size.value!=='custom';
    $('cutoffRow').hidden=!!picked||filter.value==='all';
    $('cutoffValue').textContent=cutoff.value;
    $('layerSlots').hidden=!multiple;
    $('filePrompt').textContent=picked?'Saved MVO object · All layers preserved':multiple?'Choose a layer, then a file or preset.':'PNG, GIF, WebP, BMP or JPEG · First frame only';
    $('chooseImage').title=multiple?'Choose image for '+hues[slot]:'Choose an image from your device';
    for(const b of dialog.querySelectorAll('[data-target]'))b.setAttribute('aria-pressed',b.dataset.target===mode);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',selected===art[i]));
    slots.forEach((b,i)=>{
      b.setAttribute('aria-pressed',slot===i);
      b.lastElementChild.textContent=inputs[i+1]?.name||'Empty';
    });
    slider($('customEdge'));slider(cutoff);
    preview.hidden=!count;error.hidden=!!count;
    apply.disabled=save.disabled=!count||reading.size>0;
    save.onclick=()=>{if(!save.disabled)library.open(cells,selected?.bitmap?selected.name.replace(/\.[^.]+$/,''):'')};
    if(!count)error.textContent=pictures.some(Boolean)?'No cells selected. Try another brightness or pixel setting.':'Select a layer and choose an image or a preset for it.';
    const step=10;
    preview.width=width*step;preview.height=height*step;
    const ctx=preview.getContext('2d'),filled=new Set();
    cells.forEach((points,i)=>{
      for(const [x,y] of points){
        const pos=y*width+x;
        ctx.fillStyle=filled.has(pos)?'#ffffff':colors[i];
        filled.add(pos);
        ctx.fillRect((x+Math.floor(width/2))*step,(y+Math.floor(height/2))*step,9,9);
      }
    });
    preview.setAttribute('aria-label',hues.map((h,i)=>h+' '+cells[i].length).join(', ')+' live cells');
    const name=multiple?pictures.filter(Boolean).map(p=>p.name).join(' + '):selected?.name;
    apply.onclick=()=>{
      if(!count||apply.disabled)return;
      dialog.close();
      place(cells,name||'Image',$('importHere').checked);
    };
  }
  function setInput(image,at=index()){
    clearSelection();reading.delete(at);inputs[at]?.bitmap?.close();
    inputs[at]=image;
    if(at===0){size.value='0';filter.value='all';cutoff.value=128}
    update();
  }
  function chooseLayer(i){
    slot=i;update();
  }
  art.forEach(sprite=>{
    const b=document.createElement('button'),canvas=document.createElement('canvas');
    b.title=sprite.name;b.setAttribute('aria-label',sprite.name);
    b.onclick=()=>setInput(sprite);
    renderIcon(canvas,sprite);b.append(canvas);buttons.push(b);$('artShelf').append(b);
  });
  hues.forEach((name,i)=>{
    const b=document.createElement('button');
    b.style.setProperty('--tint',colors[i]);b.textContent=name;
    b.append(document.createElement('span'));b.onclick=()=>chooseLayer(i);
    slots.push(b);$('layerSlots').append(b);
  });
  async function read(file){
    if(!file)return;
    const pending=version,at=index();
    if(reading.has(at))return;
    reading.add(at);
    picker.value='';apply.disabled=save.disabled=true;preview.hidden=true;error.hidden=false;
    error.textContent='Reading image…';
    let bitmap;
    try{
      const kind=format(new Uint8Array(await file.slice(0,12).arrayBuffer()));
      if(!kind)throw new Error('Unsupported format');
      bitmap=await createImageBitmap(file);
      if(pending!==version||!dialog.open||!reading.has(at)){bitmap.close();return}
      setInput({bitmap,width:bitmap.width,height:bitmap.height,name:file.name},at);
    }catch{
      bitmap?.close();
      if(pending!==version||!dialog.open||!reading.has(at))return;
      reading.delete(at);apply.disabled=save.disabled=true;preview.hidden=true;error.hidden=false;
      error.textContent='Choose a readable PNG, JPEG, WebP, GIF or BMP image.';
    }
  }
  function open(file){
    if(!canOpen())return;
    pause();
    $('importHere').checked=false;
    apply.textContent='Open in new tab';
    const config=settings();
    $('importHere').parentElement.hidden=config.preview;
    active=slot=config.active;limit=config.limit;mode='all';
    inputs=[null,null,null,null];picked=null;library.refresh(limit);
    $('customEdge').max=limit;$('customEdge').value=Math.min(32,limit);
    for(const opt of size.options)opt.hidden=opt.disabled=+opt.value>limit;
    $('oneColor').textContent=hues[active]+' only';
    $('oneColor').style.setProperty('--tint',colors[active]);
    dialog.showModal();dialog.scrollTop=0;
    setInput(file?null:art.find(s=>s.name==='Butterfly'));
    if(file)read(file);
  }
  $('myObjects').addEventListener('change',()=>{
    const item=library.selected();
    if(item&&!root.MvoObjects.fits(item,limit))return;
    picked=item||null;
    if(picked){mode='all';version++;reading.clear()}
    update();
  });
  $('importHere').onchange=()=>{
    apply.textContent=$('importHere').checked?'Add to canvas':'Open in new tab';
  };
  $('importButton').onclick=()=>open();
  $('chooseImage').onclick=()=>picker.click();
  picker.onchange=()=>read(picker.files[0]);
  $('closeImport').onclick=()=>dialog.close();
  dialog.onclose=()=>{release();apply.onclick=save.onclick=null};
  for(const b of dialog.querySelectorAll('[data-target]'))b.onclick=()=>{
    if(picked||mode!==b.dataset.target){clearSelection();mode=b.dataset.target;update()}
  };
  size.onchange=filter.onchange=cutoff.oninput=$('customEdge').oninput=update;
  document.addEventListener('dragover',e=>{
    if(e.dataTransfer.types.includes('Files'))e.preventDefault();
  });
  document.addEventListener('drop',e=>{
    if(!e.dataTransfer.files.length)return;
    e.preventDefault();
    if($('objectDialog').open)return;
    if(e.dataTransfer.files.length>1){
      if(!dialog.open)open();
      if(!dialog.open)return;
      clearSelection();mode='slots';update();
      error.hidden=false;error.textContent='Choose one file at a time for each color.';
      preview.hidden=true;apply.disabled=save.disabled=true;return;
    }
    if(dialog.open)read(e.dataTransfer.files[0]);
    else open(e.dataTransfer.files[0]);
  });
}
const api={dimensions,layerFor,convert,format,resample,measure,compose,renderIcon,mount};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.LifeImages=api;
})(globalThis);
