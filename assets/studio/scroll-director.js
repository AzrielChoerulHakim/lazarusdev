(()=>{
  const hero=document.querySelector('#tour'), stage=hero.querySelector('.theatre');
  const feature=document.querySelector('#feature');
  const buttons=[...hero.querySelectorAll('[data-slug]')];
  const panels=[...feature.querySelectorAll('[data-scene]')];
  const motion=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:650px)');
  const steps=[
    ['halfmile','Halfmile','https://lazarus-halfmile.vercel.app/','Satu perjalanan, satu esai foto.'],
    ['orbit-timeline','Orbit Timeline','https://lazarus-orbittimeline.vercel.app/','Jelajahi perjalanan karier lewat CV interaktif.'],
    ['shop','Roti Sore','./roti-sore/','Dari etalase roti ke pesanan pelanggan.'],
    ['wedding','Nara & Bima','./wedding/','Satu undangan untuk setiap nama tamu.']
  ];
  const clamp=x=>Math.min(1,Math.max(0,x));
  let target=null,timeout;
  function release(){
    target=null;clearTimeout(timeout);draw();
  }
  let active=-1,enabled=false,raf=0;
  function render(i){
    if(i===active)return;
    active=i;
    feature.querySelector('.credit span').textContent='0'+(i+1)+' / 04   ·   Buka demo';
    const [slug,title,url,copy]=steps[i];
    panels.forEach(panel=>panel.hidden=panel.dataset.scene!==slug);
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.slug===slug)));
    feature.href=url;
    const [product,path]=[['Portofolio','?design=halfmile#pesan'],['CV','?design=orbit-timeline#pesan'],['Toko online','?plan=Business%20%2F%20UMKM#pesan'],['Undangan','#wedding']][i];
    document.querySelector('#chapter').textContent='0'+(i+1)+' / 04 · '+product;
    const order=document.querySelector('#commission');
    order.textContent='Pesan '+(i===1?'CV':product.toLowerCase());
    order.href='./layanan.html'+path;
    feature.querySelector('.credit b').textContent=title;
    document.querySelector('#benefit').textContent=copy;
  }
  const art=document.querySelector('.sculpture');
  const levels=[['closing',.85],['cara',.2],['harga',.15],['desain',.12],['live-projects',.18],['tour',.25]].map(([id,n])=>[document.getElementById(id),n]);
  function draw(){
    raf=0;
    const rect=hero.getBoundingClientRect();
    const p=clamp(-rect.top/Math.max(1,rect.height-stage.offsetHeight));
    const level=levels.find(([el])=>el.getBoundingClientRect().top<=innerHeight*.5);
    art.style.setProperty('--light',level?level[1]:(enabled && p>=.12 ? .35 : .86));
    if(!enabled)return;

    const cursor=p*steps.length;
    let i=Math.min(steps.length-1,Math.floor(cursor));
    if(active>=0&&Math.abs(cursor-active-.5)<.514)i=active;
    if(target!==null){
      if(Math.abs(cursor-target-.6)<.025){target=null;clearTimeout(timeout)}
      else i=target;
    }
    render(i);
    stage.style.setProperty('--chapter-progress',clamp(cursor-i));
  }
  function setup(){
    target=null;clearTimeout(timeout);
    enabled=motion.matches&&!navigator.connection?.saveData;
    hero.classList.toggle('guided',enabled);
    if(enabled && stage.scrollHeight>innerHeight+2){
      enabled=false;
      hero.classList.remove('guided');
    }
    draw();
  }
  buttons.forEach((button,i)=>button.onclick=()=>{
    render(i);
    if(enabled){
      const y=scrollY+hero.getBoundingClientRect().top+(hero.offsetHeight-stage.offsetHeight)*(i+.6)/steps.length;
      target=i;
      clearTimeout(timeout);timeout=setTimeout(release,1500);
      window.scrollTo({top:y,behavior:'smooth'});
      draw();
    }
  });
  for(const event of ['wheel','touchstart','keydown','pointerdown']){
    addEventListener(event,()=>{
      if(target===null)return;
      window.scrollTo({top:scrollY,behavior:'instant'});
      release();
    },{passive:true});
  }
  render(0);
  addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(draw)},{passive:true});
  addEventListener('resize',setup);

  addEventListener('pageshow',setup);
  motion.addEventListener('change',setup);
  document.fonts.ready.then(setup);
  setup();
})();