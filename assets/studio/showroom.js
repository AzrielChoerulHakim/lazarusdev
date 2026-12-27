(()=>{
  const tiles=[...document.querySelectorAll('.design-entry')];
  for(const tile of tiles){
    const share=tile.querySelector('[data-share]');
    share.hidden=false;
    share.onclick=async()=>{
      const url=tile.querySelector('.design-preview').href;
      try{
        if(navigator.share)return await navigator.share({url});
        await navigator.clipboard.writeText(url);
        share.textContent=studioText('Disalin');
        setTimeout(()=>share.textContent=studioText('Bagikan'),2500);
      }catch(e){if(e.name!=='AbortError')window.prompt(studioText('Salin tautan desain'),url)}
    };
  }
})();
