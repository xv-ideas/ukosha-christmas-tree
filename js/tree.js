(() => {
  // Координаты нормализованы относительно дерева: проценты от ширины и высоты.
  // В SVG уже предусмотрены ветки, гирлянды и основание; эти точки — слоты игрушек.
  const slots = [
    [50,14],[39,20],[61,20],[29,27],[48,27],[70,27],
    [20,35],[39,35],[58,35],[79,35],
    [28,43],[48,43],[68,43],
    [13,51],[34,51],[53,51],[74,51],[87,51],
    [24,59],[43,59],[63,59],[80,59],
    [16,68],[35,68],[55,68],[75,68],
    [29,76],[48,76],[68,76],
    [39,84],[59,84],[50,92],
    [45,48],[58,63],[38,72],[63,24]
  ];
  const layer=document.getElementById("ornament-layer");
  let ornaments=[], selected=null;

  function slotEl(i,occupied){
    const p=slots[i],el=document.createElement("button");
    el.type="button";el.className="slot"+(occupied?" occupied":"");
    el.style.left=p[0]+"%";el.style.top=p[1]+"%";el.dataset.slot=i;
    el.setAttribute("aria-label","Свободное место "+(i+1));
    el.textContent="+";return el;
  }
  function imageElement(data){const img=document.createElement("img");img.src=data;img.alt="Игрушка участника";return img;}
  function render(items,placementMode=false){
    ornaments=items||[];
    layer.innerHTML="";
    const occupied=new Set(ornaments.map(o=>Number(o.slot_id ?? o.slotId)));
    ornaments.forEach(o=>{
      const i=Number(o.slot_id ?? o.slotId);if(!slots[i])return;
      const el=document.createElement("div");el.className="ornament";
      el.style.left=slots[i][0]+"%";el.style.top=slots[i][1]+"%";
      el.title=(o.participant_name||o.name||"Участник");
      el.appendChild(imageElement(o.image_data||o.imageData));layer.appendChild(el);
    });
    if(placementMode){
      slots.forEach((p,i)=>{
        if(occupied.has(i))return;
        const el=slotEl(i,false);
        if(selected===i)el.classList.add("selected");
        el.addEventListener("click",()=>{selected=i;render(ornaments,true);window.dispatchEvent(new CustomEvent("slot-selected",{detail:i}));});
        layer.appendChild(el);
      });
    }
    updateStats();
  }
  function updateStats(){
    const n=ornaments.length;
    document.getElementById("ornament-count").textContent=n;
    document.getElementById("free-count").textContent=slots.length-n;
    document.getElementById("progress-bar").style.width=(n/slots.length*100)+"%";
    const list=document.getElementById("recent-list");list.innerHTML="";
    if(!n){const li=document.createElement("li");li.className="empty-state";li.textContent="Пока никто не добавил игрушку. Будь первым!";list.appendChild(li);return;}
    ornaments.slice().reverse().slice(0,7).forEach(o=>{
      const li=document.createElement("li"),img=document.createElement("img"),span=document.createElement("span");
      img.className="mini-ball";img.src=o.image_data||o.imageData;span.textContent=o.participant_name||o.name||"Участник";li.append(img,span);list.appendChild(li);
    });
  }
  function renderGallery(){
    const grid=document.getElementById("gallery-grid");grid.innerHTML="";
    if(!ornaments.length){grid.textContent="Пока нет игрушек.";return;}
    ornaments.slice().reverse().forEach(o=>{
      const card=document.createElement("div");card.className="gallery-item";
      const img=imageElement(o.image_data||o.imageData),name=document.createElement("strong"),small=document.createElement("small");
      name.textContent=o.participant_name||o.name||"Участник";
      small.textContent="Место №"+(Number(o.slot_id??o.slotId)+1);
      card.append(img,name,small);grid.appendChild(card);
    });
  }
  function chooseMode(){selected=null;render(ornaments,true);}
  function getSelected(){return selected;}
  function resetSelected(){selected=null;render(ornaments,false);}
  window.TreeView={render,renderGallery,chooseMode,getSelected,resetSelected,slotsCount:slots.length};
})();
