(() => {
  const canvas = document.getElementById("drawing-canvas");
  const ctx = canvas.getContext("2d");
  const color = document.getElementById("brush-color");
  const size = document.getElementById("brush-size");
  let drawing = false, last = null;

  function point(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX-r.left)*canvas.width/r.width, y: (e.clientY-r.top)*canvas.height/r.height };
  }
  function start(e) { drawing = true; last = point(e); canvas.setPointerCapture(e.pointerId); dot(last); }
  function move(e) {
    if (!drawing) return;
    const p = point(e);
    ctx.strokeStyle = color.value; ctx.lineWidth = Number(size.value);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(last.x,last.y); ctx.lineTo(p.x,p.y); ctx.stroke(); last=p;
  }
  function stop() { drawing=false; last=null; }
  function dot(p) { ctx.fillStyle=color.value; ctx.beginPath(); ctx.arc(p.x,p.y,Number(size.value)/2,0,Math.PI*2); ctx.fill(); }
  canvas.addEventListener("pointerdown",start);
  canvas.addEventListener("pointermove",move);
  canvas.addEventListener("pointerup",stop);
  canvas.addEventListener("pointercancel",stop);
  document.getElementById("undo-drawing").addEventListener("click",()=>ctx.clearRect(0,0,canvas.width,canvas.height));
  document.getElementById("download-drawing").addEventListener("click",()=>{
    const a=document.createElement("a");a.href=canvas.toDataURL("image/png");a.download="my-christmas-ornament.png";a.click();
  });
  document.querySelectorAll("[data-color]").forEach(b=>b.addEventListener("click",()=>color.value=b.dataset.color));
  window.Drawing = {
    clear(){ctx.clearRect(0,0,canvas.width,canvas.height);},
    export(){return canvas.toDataURL("image/png");},
    hasDrawing(){
      const d=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      for(let i=3;i<d.length;i+=4) if(d[i]>0) return true;
      return false;
    }
  };
})();
