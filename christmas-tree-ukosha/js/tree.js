(() => {
  // Координаты нормализованы относительно дерева: проценты от ширины и высоты.
  // В SVG уже предусмотрены ветки, гирлянды и основание; эти точки — слоты игрушек.
  const SETS = {"wide":[[39.0,24.1],[44.6,24.1],[50.1,24.1],[55.7,24.1],[61.3,24.1],[41.8,28.5],[47.4,28.5],[52.9,28.5],[58.5,28.5],[39.0,33.0],[44.6,33.0],[50.1,33.0],[55.7,33.0],[61.3,33.0],[36.2,37.4],[41.8,37.4],[47.4,37.4],[52.9,37.4],[58.5,37.4],[64.1,37.4],[33.4,41.8],[39.0,41.8],[44.6,41.8],[50.1,41.8],[55.7,41.8],[61.3,41.8],[30.6,46.3],[36.2,46.3],[41.8,46.3],[47.4,46.3],[52.9,46.3],[58.5,46.3],[64.1,46.3],[69.7,46.3],[27.9,50.7],[33.4,50.7],[39.0,50.7],[44.6,50.7],[50.1,50.7],[55.7,50.7],[61.3,50.7],[66.9,50.7],[72.4,50.7],[30.6,55.2],[36.2,55.2],[41.8,55.2],[47.4,55.2],[52.9,55.2],[58.5,55.2],[64.1,55.2],[69.7,55.2],[22.3,59.6],[27.9,59.6],[33.4,59.6],[39.0,59.6],[44.6,59.6],[50.1,59.6],[55.7,59.6],[61.3,59.6],[66.9,59.6],[72.4,59.6],[78.0,59.6],[25.1,64.1],[30.6,64.1],[36.2,64.1],[41.8,64.1],[47.4,64.1],[52.9,64.1],[58.5,64.1],[64.1,64.1],[69.7,64.1],[75.2,64.1],[27.9,68.5],[33.4,68.5],[39.0,68.5],[44.6,68.5],[50.1,68.5],[55.7,68.5],[61.3,68.5],[66.9,68.5],[72.4,68.5],[25.1,73.0],[30.6,73.0],[36.2,73.0],[41.8,73.0],[47.4,73.0],[52.9,73.0],[58.5,73.0],[64.1,73.0],[69.7,73.0],[75.2,73.0],[33.4,77.4],[39.0,77.4],[44.6,77.4],[50.1,77.4],[55.7,77.4],[61.3,77.4],[66.9,77.4],[30.6,81.8],[69.7,81.8]],"mobile":[[42.8,16.6],[48.9,16.6],[55.0,16.6],[45.8,19.8],[51.9,19.8],[42.8,23.0],[48.9,23.0],[55.0,23.0],[39.7,26.1],[45.8,26.1],[51.9,26.1],[58.0,26.1],[64.2,26.1],[42.8,29.3],[48.9,29.3],[55.0,29.3],[45.8,32.5],[51.9,32.5],[58.0,32.5],[36.7,35.7],[42.8,35.7],[48.9,35.7],[55.0,35.7],[61.1,35.7],[33.6,38.8],[39.7,38.8],[45.8,38.8],[51.9,38.8],[58.0,38.8],[64.2,38.8],[70.3,38.8],[36.7,42.0],[42.8,42.0],[48.9,42.0],[55.0,42.0],[61.1,42.0],[67.2,42.0],[39.7,45.2],[45.8,45.2],[51.9,45.2],[58.0,45.2],[36.7,48.4],[42.8,48.4],[48.9,48.4],[55.0,48.4],[61.1,48.4],[67.2,48.4],[27.5,51.5],[33.6,51.5],[39.7,51.5],[45.8,51.5],[51.9,51.5],[58.0,51.5],[64.2,51.5],[70.3,51.5],[76.4,51.5],[18.3,54.7],[24.4,54.7],[30.6,54.7],[36.7,54.7],[42.8,54.7],[48.9,54.7],[55.0,54.7],[61.1,54.7],[67.2,54.7],[79.4,54.7],[39.7,57.9],[45.8,57.9],[51.9,57.9],[58.0,57.9],[64.2,57.9],[36.7,61.1],[42.8,61.1],[48.9,61.1],[55.0,61.1],[61.1,61.1],[67.2,61.1],[27.5,64.2],[33.6,64.2],[39.7,64.2],[45.8,64.2],[51.9,64.2],[58.0,64.2],[64.2,64.2],[70.3,64.2],[36.7,67.4],[42.8,67.4],[48.9,67.4],[55.0,67.4],[61.1,67.4],[39.7,70.6],[45.8,70.6],[51.9,70.6],[58.0,70.6],[36.7,73.8],[42.8,73.8],[48.9,73.8],[55.0,73.8],[61.1,73.8],[67.2,73.8]]};
  const SIZES = {"wide": 4.9, "mobile": 5.38};
  const mq = window.matchMedia("(max-width: 700px)");
  const key = () => mq.matches ? "mobile" : "wide";
  let slots = SETS[key()], lastMode = false;
  const layer=document.getElementById("ornament-layer");
  const N = 100;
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
    lastMode=placementMode;slots=SETS[key()];layer.style.setProperty("--orn",SIZES[key()]+"%");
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
    document.getElementById("free-count").textContent=N-n;
    document.getElementById("progress-bar").style.width=(n/N*100)+"%";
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
  mq.addEventListener("change",()=>render(ornaments,lastMode));
  window.TreeView={render,renderGallery,chooseMode,getSelected,resetSelected,slotsCount:N};
})();
