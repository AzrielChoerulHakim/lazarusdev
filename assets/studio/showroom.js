(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const gallery = by('exhibition-track'), lab = by('design-lab');
  const direction = by('lab-direction'), name = by('visitor-name'), role = by('visitor-role');
  const file = by('visitor-photo'), portrait = by('cover-image'), status = by('photo-status');
  const cover = by('cover'), official = by('official-cover');
  const tiles = Array.from(gallery.querySelectorAll('.design-entry'));
  const share = by('share-design'), feedback = by('share-feedback'), fallback = by('share-fallback');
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
  by('try-name').addEventListener('click',update);
  for (const field of [name,role]) field.addEventListener('input',update);
  direction.addEventListener('change',update);
  lab.addEventListener('close',reset);
  window.addEventListener('pagehide',reset);
  by('try-name').hidden = false;

  // Social crawlers get a static HTML page. No input values or query strings are copied.
  share.hidden = false;
  const active = () => gallery.querySelector('[data-slot="0"]');
  const clearShare = () => { feedback.textContent = ''; fallback.hidden = true; };
  new MutationObserver(clearShare).observe(gallery.parentElement,{attributes:true,attributeFilter:['data-exhibit']});
  share.onclick = async () => {
    const tile = active();
    const url = new URL('./bagikan/'+tile.dataset.direction+'/',location.href).href;
    const title = tile.querySelector('h3').textContent+' · Lazarus Dev';
    clearShare();
    if (navigator.share) {
      try { await navigator.share({url,title}); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      if (tile === active()) feedback.textContent = 'Tautan '+title+' disalin.';
    } catch {
      if (tile !== active()) return;
      feedback.textContent = 'Salin tautan berikut.';
      fallback.value = url;
      fallback.hidden = false;
      fallback.select();
    }
  };
})();
