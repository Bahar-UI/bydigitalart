(() => {
  "use strict";
  const root = "assets/";
  const art = [
    {en:"The Silhouette Of Authority",fa:"سیلوئت اقتدار",file:"image-053.png",w:1447,h:2048},
    {en:"Portrait Of Heritage",fa:"پرتره‌ای از میراث",file:"image-054.png",w:682,h:2048},
    {en:"Shared Silence",fa:"سکوت مشترک",file:"image-055.png",w:2048,h:2048},
    {en:"A Quiet Moment",fa:"لحظه‌ای آرام",file:"image-056.png",w:2048,h:2048},
    {en:"Quiet Strength",fa:"قدرت آرام",file:"image-057.png",w:682,h:2048},
    {en:"Golden Silence",fa:"سکوت طلایی",file:"image-058.png",w:1447,h:2048},
    {en:"A Wish",fa:"یک آرزو",file:"ستاره.jpg",w:3600,h:2400},
    {en:"Echoes Of Identity",fa:"پژواک‌های هویت",file:"image-059.png",w:2048,h:2048},
    {en:"A Line Of Stories",fa:"یک خط داستان",file:"image-060.png",w:2048,h:1365},
    {en:"Embrace Of Earth And White Silence",fa:"آغوش خاک و سکوت سپید",file:"image-061.png",w:1447,h:2048},
    {en:"The Emerald Secret",fa:"راز زمرد",file:"image-062.png",w:2048,h:2048},
    {en:"Hidden Dignity",fa:"وقار پنهان",file:"image-063.png",w:2048,h:2048},
    {en:"A Quiet Moment",fa:"لحظه‌ای آرام",file:"image-064.png",w:2048,h:688},
    {en:"Echoes Of Milan",fa:"پژواک میلان",file:"Untitled-1.jpg",w:3600,h:2400}
  ].map((item,i)=>({...item,id:i,thumb:root+"visualizer-v2/thumbs/art-"+String(i+1).padStart(2,"0")+".jpg",src:root+item.file}));
  const rooms = {
    office:{en:"Office",fa:"اتاق کار",src:root+"visualizer-v2/rooms/office.jpg",altEn:"Contemporary home office with a clear wall for artwork",altFa:"دفتر کار خانگی معاصر با دیوار خالی برای نمایش اثر",mask:"office-wall.svg",centerY:.31},
    living:{en:"Living Room",fa:"اتاق نشیمن",src:root+"visualizer-v2/rooms/living.jpg",altEn:"Contemporary living room with a clear wall above the sofa",altFa:"اتاق نشیمن معاصر با دیوار خالی بالای مبل",mask:"living-wall.svg",centerY:.27},
    bedroom:{en:"Bedroom",fa:"اتاق خواب",src:root+"visualizer-v2/rooms/bedroom.jpg",altEn:"Calm contemporary bedroom with a clear wall above the bed",altFa:"اتاق خواب معاصر با دیوار خالی بالای تخت",mask:"bedroom-wall.svg",centerY:.28}
  };
  const colors = {
    "#e8e1d4":{en:"Warm White",fa:"سفید گرم"},
    "#c5b29a":{en:"Beige",fa:"بژ"},
    "#b9bdba":{en:"Light Grey",fa:"خاکستری روشن"},
    "#34544b":{en:"Forest Green",fa:"سبز جنگلی"},
    "#41413f":{en:"Charcoal",fa:"ذغالی"}
  };
  const frameNames={none:{en:"No Frame",fa:"بدون قاب"},dark:{en:"Dark Wood",fa:"چوب تیره"},gold:{en:"Antique Gold",fa:"طلایی آنتیک"},natural:{en:"Natural Wood",fa:"چوب طبیعی"}};
  const materialNames={canvas:{en:"Canvas Print",fa:"چاپ روی بوم"},paper:{en:"Fine Art Paper",fa:"چاپ روی کاغذ هنری"}};
  const orientationNames={all:{en:"All Artworks",fa:"همه آثار"},portrait:{en:"Portrait",fa:"عمودی"},landscape:{en:"Landscape",fa:"افقی"},square:{en:"Square",fa:"مربعی"}};
  const $=(selector,scope=document)=>scope.querySelector(selector);
  const $$=(selector,scope=document)=>[...scope.querySelectorAll(selector)];
  const scene=$("#room-scene"), roomPhoto=$("#room-photo"), wallTint=$("#wall-tint");
  const layers=[$("#art-layer-0"),$("#art-layer-1")];
  const carousel=$("#artwork-carousel"), track=$("#carousel-track"), sceneMessage=$("#scene-message");
  const dimensionButtons=$$(".dimension-option"), scaleSlider=$("#scale-slider"), scaleOutput=$("#scale-output");
  const consultationContact={whatsapp:"989114130893",email:"bahareh.art.2020@gmail.com"};
  let language="en", activeRoom="living", activeOrientation="all", activeSlot=0, wallColor="#e8e1d4";
  let uploadedURL=null, roomSequence=0, customWidthTouched="width";
  let placements=[
    {artId:0,size:"medium",scale:100,x:50,y:30,widthCm:null,heightCm:null,frame:"dark",material:"canvas"},
    {artId:1,size:"medium",scale:82,x:70,y:32,widthCm:null,heightCm:null,frame:"dark",material:"canvas"}
  ];
  const imageCache=new Map(),wallMaskCache=new Map();
  let wallRenderSequence=0;
  function isFa(){return language==="fa";}
  function t(en,fa){return isFa()?fa:en;}
  function ratioFor(item){return item.w/item.h;}
  function orientationFor(item){const r=ratioFor(item);return r<.9?"portrait":r>1.1?"landscape":"square";}
  function cm(n){return Math.max(1,n);}
  function displayCm(n){return String(Math.max(1,Math.round(n)));}
  function dimensions(item,size){
    const long={small:60,medium:90,large:120}[size]||90,r=ratioFor(item);
    if(r>=1)return {w:long,h:cm(long/r)};
    return {w:cm(long*r),h:long};
  }
  function sizeMultiplier(item,placement){
    if(placement.size==="custom"){const d=customBaseDimensions(item,placement);return Math.max(d.w,d.h)/90;}
    return {small:60/90,medium:1,large:120/90}[placement.size]||1;
  }
  function currentPlacement(){return placements[activeSlot];}
  function currentArt(){return art[currentPlacement().artId];}
  function setStatus(message){$("#carousel-status").textContent=message;}
  function updateLanguage(next){
    language=next==="fa"?"fa":"en";
    document.documentElement.lang=language;
    document.documentElement.dir=isFa()?"rtl":"ltr";
    try{localStorage.setItem("portfolio-language",language)}catch{}
    $$("[data-en][data-fa]").forEach(node=>{node.textContent=node.dataset[isFa()?"fa":"en"];});
    $$("[data-language]").forEach(btn=>{btn.setAttribute("aria-pressed",String(btn.dataset.language===language));btn.setAttribute("aria-label",btn.dataset.language==="en"?"English":"فارسی");});
    const toggle=$(".menu-toggle");toggle.setAttribute("aria-label",t("Open navigation menu","باز کردن فهرست")); 
    $$(".room-option").forEach(btn=>btn.setAttribute("aria-label",rooms[btn.dataset.roomChoice][language]));
    $$(".orientation-option").forEach(btn=>btn.setAttribute("aria-label",orientationNames[btn.dataset.orientation][language]));
    $$(".frame-option").forEach(btn=>btn.setAttribute("aria-label",frameNames[btn.dataset.frameChoice][language]));
    $$(".text-choice").forEach(btn=>btn.setAttribute("aria-label",materialNames[btn.dataset.materialChoice][language]));
    $("#carousel-back").setAttribute("aria-label",t("Scroll artworks backward","رفتن به آثار قبلی"));
    $("#carousel-forward").setAttribute("aria-label",t("Scroll artworks forward","رفتن به آثار بعدی"));
    const removeButton=$("#remove-second"),removeLabel=t("Remove second artwork","حذف اثر دوم");
    removeButton.setAttribute("aria-label",removeLabel);removeButton.title=removeLabel;
    updateAll();
  }
  function visibleArt(){return activeOrientation==="all"?art:art.filter(item=>orientationFor(item)===activeOrientation);}
  function renderCarousel(){
    track.replaceChildren();
    const matches=visibleArt(),selected=currentArt(),selectedOutside=activeOrientation!=="all"&&orientationFor(selected)!==activeOrientation;
    const items=selectedOutside?[selected,...matches]:matches;
    items.forEach(item=>{
      const isOutside=selectedOutside&&item.id===selected.id;
      const button=document.createElement("button");
      button.type="button";button.className="art-option"+(isOutside?" is-filtered-selection":"");button.dataset.artId=String(item.id);
      button.setAttribute("aria-pressed",String(item.id===currentPlacement().artId));
      button.setAttribute("aria-label",isOutside?t(item.en+" — current selection, outside this filter",item.fa+" — انتخاب فعلی، خارج از این فیلتر"):t(item.en,item.fa));
      const image=document.createElement("img");image.src=item.thumb;image.alt="";image.loading="lazy";image.decoding="async";image.width=380;image.height=380;
      image.addEventListener("error",()=>{image.alt=t("Artwork thumbnail could not be loaded","بارگذاری تصویر بندانگشتی ناموفق بود");image.removeAttribute("src");},{once:true});
      const copy=document.createElement("span");copy.className="art-option-copy";
      const title=document.createElement("span");title.className="art-option-name";title.textContent=t(item.en,item.fa);copy.append(title);
      const metadata=document.createElement("span");metadata.className="art-option-meta";
      if(isOutside){const badge=document.createElement("small");badge.className="filter-selection-badge";badge.textContent=t("Current","فعلی");metadata.append(badge);}
      const assigned=placements.some((p,i)=>i!==activeSlot&&(i===0||p.isAdded)&&p.artId===item.id);
      if(assigned){const badge=document.createElement("small");badge.className="assigned-badge";badge.textContent=t("In use","در حال نمایش");metadata.append(badge);}
      copy.append(metadata);button.append(image,copy);
      button.addEventListener("click",()=>selectArtwork(item.id));
      track.append(button);
    });
    updateCarouselIndicator();
    const count=matches.length;
    setStatus(selectedOutside?t(count+" matching artworks available. The current selection is shown separately and remains unchanged.",count+" اثر با این فیلتر موجود است. انتخاب فعلی جداگانه دیده می‌شود و تغییر نمی‌کند."):t(count+" original artwork"+(count===1?"":"s")+" available.",count+" اثر اصلی در این فیلتر موجود است."));
  }
  function updateCarouselIndicator(){
    const thumb=$("#carousel-scroll-thumb"),viewport=carousel.clientWidth,content=carousel.scrollWidth,max=content-viewport;
    const ratio=content?Math.min(1,viewport/content):1,travel=Math.max(0,viewport-(viewport*ratio));
    thumb.style.width=(ratio*100)+"%";thumb.style.transform="translateX("+(max>0?travel*(carousel.scrollLeft/max):0)+"px)";
  }
  function getImage(item){
    if(imageCache.has(item.id))return imageCache.get(item.id);
    const promise=new Promise((resolve,reject)=>{
      const image=new Image();image.decoding="async";
      image.onload=()=>resolve(image);image.onerror=()=>reject(new Error("Artwork could not be loaded"));
      image.src=item.src;
    });
    imageCache.set(item.id,promise);return promise;
  }
  function getFrameExtras(surface){
    const cs=getComputedStyle(surface);
    const px=x=>Number.parseFloat(x)||0;
    return {x:px(cs.borderLeftWidth)+px(cs.borderRightWidth)+px(cs.paddingLeft)+px(cs.paddingRight),y:px(cs.borderTopWidth)+px(cs.borderBottomWidth)+px(cs.paddingTop)+px(cs.paddingBottom)};
  }
  function imageBox(item,placement,index){
    const stageW=scene.clientWidth,stageH=scene.clientHeight,r=ratioFor(item);
    const longEdge=stageW*.33*sizeMultiplier(item,placement)*(placement.scale/100)*(index===1?.83:1);
    let w=r>=1?longEdge:longEdge*r,h=r>=1?longEdge/r:longEdge;
    const surface=$(".art-surface",layers[index]);surface.dataset.frame=placement.frame;surface.dataset.material=placement.material;
    const extra=getFrameExtras(surface);let outerW=w+extra.x,outerH=h+extra.y;
    const maxW=stageW*.84,maxH=stageH*(activeRoom==="office"?.65:.52);
    const shrink=Math.min(1,maxW/outerW,maxH/outerH);
    w*=shrink;h*=shrink;outerW=w+extra.x*shrink;outerH=h+extra.y*shrink;
    return {w,h,outerW,outerH};
  }
  function clampPosition(placement,index,box){
    const dx=box.outerW/(2*scene.clientWidth),dy=box.outerH/(2*scene.clientHeight);
    // Keep the entire artwork inside the preview while allowing free placement across every room.
    return {x:Math.min(1-dx,Math.max(dx,placement.x/100))*100,y:Math.min(1-dy,Math.max(dy,placement.y/100))*100};
  }
  async function paintLayer(index){
    const placement=placements[index],layer=layers[index];
    if(index===1&&!placement.isAdded){layer.hidden=true;$("#remove-second").hidden=true;return;}
    layer.hidden=false;
    const item=art[placement.artId],surface=$(".art-surface",layer),image=$("img",surface);
    surface.dataset.frame=placement.frame;surface.dataset.material=placement.material;
    const token=Number(layer.dataset.loadToken||0)+1;layer.dataset.loadToken=String(token);
    layer.classList.toggle("is-selected",index===activeSlot);
    const box=imageBox(item,placement,index);
    const position=clampPosition(placement,index,box);placement.x=position.x;placement.y=position.y;
    layer.style.left=placement.x+"%";layer.style.top=placement.y+"%";
    layer.style.width=box.outerW+"px";layer.style.height=box.outerH+"px";
    if(index===1){const close=$("#remove-second");close.hidden=false;close.style.left=`calc(${placement.x}% + ${box.outerW/2-12}px)`;close.style.top=`calc(${placement.y}% - ${box.outerH/2-12}px)`;}
    layer.setAttribute("aria-label",t("Artwork "+(index+1)+": "+item.en+". Drag to move; use arrow keys to position.","اثر "+(index+1)+": "+item.fa+"؛ برای جابه‌جایی بکشید یا از کلیدهای جهت استفاده کنید."));
    layer.setAttribute("aria-pressed",String(index===activeSlot));
    try{
      const loaded=await getImage(item);
      if(layer.dataset.loadToken!==String(token))return;
      image.src=loaded.src;image.alt=t(item.en,item.fa);
      layer.classList.remove("load-failed");sceneMessage.textContent="";
    }catch{
      if(layer.dataset.loadToken!==String(token))return;
      image.removeAttribute("src");layer.classList.add("load-failed");
      sceneMessage.textContent=t("This artwork could not be loaded. Please choose another original.","بارگذاری این اثر ناموفق بود. لطفاً اثر دیگری انتخاب کنید.");
    }
  }
  function selectArtwork(id){
    const item=art.find(a=>a.id===id);if(!item||(activeOrientation!=="all"&&orientationFor(item)!==activeOrientation))return;
    currentPlacement().artId=id;
    if(currentPlacement().size==="custom"){
      const dims=currentPlacement();if(!dims.widthCm){const d=dimensions(item,"medium");dims.widthCm=d.w;dims.heightCm=d.h;}
    }
    renderCarousel();updateAll();getImage(item).catch(()=>{});
  }
  function updateDimensionLabels(){
    const item=currentArt(),p=currentPlacement();
    ["small","medium","large"].forEach(size=>{const d=dimensions(item,size);$("#dim-"+size).textContent=displayCm(d.w)+" × "+displayCm(d.h)+" cm";});
    if(p.size==="custom"){
      const d=customDimensions(item,p);
      $("#custom-width").value=displayCm(d.w);$("#custom-height").value=displayCm(d.h);
    }
    dimensionButtons.forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.size===p.size)));
    $("#custom-dimensions").hidden=p.size!=="custom";
    scaleSlider.value=String(p.scale);scaleOutput.value=p.scale+"%";scaleOutput.textContent=p.scale+"%";
  }
  function customBaseDimensions(item,p){
    let w=p.widthCm||dimensions(item,"medium").w,h=p.heightCm||dimensions(item,"medium").h,r=ratioFor(item);
    if(customWidthTouched==="width")h=Math.max(10,cm(w/r));
    else w=Math.max(10,cm(h*r));
    p.widthCm=w;p.heightCm=h;return {w,h};
  }
  function customDimensions(item,p){
    const base=customBaseDimensions(item,p),factor=p.scale/100;
    return {w:base.w*factor,h:base.h*factor};
  }
  function updateSpec(){
    const p=currentPlacement(),item=currentArt(),d=p.size==="custom"?customDimensions(item,p):dimensions(item,p.size);
    const material=materialNames[p.material][language],frame=frameNames[p.frame][language],room=activeRoom==="upload"?t("Your room","فضای شما"):rooms[activeRoom][language];
    $("#active-art-title").textContent=t(item.en,item.fa);
    $("#active-art-spec").textContent=t(orientationNames[orientationFor(item)].en+" · "+displayCm(d.w)+" × "+displayCm(d.h)+" cm · "+material+" · "+frame,orientationNames[orientationFor(item)].fa+" · "+displayCm(d.w)+" × "+displayCm(d.h)+" سانتی‌متر · "+material+" · "+frame);
    $("#active-art-title").dir=isFa()?"rtl":"ltr";
    $("#preview-caption-room").textContent=room;
  }
  function updateAll(){
    updateDimensionLabels();
    layers.forEach((_,i)=>paintLayer(i));
    updateSpec();updateSelectionControls();
  }
  function updateSelectionControls(){
    $$(".slot-button[data-active-slot]").forEach(btn=>{const active=Number(btn.dataset.activeSlot)===activeSlot;btn.classList.toggle("is-active",active);btn.setAttribute("aria-pressed",String(active));});
    $$(".frame-option").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.frameChoice===currentPlacement().frame)));
    $$(".text-choice").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.materialChoice===currentPlacement().material)));
    $$(".orientation-option").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.orientation===activeOrientation)));
    $$(".room-option").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.roomChoice===activeRoom)));
  }
  async function loadRoom(key){
    const sequence=++roomSequence;activeRoom=key;scene.dataset.room=key;scene.classList.remove("is-uploaded");scene.classList.add("is-loading");$("#scene-loader").hidden=false;
    const room=rooms[key],next=new Image();next.decoding="async";
    next.onload=async()=>{try{if(next.decode)await next.decode()}catch{}if(sequence!==roomSequence)return;roomPhoto.src=next.src;roomPhoto.alt=isFa()?room.altFa:room.altEn;scene.classList.remove("is-loading");$("#scene-loader").hidden=true;sceneMessage.textContent="";renderWallTint(next,room,key,wallColor);};
    next.onerror=()=>{if(sequence!==roomSequence)return;scene.classList.remove("is-loading");$("#scene-loader").hidden=true;sceneMessage.textContent=t("This room image could not be loaded.","بارگذاری تصویر فضا ناموفق بود.");};
    next.src=room.src;$("#wall-note").classList.remove("is-disabled");$("#wall-note").textContent=t("Color is applied to the masked wall surface only.","رنگ فقط روی سطح ماسک‌شدهٔ دیوار اعمال می‌شود.");wallTint.hidden=false;$$("[data-wall-color]").forEach(btn=>btn.disabled=false);$("#custom-wall-color").disabled=false;
    updateSelectionControls();updateAll();
  }
  function getWallMask(room){
    if(wallMaskCache.has(room.mask))return wallMaskCache.get(room.mask);
    const image=new Image();image.src=root+"visualizer-v2/masks/"+room.mask+"?v=wall-mask-12";
    const promise=image.decode().then(()=>image).catch(error=>{wallMaskCache.delete(room.mask);throw error;});
    wallMaskCache.set(room.mask,promise);return promise;
  }
  async function renderWallTint(source=roomPhoto,room=rooms[activeRoom],roomKey=activeRoom,color=wallColor){
    if(roomKey==="upload"||!source.naturalWidth||!source.naturalHeight)return null;
    const sequence=++wallRenderSequence;
    try{
      const width=source.naturalWidth,height=source.naturalHeight,mask=await getWallMask(room);
      const sourceCanvas=document.createElement("canvas");sourceCanvas.width=width;sourceCanvas.height=height;
      const sourceContext=sourceCanvas.getContext("2d",{willReadFrequently:true});sourceContext.drawImage(source,0,0,width,height);
      const imageData=sourceContext.getImageData(0,0,width,height),maskCanvas=document.createElement("canvas");maskCanvas.width=width;maskCanvas.height=height;
      const maskContext=maskCanvas.getContext("2d",{willReadFrequently:true});maskContext.drawImage(mask,0,0,width,height);
      const maskPixels=maskContext.getImageData(0,0,width,height).data,pixels=imageData.data;
      const wallAlpha=new Uint8ClampedArray(width*height);
      let luminanceSum=0,wallPixels=0;
      for(let i=0,p=0;i<pixels.length;i+=4,p++){
        if(maskPixels[i+3]<128)continue;
        const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
        const foliage=(g-r>8&&g-b>22&&g<195&&g>r*1.08&&g>b*1.18);
        if(foliage)continue;
        wallAlpha[p]=maskPixels[i+3];luminanceSum+=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2];wallPixels++;}
      const referenceLuminance=wallPixels?luminanceSum/wallPixels:210;
      const rgb=color.match(/[\da-f]{2}/gi)?.map(part=>parseInt(part,16))||[232,225,212];
      for(let i=0;i<pixels.length;i+=4){
        const alpha=wallAlpha[i>>2];if(alpha===0){pixels[i+3]=0;continue;}
        const luminance=(.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2])/referenceLuminance;
        pixels[i]=Math.min(255,Math.round(rgb[0]*luminance));pixels[i+1]=Math.min(255,Math.round(rgb[1]*luminance));pixels[i+2]=Math.min(255,Math.round(rgb[2]*luminance));pixels[i+3]=alpha;
      }
      const output=document.createElement("canvas");output.width=width;output.height=height;output.getContext("2d").putImageData(imageData,0,0);
      if(sequence!==wallRenderSequence||roomKey!==activeRoom)return null;
      wallTint.width=width;wallTint.height=height;wallTint.getContext("2d").drawImage(output,0,0);wallTint.hidden=false;
      return output;
    }catch(error){
      if(sequence!==wallRenderSequence)return null;
      wallTint.hidden=true;$("#wall-note").textContent=t("Wall color could not be applied because this room mask failed to load.","به‌دلیل بارگذاری‌نشدن ماسک این فضا، رنگ دیوار اعمال نشد.");return null;
    }
  }
  function setWallColor(color){
    if(activeRoom==="upload")return;
    wallColor=color;scene.style.setProperty("--wall-color",color);$("#custom-wall-color").value=color;
    $$(".wall-swatch").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.wallColor.toLowerCase()===color.toLowerCase())));
    renderWallTint();updateSpec();
  }
  function activateSlot(index){
    activeSlot=index;carousel.scrollLeft=0;
    $$(".slot-button[data-active-slot]").forEach(btn=>{const i=Number(btn.dataset.activeSlot);btn.classList.toggle("is-active",i===index);btn.setAttribute("aria-pressed",String(i===index));});
    renderCarousel();updateAll();
  }
  function addSecond(){
    if(placements[1].isAdded)return;
    const available=visibleArt(),other=available.find(x=>x.id!==placements[0].artId)||available[0];
    placements[1].isAdded=true;placements[1].artId=other.id;placements[1].size="medium";placements[1].scale=78;placements[1].x=71;placements[1].y=30;placements[1].widthCm=null;placements[1].heightCm=null;
    $("#add-second").hidden=true;$("#remove-second").hidden=false;
    const slot=document.createElement("button");slot.type="button";slot.className="slot-button";slot.dataset.activeSlot="1";slot.innerHTML='<span data-en="Artwork Two" data-fa="اثر دوم">Artwork Two</span>';slot.addEventListener("click",()=>activateSlot(1));$("#add-second").before(slot);
    activateSlot(1);
  }
  function removeSecond(){
    placements[1].isAdded=false;activeSlot=0;layers[1].hidden=true;
    $("#add-second").hidden=false;$("#remove-second").hidden=true;
    const slot=$('.slot-button[data-active-slot="1"]');if(slot)slot.remove();
    renderCarousel();updateAll();
  }
  function setMaterial(value){currentPlacement().material=value;updateAll();}
  function setFrame(value){currentPlacement().frame=value;updateAll();}
  function setOrientation(value){
    activeOrientation=value;carousel.scrollLeft=0;
    renderCarousel();updateAll();
  }
  function selectRoomUpload(file){
    if(!file)return;
    if(!file.type.startsWith("image/")){sceneMessage.textContent=t("Please choose an image file.","لطفاً یک فایل تصویری انتخاب کنید.");return;}
    if(uploadedURL)URL.revokeObjectURL(uploadedURL);
    uploadedURL=URL.createObjectURL(file);activeRoom="upload";scene.dataset.room="upload";scene.classList.add("is-uploaded","is-loading");$("#scene-loader").hidden=false;
    const sequence=++roomSequence,next=new Image();next.onload=()=>{if(sequence!==roomSequence)return;roomPhoto.src=uploadedURL;roomPhoto.alt=t("Your uploaded room","فضای بارگذاری‌شدهٔ شما");scene.classList.remove("is-loading");$("#scene-loader").hidden=true;sceneMessage.textContent="";};
    next.onerror=()=>{if(sequence!==roomSequence)return;scene.classList.remove("is-loading");$("#scene-loader").hidden=true;sceneMessage.textContent=t("This photo could not be opened.","باز کردن این عکس ناموفق بود.");};
    next.src=uploadedURL;
    wallTint.hidden=true;$$("[data-wall-color]").forEach(btn=>btn.disabled=true);$("#custom-wall-color").disabled=true;
    $("#wall-note").classList.add("is-disabled");$("#wall-note").textContent=t("Wall color is unavailable for uploaded photos because this demo has no accurate wall mask for them.","تغییر رنگ دیوار برای عکس بارگذاری‌شده غیرفعال است؛ این دمو ماسک دقیق دیوار آن را ندارد.");
    $$(".room-option").forEach(btn=>btn.setAttribute("aria-pressed","false"));
    placements[0].x=50;placements[0].y=35;if(placements[1].isAdded){placements[1].x=70;placements[1].y=38;}
    updateAll();
  }
  function resetPosition(){
    placements[activeSlot].x=activeSlot===0?50:70;placements[activeSlot].y=activeRoom==="office"?.31*100:activeRoom==="living"?.27*100:.28*100;
    placements[activeSlot].scale=100;scaleSlider.value="100";updateAll();
  }
  function clampScale(value){return Math.max(45,Math.min(145,value));}
  function startPlacementPointer(event,layer,index){
    if(event.target.classList.contains("resize-mark"))return;
    event.preventDefault();activateSlot(index);
    const p=placements[index],startX=event.clientX,startY=event.clientY,startLeft=p.x,startTop=p.y;
    layer.setPointerCapture(event.pointerId);
    const move=e=>{const box=scene.getBoundingClientRect();p.x=startLeft+(e.clientX-startX)/box.width*100;p.y=startTop+(e.clientY-startY)/box.height*100;const metrics=imageBox(art[p.artId],p,index),clamped=clampPosition(p,index,metrics);p.x=clamped.x;p.y=clamped.y;layer.style.left=p.x+"%";layer.style.top=p.y+"%";updateSpec();};
    const end=()=>{layer.removeEventListener("pointermove",move);layer.removeEventListener("pointerup",end);layer.removeEventListener("pointercancel",end);};
    layer.addEventListener("pointermove",move);layer.addEventListener("pointerup",end);layer.addEventListener("pointercancel",end);
  }
  function startResize(event,index){
    event.preventDefault();event.stopPropagation();activateSlot(index);
    const p=placements[index],startX=event.clientX,startScale=p.scale;
    const move=e=>{p.scale=clampScale(startScale+(e.clientX-startX)/scene.clientWidth*170);scaleSlider.value=String(p.scale);scaleOutput.value=p.scale+"%";scaleOutput.textContent=p.scale+"%";updateAll();};
    const end=()=>{window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",end);window.removeEventListener("pointercancel",end);};
    window.addEventListener("pointermove",move);window.addEventListener("pointerup",end);window.addEventListener("pointercancel",end);
  }
  async function exportPreview(){
    $("#download-preview").disabled=true;sceneMessage.textContent=t("Preparing image…","در حال آماده‌سازی تصویر…");
    try{
      const canvas=document.createElement("canvas");canvas.width=1800;canvas.height=1800;const ctx=canvas.getContext("2d");
      const background=new Image();background.src=roomPhoto.src;await background.decode();
      const side=canvas.width;
      if(activeRoom==="upload"){const scale=Math.min(side/background.naturalWidth,side/background.naturalHeight),w=background.naturalWidth*scale,h=background.naturalHeight*scale;ctx.fillStyle="#101715";ctx.fillRect(0,0,side,side);ctx.drawImage(background,(side-w)/2,(side-h)/2,w,h);}
      else{const scale=Math.max(side/background.naturalWidth,side/background.naturalHeight),sw=side/scale,sh=side/scale;ctx.drawImage(background,(background.naturalWidth-sw)/2,(background.naturalHeight-sh)/2,sw,sh,0,0,side,side);}
      if(activeRoom!=="upload"){
        const wallLayer=await renderWallTint(background,rooms[activeRoom],activeRoom,wallColor);
        if(!wallLayer)throw new Error("Wall mask rendering failed");
        ctx.drawImage(wallLayer,0,0,side,side);
      }
      for(let i=0;i<2;i++){
        if(i===1&&!placements[1].isAdded)continue;
        const p=placements[i],item=art[p.artId],im=await getImage(item),layer=layers[i],surface=$(".art-surface",layer),itemRatio=ratioFor(item);
        const long=side*.33*sizeMultiplier(item,p)*(p.scale/100)*(i===1?.83:1);
        let artW=itemRatio>=1?long:long*itemRatio,artH=itemRatio>=1?long/itemRatio:long;
        const isFramed=p.frame!=="none",isPaper=p.material==="paper";
        const edge=isFramed?34:p.material==="canvas"?18:0,mat=isFramed&&isPaper?44:0;
        const outerW=artW+2*(edge+mat),outerH=artH+2*(edge+mat);
        const x=p.x/100*side-outerW/2,y=p.y/100*side-outerH/2;
        ctx.save();ctx.shadowColor="rgba(0,0,0,.4)";ctx.shadowBlur=42;ctx.shadowOffsetY=22;
        const frameColor={dark:"#30251d",gold:"#b9904c",natural:"#bda987",none:"#d5c6a9"}[p.frame];
        if(edge){ctx.fillStyle=frameColor;ctx.fillRect(x,y,outerW,outerH);}
        ctx.shadowColor="transparent";
        if(mat){ctx.fillStyle="#e8e1d4";ctx.fillRect(x+edge,y+edge,outerW-edge*2,outerH-edge*2);}
        const imageX=x+edge+mat,imageY=y+edge+mat;
        ctx.drawImage(im,imageX,imageY,artW,artH);ctx.restore();
      }
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
      if(!blob)throw new Error("Export failed");
      const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="bydigitalart-art-consultation-preview.png";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
      sceneMessage.textContent=t("Preview downloaded. Attach it manually to your inquiry.","پیش‌نمایش دانلود شد؛ در صورت نیاز آن را دستی به درخواست خود پیوست کنید.");
    }catch(error){sceneMessage.textContent=t("Could not export this preview. Please try again.","ساخت فایل پیش‌نمایش ناموفق بود؛ دوباره تلاش کنید.");}
    finally{$("#download-preview").disabled=false;setTimeout(()=>{if(sceneMessage.textContent.includes("download")||sceneMessage.textContent.includes("دانلود"))sceneMessage.textContent="";},5000);}
  }
  function consultationText(formData){
    const lines=[t("Art consultation request","درخواست مشاورهٔ هنری"),t("Customer: ","نام: ")+formData.get("name"),t("Email: ","ایمیل: ")+formData.get("email")];
    placements.forEach((p,i)=>{if(i===1&&!p.isAdded)return;const item=art[p.artId],d=p.size==="custom"?customDimensions(item,p):dimensions(item,p.size);
      lines.push(t("Artwork "+(i+1)+": ","اثر "+(i+1)+": ")+t(item.en,item.fa));
      lines.push(t("Orientation: ","جهت: ")+orientationNames[orientationFor(item)][language]);
      lines.push(t("Dimensions: ","ابعاد: ")+displayCm(d.w)+" × "+displayCm(d.h)+" cm");
      lines.push(t("Material: ","جنس چاپ: ")+materialNames[p.material][language]);
      lines.push(t("Frame: ","قاب: ")+frameNames[p.frame][language]);
      lines.push(t("Visual scale: ","اندازهٔ نمایشی: ")+p.scale+"%");
    });
    lines.push(t("Interior: ","فضا: ")+(activeRoom==="upload"?t("Uploaded room","فضای بارگذاری‌شده"):rooms[activeRoom][language]));
    lines.push(t("Wall color: ","رنگ دیوار: ")+(activeRoom==="upload"?t("Not available for uploaded photo","برای عکس بارگذاری‌شده غیرفعال"):colorName(wallColor)));
    const notes=formData.get("notes");if(notes)lines.push(t("Notes: ","توضیحات: ")+notes);
    lines.push(t("Preview image: download it below and attach it manually.","تصویر پیش‌نمایش: از دکمهٔ پایین دانلود و دستی پیوست کنید."));
    lines.push(t("The message stays a draft until you press Send in WhatsApp or your email app.","پیام تا زمانی که در واتساپ یا برنامهٔ ایمیل دکمهٔ ارسال را نزنید، پیش‌نویس می‌ماند."));
    return lines.join("\n");
  }
  function colorName(color){return colors[color.toLowerCase()]?colors[color.toLowerCase()][language]:color.toUpperCase();}
  async function copyText(text){
    try{await navigator.clipboard.writeText(text);return true;}catch{
      const input=document.createElement("textarea");input.value=text;input.style.position="fixed";input.style.opacity="0";document.body.append(input);input.select();const ok=document.execCommand("copy");input.remove();return ok;
    }
  }
  function prepareConsultation(){
    const form=$("#consultation-form"),data=new FormData(form),summary=consultationText(data);
    $("#consultation-summary").textContent=summary;
    $("#form-feedback").textContent=t("Request details are ready. Choose WhatsApp or email below.","مشخصات درخواست آماده است؛ واتساپ یا ایمیل را انتخاب کنید.");
    return summary;
  }
  function openWhatsAppDraft(){
    const form=$("#consultation-form");if(!form.reportValidity())return;
    const summary=prepareConsultation(),url="https://wa.me/"+consultationContact.whatsapp+"?text="+encodeURIComponent(summary);
    window.open(url,"_blank","noopener,noreferrer");
    $("#form-feedback").textContent=t("WhatsApp opened with your request draft. Review it and press Send there.","پیش‌نویس درخواست در واتساپ باز شد؛ آن را بررسی کنید و همان‌جا ارسال را بزنید.");
  }
  function openEmailDraft(){
    const form=$("#consultation-form");if(!form.reportValidity())return;
    const summary=prepareConsultation(),subject=encodeURIComponent(t("Art consultation request","درخواست مشاورهٔ هنری"));
    const href="mailto:"+consultationContact.email+"?subject="+subject+"&body="+encodeURIComponent(summary);
    const link=document.createElement("a");link.href=href;link.target="_blank";link.rel="noopener noreferrer";link.click();
    $("#form-feedback").textContent=t("Your email app opened with a draft. Review it and press Send there.","پیش‌نویس ایمیل باز شد؛ آن را بررسی کنید و همان‌جا ارسال را بزنید.");
  }
  function init(){
    $$(".language-option").forEach(btn=>btn.addEventListener("click",()=>updateLanguage(btn.dataset.language)));
    const menuToggle=$(".menu-toggle");menuToggle.addEventListener("click",()=>{const open=!$(".navbar").classList.contains("menu-open");$(".navbar").classList.toggle("menu-open",open);menuToggle.setAttribute("aria-expanded",String(open));});
    $$(".orientation-option").forEach(btn=>btn.addEventListener("click",()=>setOrientation(btn.dataset.orientation)));
    $$(".room-option").forEach(btn=>btn.addEventListener("click",()=>loadRoom(btn.dataset.roomChoice)));
    $("#room-upload").addEventListener("change",e=>selectRoomUpload(e.target.files&&e.target.files[0]));
    $$(".frame-option").forEach(btn=>btn.addEventListener("click",()=>setFrame(btn.dataset.frameChoice)));
    $$(".text-choice").forEach(btn=>btn.addEventListener("click",()=>setMaterial(btn.dataset.materialChoice)));
    dimensionButtons.forEach(btn=>btn.addEventListener("click",()=>{
      const p=currentPlacement(),item=currentArt();p.size=btn.dataset.size;
      if(p.size==="custom"){const d=dimensions(item,"medium");p.widthCm=p.widthCm||d.w;p.heightCm=p.heightCm||d.h;customWidthTouched="width";}
      updateAll();
    }));
    $("#custom-width").addEventListener("input",e=>{customWidthTouched="width";const p=currentPlacement();p.widthCm=(Number(e.target.value)||10)/(p.scale/100);updateDimensionLabels();updateAll();});
    $("#custom-height").addEventListener("input",e=>{customWidthTouched="height";const p=currentPlacement();p.heightCm=(Number(e.target.value)||10)/(p.scale/100);updateDimensionLabels();updateAll();});
    scaleSlider.addEventListener("input",()=>{currentPlacement().scale=Number(scaleSlider.value);scaleOutput.textContent=scaleSlider.value+"%";scaleOutput.value=scaleSlider.value+"%";updateAll();});
    $("#carousel-back").addEventListener("click",()=>carousel.scrollBy({left:-carousel.clientWidth*.8,behavior:"smooth"}));
    $("#carousel-forward").addEventListener("click",()=>carousel.scrollBy({left:carousel.clientWidth*.8,behavior:"smooth"}));
    carousel.addEventListener("scroll",updateCarouselIndicator,{passive:true});
    $("#add-second").addEventListener("click",addSecond);$("#remove-second").addEventListener("click",removeSecond);
    $("#reset-position").addEventListener("click",resetPosition);
    $$(".wall-swatch").forEach(btn=>btn.addEventListener("click",()=>setWallColor(btn.dataset.wallColor)));
    $("#custom-wall-color").addEventListener("input",e=>setWallColor(e.target.value));
    layers.forEach((layer,i)=>{
      layer.addEventListener("pointerdown",e=>{if(e.target.classList.contains("resize-mark"))return;startPlacementPointer(e,layer,i);});
      $(".resize-mark",layer).addEventListener("pointerdown",e=>startResize(e,i));
      layer.addEventListener("keydown",e=>{
        const p=placements[i],step=e.shiftKey?2:.5;
        if(e.key==="ArrowLeft"){p.x-=step;e.preventDefault();}
        else if(e.key==="ArrowRight"){p.x+=step;e.preventDefault();}
        else if(e.key==="ArrowUp"){p.y-=step;e.preventDefault();}
        else if(e.key==="ArrowDown"){p.y+=step;e.preventDefault();}
        else if(e.key==="+"||e.key==="="){p.scale=clampScale(p.scale+5);e.preventDefault();}
        else if(e.key==="-"){p.scale=clampScale(p.scale-5);e.preventDefault();}
        else return;
        const metrics=imageBox(art[p.artId],p,i),position=clampPosition(p,i,metrics);p.x=position.x;p.y=position.y;updateAll();
      });
      layer.addEventListener("click",()=>activateSlot(i));
    });
    $("#download-preview").addEventListener("click",exportPreview);
    $("#open-consultation").addEventListener("click",()=>{$("#consultation-destinations").hidden=true;$("#consultation-summary").textContent=consultationText(new FormData($("#consultation-form")));$("#form-feedback").textContent="";$("#consultation-dialog").showModal();});
    $("#consultation-form").addEventListener("submit",e=>{e.preventDefault();prepareConsultation();$("#consultation-destinations").hidden=false;$("#consultation-destinations").scrollIntoView({block:"nearest"});});
    $("#download-inquiry-preview").addEventListener("click",async()=>{const button=$("#download-inquiry-preview");button.disabled=true;await exportPreview();button.disabled=false;});
    $("#send-whatsapp").addEventListener("click",openWhatsAppDraft);
    $("#send-email").addEventListener("click",openEmailDraft);
    window.addEventListener("resize",()=>{updateAll();updateCarouselIndicator();});
    try{const saved=localStorage.getItem("portfolio-language");if(saved==="fa")language="fa";}catch{}
    loadRoom("living");
    $$(".orientation-option").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.orientation===activeOrientation)));
    renderCarousel();updateLanguage(language);
  }
  init();
})();
