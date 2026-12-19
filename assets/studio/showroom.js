(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const gallery = by('exhibition-track'), lab = by('design-lab');
  const direction = by('lab-direction'), name = by('visitor-name'), role = by('visitor-role');
  const file = by('visitor-photo'), portrait = by('cover-image'), status = by('photo-status');
  const cover = by('cover');
  const tiles = Array.from(gallery.querySelectorAll('.design-entry'));
  let imageUrl = '', revision = 0;

  // Both sheets render a single in-memory draft. Only the primary slug goes to checkout.
  const view=by('personal-view'), other=by('other-direction'), toggle=by('compare-toggle');
  const alternate=cover.cloneNode(true);
  alternate.id='other-cover';
  alternate.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
  alternate.setAttribute('aria-label','Sampul pembanding');
  by('other-proof').insertBefore(alternate,by('use-other'));
  other.replaceChildren(...Array.from(direction.options,o=>o.cloneNode(true)));

  function paint(sheet,slug){
    const tile=find(slug);
    const work=tile.querySelector('h3').textContent;
    const poster=tile.querySelector('.catalogue-poster').src;
    const [original,custom]=sheet.children;
    if(original.src!==poster){
      original.src=poster;
      original.alt='Tampilan resmi '+work;
      sheet.style.setProperty('--work','url("'+poster+'")');
    }
    const title=name.value.trim(), job=role.value.trim();
    const personal=!!(title||job||imageUrl);
    sheet.dataset.look=slug;
    original.hidden=personal;
    custom.hidden=!personal;
    const words=(title||work).split(/\s+/);
    const [first,last,line]=custom.querySelector('.cover-text').children;
    first.textContent=words.shift();
    last.textContent=words.join(' ');
    line.textContent=job||tile.querySelector('p').textContent;
    sheet.classList.toggle('lengthy',title.length>20||job.length>40);
    sheet.classList.toggle('with-photo',!!imageUrl);
    const photo=custom.querySelector('img');
    photo.hidden=!imageUrl;
    if(!imageUrl)photo.removeAttribute('src');
    else if(photo.src!==imageUrl)photo.src=imageUrl;
  }

  function update(){
    if(lab.dataset.mode!=='personal')return;
    paint(cover,direction.value);
    if(!by('other-proof').hidden)paint(alternate,other.value);
  }

  function compare(on){
    view.classList.toggle('comparing',on);
    by('other-proof').hidden=by('primary-caption').hidden=!on;
    toggle.setAttribute('aria-expanded',String(on));
    toggle.textContent=on?'Satu sampul':'Bandingkan';
    if(!on){
      for(const node of alternate.querySelectorAll('.cover-text > *'))node.textContent='';
      alternate.querySelector('.cover-art img').removeAttribute('src');
    }
  }

  toggle.onclick=()=>{compare(by('other-proof').hidden);render()};
  other.onchange=update;
  by('use-other').onclick=()=>{
    const previous=direction.value;
    direction.value=other.value;
    other.value=previous;
    render();
    direction.focus({preventScroll:true});
    lab.scrollTop=0;
  };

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
  lab.addEventListener('close',()=>{ compare(false); reset(); by('lab-frame-host').replaceChildren(); });
  window.addEventListener('pagehide',()=>{ lab.close(); reset(); });
  const find = slug => tiles.find(t=>t.dataset.direction===slug);
  const feature = by('feature');
  let current = 'halfmile';
  for (const button of document.querySelectorAll('[data-slug]')) button.onclick=()=>{
    current=button.dataset.slug;
    for(const option of button.parentElement.querySelectorAll("[data-slug]")) option.setAttribute('aria-pressed',option===button);
    const tile=find(current);
    for(const poster of feature.querySelectorAll('[data-poster]')){
      const selected=poster.dataset.poster===current;
      poster.hidden=!selected&&!feature.classList.contains('tour-auto');
      poster.setAttribute('aria-hidden',String(!selected));
    }
    const bread=feature.querySelector('.bread');
    bread.hidden=!!tile&&!feature.classList.contains('tour-auto');
    bread.setAttribute('aria-hidden',String(!!tile));
    feature.href=tile ? tile.querySelector('a').href : './roti-sore/';
    feature.querySelector('b').textContent=tile ? tile.querySelector('h3').textContent : 'Roti Sore · Toko fiktif';

  };
  const enlargement=by('enlargement'), big=enlargement.querySelector('img');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let selected,requested,plateRevision=0,plateAnimation;
  function commitPlate(tile,src,animate){
    plateAnimation?.cancel();
    if(animate&&!reduce.matches&&big.complete&&big.naturalWidth&&big.offsetWidth){
      const previous=big.cloneNode(false);
      previous.alt='';
      previous.className='previous-cover';
      previous.setAttribute('aria-hidden','true');
      big.after(previous);
      plateAnimation=previous.animate([{opacity:1},{opacity:0}],{duration:360,easing:'ease-out'});
      plateAnimation.onfinish=plateAnimation.oncancel=()=>previous.remove();
    }
    selected=tile;
    for(const t of tiles)t.classList.toggle('chosen',t===tile);
    big.src=src;
    const title=tile.querySelector('h3').textContent;
    enlargement.href=tile.querySelector('a').href;
    enlargement.querySelector('span').textContent='Coba '+title;
    big.alt=tile.querySelector("img").alt;
  }
  function enlarge(tile,animate=true){
    if(tile===requested)return;
    requested=tile;const token=++plateRevision,src=tile.querySelector('img').src;
    if(!selected){commitPlate(tile,src,false);return}
    const candidate=new Image();candidate.src=src;
    candidate.decode().then(()=>{if(token===plateRevision)commitPlate(tile,src,animate)}).catch(()=>{if(token===plateRevision){requested=selected;enlargement.querySelector("span").textContent="Pratinjau gagal dimuat. Coba "+selected.querySelector("h3").textContent}});
  }
  reduce.addEventListener('change',()=>plateAnimation?.cancel());
  for(const tile of tiles){
    tile.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')enlarge(tile)});
    tile.addEventListener('focusin',()=>enlarge(tile));
  }
  // Scroll changes reuse the existing decode/revision guard, without
  // a second timed animation or another scroll listener.
  gallery.addEventListener('scroll-specimen',e=>enlarge(e.detail,false));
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
    toggle.hidden=!personal;
    const label=tile.querySelector('h3').textContent;
    by('lab-choose').textContent=personal?'Pilih '+label:'Gunakan desain ini';
    if(personal){
      for(const option of other.options)option.disabled=option.value===direction.value;
      if(other.value===direction.value||!other.value){
        other.value=direction.value==='halfmile'?'cullet':'halfmile';
      }
      by('primary-caption').textContent='Pilihan utama · '+label;
      return update();
    }
    document.dispatchEvent(new Event("stop-proof"));
    const frame=document.createElement('iframe');
    frame.title=by('lab-title').textContent;
    frame.src=link.dataset.localPreview;
    by('lab-loading').hidden=false;
    frame.onload=()=>{by('lab-loading').hidden=true;};
    by('lab-frame-host').replaceChildren(frame);
  }
  function open(tile,personal=false,pair=false){
    compare(pair);
    other.value="";
    lab.dataset.mode=personal?'personal':'preview';
    direction.value=tile.dataset.direction;
    render();
    lab.showModal();
    lab.scrollTop=0;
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
  if(lab.showModal){
    by('try-pair').hidden=false;
    by('try-pair').onclick=()=>open(find(current)||find('halfmile'),true,true);
  }
  const shared=find(new URLSearchParams(location.search).get('preview'));
  if(shared)shared.querySelector('a').focus();
})();
