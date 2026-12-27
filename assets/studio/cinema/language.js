(() => {
  const root = document.documentElement;
  const key = 'lazarus.language';
  const url = new URL(location.href);
  const valid = value => ['id','en'].includes(value);
  let lang = url.searchParams.get('lang');
  try {
    if (!valid(lang)) lang = localStorage.getItem(key);
  } catch {}
  const pending = !valid(lang);
  if (pending) {
    root.classList.add('choosing');
    // Entry links replace this document. Keep the heavy renderer dormant until then.
    window.studioPending = new Promise(resolve => {
      setTimeout(() => {
        if (!document.querySelector('#language-picker[open]')) {
          root.classList.remove('choosing');
          resolve();
        }
      }, 4000);
    });
  }
  if (lang === 'en' && window.studioEnglish) {
    root.lang = 'en';
    window.studioText = value => Object.hasOwn(window.studioEnglish,value) ? window.studioEnglish[value] : value;
    root.classList.add('translating');
    setTimeout(() => root.classList.remove('translating'),4000);
  }
  function translate(scope) {
    const walker = document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
    for (let node; (node = walker.nextNode());) {
      const el = node.parentElement;
      if (!el || el.matches('script,style,noscript')) continue;
      const original = node.data.trim();
      const translated = studioText(original);
      if (original === translated) continue;
      if (el.matches('option:not([value])')) el.value = el.value;
      node.data = node.data.replace(original, () => translated);
    }
    for (const el of scope.querySelectorAll('[aria-label],[placeholder],[alt],[title],[data-name],[data-stage-title],meta[name=description],meta[property^="og:"]')) {
      for (const attr of ['aria-label','placeholder','alt','title','data-name','data-stage-title','data-stage-note','content']) {
        if (el.hasAttribute(attr)) el.setAttribute(attr,studioText(el.getAttribute(attr)));
      }
    }
    for (const template of scope.querySelectorAll('template')) translate(template.content);
  }
  window.applyStudioLanguage = () => {
    if (root.lang === 'en') translate(document);
    root.classList.remove('translating');
    for (const a of document.querySelectorAll('a[href]')) {
      const target = new URL(a.href);
      if (!valid(lang) || target.origin !== location.origin || a.getAttribute('href').startsWith('#')) continue;
      if (/\/(index\.html|layanan\.html)?$/.test(target.pathname) && target.pathname.replace(/[^/]*$/,'') === location.pathname.replace(/[^/]*$/,'')) {
        target.searchParams.set('lang',lang);
        a.href = target.href;
      }
    }
    const dialog = document.createElement('dialog');
    dialog.id = 'language-picker';
    dialog.lang = 'en';
    dialog.setAttribute('aria-labelledby','language-question');
    dialog.innerHTML = `<div><img src="./assets/brand/fold-mark.svg" width="72" height="72" alt="Lazarus Dev">
      <h2 id="language-question">Which language do you prefer?</h2>
      <nav aria-label="Language"><a lang="en">English</a><a lang="id">Bahasa Indonesia</a></nav></div>`;
    document.body.append(dialog);
    for (const a of dialog.querySelectorAll('a')) {
      const target = new URL(location.href);
      target.searchParams.set('lang',a.lang);
      a.href = target.href;
      a.onclick = event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        try { localStorage.setItem(key,a.lang); } catch {}
        if (!pending && a.lang === lang) return dialog.close();
        const next = new URL(location.href);
        next.searchParams.set('lang',a.lang);
        location.replace(next.href);
      };
    }
    dialog.oncancel = event => { if (pending) event.preventDefault(); };
    const button = document.querySelector('.language-change');
    button.hidden = false;
    button.onclick = () => dialog.showModal();
    if (pending) dialog.showModal();
  };
})();
