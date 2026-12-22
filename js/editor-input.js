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
  function bindLayer(button,select){
    // Mouse, keyboard, assistive technology and browsers without Touch Events.
    button.addEventListener('click',select);
    let start=null;
    button.addEventListener('touchstart',e=>{
      start=e.touches.length===1?e.touches[0]:null;
    },{passive:true});
    const cancel=()=>{start=null};
    button.addEventListener('touchcancel',cancel);
    button.addEventListener('pointercancel',cancel);
    button.addEventListener('touchend',e=>{
      const from=start;
      start=null;
      if(!from||!e.cancelable||e.touches.length||e.changedTouches.length!==1)return;
      const {identifier,clientX:x,clientY:y}=e.changedTouches[0];
      if(identifier!==from.identifier||Math.hypot(x-from.clientX,y-from.clientY)>14)return;
      const r=button.getBoundingClientRect();
      if(x<r.left||x>=r.right||y<r.top||y>=r.bottom)return;
      // Select once, before View 3 scrolls. Suppress the delayed compatibility click.
      e.preventDefault();
      select();
    },{passive:false});
  }
  const api={bindLayer,bindStrokeEnd};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.EditorInput=api;
})(globalThis);
