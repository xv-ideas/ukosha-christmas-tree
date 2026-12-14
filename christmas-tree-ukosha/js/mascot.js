(() => {
  // Укоша: живой талисман ёлки. Позы лежат в assets/ukosha-*.webp
  const root = document.getElementById("ukosha");
  if (!root) return;
  const W = [234, 251, 221, 185, 217, 234]; // ширины поз в пикселях исходника
  const names = ["stand","wave","cheer","gift","sit","sleep"];
  const inner = root.querySelector(".u-in"), bub = root.querySelector(".u-bub");
  const imgs = names.map((n,i)=>{const im=new Image();im.src="assets/ukosha-"+n+".webp";im.alt="";im.style.width=(W[i]/260*100)+"%";inner.appendChild(im);return im;});
  const say = {
    click:["Привет! Я Укоша!","Рисуй игрушку и вешай на ёлку!","Какая красивая ёлка!"],
    pick:["Отличное место!","Здесь игрушка будет сиять!"],
    placed:["Ура! Ёлка стала ещё краше!","Твоя игрушка на ёлке!"],
    idle:["Ты уже нарисовал свою игрушку?","Свободные места ещё есть!"]
  };
  let cur=-1, busy=false, last=Date.now(), t1, t2;
  const set=n=>{if(n===cur)return;cur=n;imgs.forEach((im,i)=>im.classList.toggle("on",i===n));};
  const talk=k=>{const a=say[k];bub.textContent=a[Math.random()*a.length|0];bub.classList.add("on");clearTimeout(t1);t1=setTimeout(()=>bub.classList.remove("on"),2400);};
  function react(pose,k){
    last=Date.now();busy=true;set(pose);talk(k);
    inner.classList.remove("jump");void inner.offsetWidth;inner.classList.add("jump");
    clearTimeout(t2);t2=setTimeout(()=>{busy=false;inner.classList.remove("jump");set(0);},2300);
  }
  root.addEventListener("click",()=>react(Math.random()<.5?1:2,"click"));
  root.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&!busy){last=Date.now();set(1);}});
  root.addEventListener("pointerleave",()=>{if(!busy)set(0);});
  window.addEventListener("slot-selected",()=>react(1,"pick"));
  window.addEventListener("ornament-placed",()=>react(Math.random()<.5?2:3,"placed"));
  window.addEventListener("pointerdown",()=>{last=Date.now();if(cur===5&&!busy)set(0);});
  set(0);
  setInterval(()=>{
    if(busy)return;
    const idle=Date.now()-last;
    if(idle>60000)set(5);
    else if(idle>20000){set(Math.random()<.5?4:0);if(Math.random()<.4)talk("idle");}
  },7000);
})();
