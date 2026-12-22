/*
 * Life Planes — Drawing gestures and layer buttons
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
  'use strict';
  function bindStrokeEnd(host,current,finish){
    // Handle a finger lift even if capture was interrupted outside the canvas.
    const end=e=>{if(current()?.id===e.pointerId)finish()};
    for(const name of ['pointerup','pointercancel','lostpointercapture']){
      host.addEventListener(name,end,true);
    }
    host.addEventListener('blur',()=>{if(current())finish()});
  }
  // Leave the browser's default scrolling intact before any stroke can start.
  function bindCanvas(canvas,readOnly,handlers){
    for(const [event,handle] of Object.entries(handlers)){
      canvas.addEventListener(event,e=>{
        if(!readOnly())handle(e);
      });
    }
  }
  function bindLayer(button,select){
    let press=null,handled=false;
    button.addEventListener('pointerdown',e=>{
      handled=false;
      press=e.isPrimary&&e.button===0?e:null;
    });
    button.addEventListener('pointercancel',()=>{press=null});
    button.addEventListener('pointerup',e=>{
      if(press?.pointerId!==e.pointerId)return;
      const from=press;
      press=null;
      // A single release is sufficient, even if the browser never sends click.
      handled=true;
      const {clientX:x,clientY:y}=e;
      if(e.pointerType==='touch'&&Math.hypot(x-from.clientX,y-from.clientY)>14)return;
      const r=button.getBoundingClientRect();
      if(x<r.left||x>=r.right||y<r.top||y>=r.bottom)return;
      select();
    });
    button.addEventListener('click',e=>{
      // Keep keyboard, assistive and programmatic clicks, including View 3's Edit.
      const duplicate=handled&&e.detail>0;
      handled=false;
      if(!duplicate)select();
    });
  }
  const api={bindCanvas,bindLayer,bindStrokeEnd};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.EditorInput=api;
})(globalThis);
