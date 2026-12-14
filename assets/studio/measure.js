// Device diagnostic only, enabled explicitly for this tab. No visitor identifier or network sink.
(() => {
  const key='lazarus:ukur:v1';
  try {
    const mode = new URLSearchParams(location.search).get('ukur');
    if (mode === '0') sessionStorage.removeItem(key);
    if (mode === '1') sessionStorage.setItem(key,'[]');
    if (!sessionStorage.getItem(key)) return;
    const history = JSON.parse(sessionStorage.getItem(key)).slice(-11);
    const page = document.querySelector('#breads') ? 'bakery' : document.querySelector('#order-design') ? 'services' : 'studio';
    const sample = {page, clicks:{}, lcpMs:null, shifts:0, maxEventMs:null};
    history.push(sample);
    const save=()=>{try{if (sessionStorage.getItem(key)) sessionStorage.setItem(key,JSON.stringify(history.slice(-12)))}catch{}};
    const targets = new Map([['exhibit-open','official'],['try-name','personal'],['open-design-lab','local'],
      ['lab-choose','choose'],['try-shop','bakery'],['review','receipt'],['copy','sampleCopy'],['whatsapp-order','contact']]);
    document.addEventListener('click',e=>{
      const id=targets.get(e.target.closest('button,a')?.id);
      if (id) { sample.clicks[id]=(sample.clicks[id]||0)+1; save(); }
    },true);
    for (const type of ['largest-contentful-paint','layout-shift','event']) {
      if (!window.PerformanceObserver?.supportedEntryTypes.includes(type)) continue;
      new PerformanceObserver(list=>{
        for (const entry of list.getEntries()){
          if(type==='largest-contentful-paint') sample.lcpMs=Math.round(entry.startTime);
          if(type==='layout-shift'&&!entry.hadRecentInput) sample.shifts+=entry.value;
          if(type==='event'&&entry.interactionId) sample.maxEventMs=Math.max(sample.maxEventMs||0,entry.duration);
        }
      }).observe({type,buffered:true,durationThreshold:16});
    }
    window.addEventListener('pagehide',save);
    window.addEventListener('pageshow',event=>{
      if (!event.persisted) return;
      try {
        const previous=JSON.parse(sessionStorage.getItem(key)||'[]');
        history.splice(0,history.length,...previous.slice(-11));
        if(sessionStorage.getItem(key))history.push(sample);
      }catch{}
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
    window.lazarusReport=()=>structuredClone(history);
    save();
  }catch{ /* Storage may be unavailable. Commerce must still work. */ }
})();
