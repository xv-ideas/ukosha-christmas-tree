(() => {
  const $=id=>document.getElementById(id);
  const editor=$("editor-dialog"),placement=$("placement-dialog"),gallery=$("gallery-dialog"),how=$("how-dialog");
  let pendingImage=null,items=[],selectedSlot=null,toastTimer=null;

  function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),3200);}
  function setConnection(){const el=$("connection-label");el.textContent=TreeDB.configured?"Общая ёлка онлайн":"Демо-режим · данные только в этом браузере";el.previousElementSibling.style.background=TreeDB.configured?"#67d8a8":"#e7b75d";}
  function normalize(rows){return (rows||[]).map(r=>({...r,slot_id:Number(r.slot_id)}));}
  async function load(){
    if(!TreeDB.configured){items=JSON.parse(localStorage.getItem("christmas-tree-demo")||"[]");TreeView.render(items);return;}
    try{items=normalize(await TreeDB.getAll());TreeView.render(items);}
    catch(e){console.error(e);toast("Не удалось загрузить ёлку. Проверь настройки Supabase.");}
  }
  function saveDemo(item){
    if(items.some(x=>Number(x.slot_id??x.slotId)===item.slotId))throw new Error("Это место уже занято. Выбери другое.");
    const saved={participant_name:item.name,slot_id:item.slotId,image_data:item.imageData,created_at:new Date().toISOString()};
    items.push(saved);localStorage.setItem("christmas-tree-demo",JSON.stringify(items));return saved;
  }
  $("open-editor").addEventListener("click",()=>{
    if(!$("participant-name").value.trim()){toast("Сначала введи имя или псевдоним.");$("participant-name").focus();return;}
    if(items.length>=TreeView.slotsCount){toast("На ёлке больше нет свободных мест.");return;}
    Drawing.clear();editor.showModal();
  });
  $("continue-placement").addEventListener("click",()=>{
    if(!Drawing.hasDrawing()){toast("Сначала нарисуй игрушку.");return;}
    pendingImage=Drawing.export();$("placement-preview").innerHTML="";const img=document.createElement("img");img.src=pendingImage;$("placement-preview").appendChild(img);
    editor.close();placement.showModal();selectedSlot=null;$("confirm-placement").disabled=true;
    TreeView.chooseMode();$("placement-message").textContent="Нажми на свободную точку на ёлке.";
  });
  window.addEventListener("slot-selected",e=>{selectedSlot=e.detail;$("confirm-placement").disabled=false;$("placement-message").textContent="Выбрано место №"+(selectedSlot+1)+". Подтверди размещение.";});
  $("confirm-placement").addEventListener("click",async()=>{
    if(selectedSlot===null||!pendingImage)return;
    const name=$("participant-name").value.trim().slice(0,32);
    if(!name){toast("Укажи имя участника.");return;}
    const button=$("confirm-placement");button.disabled=true;button.textContent="Сохраняем…";
    try{
      const payload={name,slotId:selectedSlot,imageData:pendingImage};
      if(TreeDB.configured){await TreeDB.reserve(payload);items=normalize(await TreeDB.getAll());}
      else saveDemo(payload);
      TreeView.render(items);TreeView.resetSelected();placement.close();pendingImage=null;selectedSlot=null;toast("Твоя игрушка теперь на ёлке! ✨");window.dispatchEvent(new Event("ornament-placed"));
      editor.close();
    }catch(e){console.error(e);toast(e.message||"Не удалось сохранить игрушку.");TreeView.chooseMode();}
    finally{button.textContent="Повесить игрушку";button.disabled=selectedSlot===null;}
  });
  $("show-gallery").addEventListener("click",()=>{TreeView.renderGallery();gallery.showModal();});
  $("how-button").addEventListener("click",()=>how.showModal());
  [editor,placement,gallery,how].forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close();}));
  setConnection();load();
  if(TreeDB.configured){
    TreeDB.subscribe(async()=>{try{items=normalize(await TreeDB.refresh());TreeView.render(items);}catch(e){console.error(e);}});
  }
})();
