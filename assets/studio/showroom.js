(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const gallery = by('exhibition-track'), lab = by('design-lab');
  const direction = by('lab-direction'), name = by('visitor-name'), role = by('visitor-role');
  const file = by('visitor-photo'), portrait = by('cover-image'), status = by('photo-status');
  const cover = by('cover'), official = by('official-cover');
  const tiles = Array.from(gallery.querySelectorAll('.design-entry'));
  let imageUrl = '', revision = 0;

  function update() {
    const tile = tiles.find(el => el.dataset.direction === direction.value);
    if (!tile || lab.dataset.mode !== 'personal') return;
    const work = tile.querySelector('h3').textContent;
    const poster = tile.querySelector('.catalogue-poster').src;
    if (official.src !== poster) {
      official.src = poster;
      official.alt = 'Tampilan resmi '+work;
      cover.style.setProperty('--work','url("'+poster+'")');
    }
    const personal = !!(name.value.trim() || role.value.trim() || imageUrl);
    cover.dataset.look = direction.value;
    official.hidden = personal;
    by('custom-cover').hidden = !personal;
    const words = (name.value.trim() || work).split(/\s+/);
    by('cover-first').textContent = words.shift();
    by('cover-last').textContent = words.join(' ');
    by('cover-role').textContent = role.value.trim() || tile.querySelector('p').textContent;
    cover.classList.toggle('lengthy',name.value.length>20 || role.value.length>40);
    cover.classList.toggle('with-photo',!!imageUrl);
  }

  function discard() {
    revision++;
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    imageUrl = '';
    by('photo-text').textContent = 'Pilih foto · maks. 5 MB';
    portrait.hidden = true;
    portrait.removeAttribute('src');
    status.textContent = '';
  }

  function reset() {
    discard();
    file.value = name.value = role.value = '';
    for (const id of ['cover-first','cover-last','cover-role']) by(id).textContent = '';
    if (lab.open) update();
  }

  file.addEventListener('change', async () => {
    const img = file.files[0];
    discard();
    update();
    if (!img) return;
    if (!['image/jpeg','image/webp','image/png'].includes(img.type) || img.size > 5000000) {
      status.textContent = 'Pilih JPG, PNG, atau WebP hingga 5 MB.';
      file.value = '';
      return;
    }
    const token = revision;
    const url = URL.createObjectURL(img);
    const candidate = new Image();
    candidate.src = url;
    try {
      await candidate.decode();
      if (token !== revision || !lab.open) { URL.revokeObjectURL(url); return; }
      imageUrl = url;
      portrait.src = url;
      by('photo-text').textContent = 'Ganti foto';
      portrait.hidden = false;
      update();
    } catch {
      URL.revokeObjectURL(url);
      if (token !== revision) return;
      file.value = '';
      status.textContent = 'Foto tidak terbaca. Coba gambar lain.';
    }
  });
  by('clear-cover').onclick = reset;

  for (const field of [name,role]) field.addEventListener('input',update);
  lab.addEventListener('close',()=>{ reset(); by('lab-frame-host').replaceChildren(); });
  window.addEventListener('pagehide',()=>{ lab.close(); reset(); });
  const find = slug => tiles.find(t=>t.dataset.direction===slug);
  const feature = by('feature');
  let current = 'halfmile';
  for (const button of document.querySelectorAll('[data-slug]')) button.onclick=()=>{
    current=button.dataset.slug;
    for(const option of button.parentElement.children) option.setAttribute('aria-pressed',option===button);
    const tile=find(current), img=feature.querySelector('img');
    img.hidden=!tile;
    feature.querySelector('.bread').hidden=!!tile;
    feature.href=tile ? tile.querySelector('a').href : './roti-sore/';
    feature.querySelector('b').textContent=tile ? tile.querySelector('h3').textContent : 'Roti Sore · Toko fiktif';
    if(tile){img.src=tile.querySelector('img').src; img.alt=tile.querySelector('p').textContent;}
  };
  const enlargement=by('enlargement'), big=enlargement.querySelector('img');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let selected;
  function enlarge(tile){
    if(tile===selected)return;
    selected=tile;
    for(const t of tiles)t.classList.toggle('chosen',t===tile);
    big.src=tile.querySelector('img').src;
    const title=tile.querySelector('h3').textContent;
    enlargement.href=tile.querySelector('a').href;
    enlargement.querySelector('span').textContent='Coba '+title;
    if(!reduce.matches)big.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:390,easing:'ease-out'});
  }
  for(const tile of tiles){
    tile.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')enlarge(tile)});
    tile.addEventListener('focusin',()=>enlarge(tile));
  }
  enlargement.onclick=e=>intercept(e,selected);
  enlarge(tiles[0]);
  enlargement.hidden=false;
  gallery.parentElement.classList.add('ready');
  function render(){
    const tile=find(direction.value), link=tile.querySelector('a');
    const personal=lab.dataset.mode==='personal';
    by('lab-title').textContent=tile.querySelector('h3').textContent;
    by('lab-standalone').href=link.href;
    by('personal-view').hidden=!personal;
    by('lab-viewport').hidden=personal;
    lab.querySelector('.lab-devices').hidden=personal;
    by('lab-explain').textContent=personal ? 'Simulasi sampul di perangkatmu.' : 'Demo lokal. Tampilan situs resmi bisa berbeda.';
    if(personal) return update();
    document.dispatchEvent(new Event("stop-proof"));
    const frame=document.createElement('iframe');
    frame.title=by('lab-title').textContent;
    frame.src=link.dataset.localPreview;
    by('lab-loading').hidden=false;
    frame.onload=()=>{by('lab-loading').hidden=true;};
    by('lab-frame-host').replaceChildren(frame);
  }
  function open(tile,personal=false){
    lab.dataset.mode=personal?'personal':'preview';
    direction.value=tile.dataset.direction;
    render();
    lab.showModal();
  }
  by('lab-close').onclick=()=>lab.close();
  by('lab-choose').onclick=()=>location.assign('./layanan.html?design='+direction.value+'#pesan');
  direction.onchange=render;
  for(const btn of lab.querySelectorAll('[data-lab-device]')) btn.onclick=()=>{
    by('lab-viewport').dataset.device=btn.dataset.labDevice;
    for(const b of btn.parentElement.children)b.setAttribute('aria-pressed',b===btn);
  };
  function intercept(e,tile){
    if(!tile||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!lab.showModal)return;
    e.preventDefault();open(tile);
  }
  feature.onclick=e=>intercept(e,find(current));
  for(const tile of tiles){
    tile.querySelector('a').onclick=e=>intercept(e,tile);
    tile.querySelector('[data-fit]').onclick=()=>open(tile,true);
    const share=tile.querySelector('[data-share]');
    share.onclick=async()=>{
      const url=new URL('./bagikan/'+tile.dataset.direction+'/',location.href).href;
      try{
        if(navigator.share)return await navigator.share({url});
        await navigator.clipboard.writeText(url);
        share.textContent='Disalin';
        setTimeout(()=>share.textContent='Bagikan',2500);
      }catch(e){if(e.name!=='AbortError')window.prompt('Salin tautan desain',url);}
    };
  }
  const shared=find(new URLSearchParams(location.search).get('preview'));
  if(shared)shared.querySelector('a').focus();
})();
