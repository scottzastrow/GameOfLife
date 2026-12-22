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
function suggestFilter({data,width,height}){
  let sum=0,count=0;
  for(let i=0;i<data.length;i+=4){
    if(data[i+3]<128)return 'all';
    const x=i/4%width,y=Math.floor(i/4/width);
    if(x===0||x===width-1||y===0||y===height-1){
      sum+=brightness(data[i],data[i+1],data[i+2]);
      count++;
    }
  }
  return sum/count>127?'dark':'light';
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

// A small original sprite gives the preview a working example before a file is chosen.
function butterfly(colors){
  const half=[
    '........b...', '.........b..', '.aa.......b.', '.aaaa......b',
    '.accca.....b', '..acccaa..bb', '..acbbbaa.bb', '...abbccabbc',
    '....aaaccbbc', '......bbbbbc', '....aaaacbbb', '...aaccab.bb',
    '...acccab..b', '...acabb...b', '....ab......', '...a........'
  ];
  const sample=document.createElement('canvas');
  sample.width=half[0].length*2-1;sample.height=half.length;
  const ctx=sample.getContext('2d');
  half.forEach((line,y)=>Array.from(line).forEach((letter,x)=>{
    if(letter==='.')return;
    ctx.fillStyle=colors['abc'.indexOf(letter)];
    ctx.fillRect(x,y,1,1);ctx.fillRect(sample.width-1-x,y,1,1);
  }));
  return sample;
}

function mount({colors,hues,settings,canOpen,pause,place,slider}){
  const $=id=>document.getElementById(id);
  const dialog=$('importer'),picker=$('imageFile'),size=$('imageSize'),filter=$('pixelFilter');
  const preview=$('imagePreview'),apply=$('placeImage'),cutoff=$('cutoff'),error=$('imageError');
  const sampler=document.createElement('canvas');
  const source=sampler.getContext('2d',{willReadFrequently:true});
  let image=null,converted=null,active=0,split=true,version=0;
  function release(){
    image?.close?.();image=null;converted=null;
    picker.value='';sampler.width=preview.width=1;
  }
  function sample(){
    const [width,height]=dimensions(image.width,image.height,+size.value);
    sampler.width=width;sampler.height=height;
    source.imageSmoothingEnabled=width<image.width||height<image.height;
    source.imageSmoothingQuality='high';
    source.drawImage(image,0,0,width,height);
    return source.getImageData(0,0,width,height);
  }
  function update(){
    if(!image)return;
    const pixels=sample(),{width,height}=pixels;
    const cells=convert(pixels,filter.value,+cutoff.value,split?-1:active);
    converted=cells;
    const count=cells.reduce((n,layer)=>n+layer.length,0);
    $('imageCount').textContent=count.toLocaleString('en-US')+(count===1?' cell':' cells');
    $('dimensions').textContent=width+' × '+height;
    $('cutoffRow').hidden=filter.value==='all';
    $('cutoffValue').textContent=cutoff.value;
    $('oneColor').setAttribute('aria-pressed',!split);
    $('allColors').setAttribute('aria-pressed',split);
    slider(size);slider(cutoff);
    apply.disabled=!count;
    preview.hidden=!count;error.hidden=!!count;
    if(!count)error.textContent='No cells selected. Try a different brightness or pixel setting.';
    const step=10;
    preview.width=width*step;preview.height=height*step;
    const ctx=preview.getContext('2d');
    cells.forEach((points,i)=>{
      ctx.fillStyle=colors[i];
      for(const [x,y] of points)ctx.fillRect((x+Math.floor(width/2))*step,(y+Math.floor(height/2))*step,9,9);
    });
    preview.setAttribute('aria-label',hues.map((h,i)=>h+' '+cells[i].length).join(', ')+' live cells');
  }
  function prepare(bitmap,name){
    image=bitmap;
    $('imageName').textContent=name;
    size.value=Math.min(+size.max,Math.max(image.width,image.height),64);
    filter.value=suggestFilter(sample());cutoff.value=128;
    update();
    if(apply.disabled&&filter.value!=='all'){filter.value='all';update()}
  }
  async function read(file){
    if(!file)return;
    const pending=++version;
    release();
    apply.disabled=true;preview.hidden=true;error.hidden=false;
    $('imageCount').textContent='';$('imageName').textContent=file.name;
    error.textContent='Reading image…';
    try{
      if(!/^image\/(png|jpeg|webp|gif|bmp)$/i.test(file.type))throw new Error('Unsupported format');
      const bitmap=await createImageBitmap(file);
      if(pending!==version||!dialog.open){bitmap.close();return}
      prepare(bitmap,file.name);
    }catch{
      if(pending!==version||!dialog.open)return;
      release();
      error.textContent='Choose a readable PNG, JPEG, WebP, GIF or BMP image.';
    }
  }
  function open(file){
    if(!canOpen())return;
    pause();
    const config=settings();
    active=config.active;size.max=config.limit;split=true;
    $('oneColor').textContent=hues[active]+' only';
    $('oneColor').style.setProperty('--tint',colors[active]);
    dialog.showModal();dialog.scrollTop=0;
    if(file)read(file);
    else prepare(butterfly(colors),'Sample butterfly');
  }
  $('importButton').onclick=()=>open();
  $('chooseImage').onclick=()=>picker.click();
  picker.onchange=()=>read(picker.files[0]);
  $('closeImport').onclick=()=>dialog.close();
  dialog.onclose=()=>{version++;release()};
  $('allColors').onclick=()=>{split=true;update()};
  $('oneColor').onclick=()=>{split=false;update()};
  size.oninput=filter.onchange=cutoff.oninput=update;
  apply.onclick=()=>{
    if(!converted||apply.disabled)return;
    place(converted);
    dialog.close();
  };
  document.addEventListener('dragover',e=>{
    if(e.dataTransfer.types.includes('Files'))e.preventDefault();
  });
  document.addEventListener('drop',e=>{
    const file=e.dataTransfer.files[0];
    if(!file)return;
    e.preventDefault();
    if(dialog.open)read(file);
    else open(file);
  });
}
const api={dimensions,layerFor,suggestFilter,convert,mount};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.LifeImages=api;
})(globalThis);
