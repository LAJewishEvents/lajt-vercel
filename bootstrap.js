/* LAJT V3. Load small static JSON files before legacy parser-ordered modules.
   The portable fallback is only used for file:// or a failed JSON request. */
(() => {
  'use strict';
  const localPreview = !['https:', 'http:'].includes(location.protocol)
    || new URLSearchParams(location.search).get('preview') === '1';
  const fallback = window.LAJT_DATA_FALLBACK;
  function readData(path, backup, valid) {
    if (!['https:', 'http:'].includes(location.protocol)) return backup;
    try {
      const request = new XMLHttpRequest();
      request.open('GET', new URL(path, document.baseURI), false);
      request.send();
      if (request.status < 200 || request.status >= 300) throw Error('HTTP '+request.status);
      const data = JSON.parse(request.responseText);
      if (!valid(data)) throw Error('Invalid JSON: '+path);
      return data;
    } catch (err) {
      console.warn('LAJT bundled data fallback:', path, err.message);
      return backup;
    }
  }
  const validFeatured = rows => Array.isArray(rows) && rows.every(row => row && typeof row.title==='string' && typeof row.start_time==='string' && typeof row.google_event_id==='string');
  const validFlyers = rows => Array.isArray(rows) && rows.every(row => row && typeof row.title==='string' && Array.isArray(row.aliases) && typeof row.src==='string');
  const featuredEvents = readData('data/featured_events.json', fallback.featuredEvents, validFeatured);
  const flyerMetadata = readData('data/flyer_manifest.json', fallback.flyerMetadata, validFlyers);
  window.LAJT_V3 = {version:'4.5', source:'V131', localPreview, featuredEvents, flyerMetadata};
  window.LAJT_V4 = window.LAJT_V3;
  window.LAJT_IMAGE_MANIFEST = flyerMetadata;
  if(localPreview) {
    // Some Android content:// and document viewers deny browser storage. Keep the
    // preview interactive even in those contexts without touching production data.
    for(const key of ['localStorage','sessionStorage']){
      try { const storage=window[key]; storage.getItem('__lajt_v4_probe'); }
      catch (_) {
        const memory=new Map();
        const fallbackStorage={get length(){return memory.size;},key:i=>[...memory.keys()][i]??null,getItem:k=>memory.has(String(k))?memory.get(String(k)):null,setItem:(k,v)=>memory.set(String(k),String(v)),removeItem:k=>memory.delete(String(k)),clear:()=>memory.clear()};
        try { Object.defineProperty(window,key,{value:fallbackStorage,configurable:true}); } catch(_) {}
      }
    }
    document.documentElement.dataset.lajtPreview='file';
    // The preview mode is intentionally isolated from all production API calls.
    const nativeFetch=window.fetch.bind(window);
    window.fetch=(input, options)=>{
      const url=new URL(typeof input==='string'?input:input.url||String(input),location.href);
      if(url.hostname==='sigivdodtiewgscokdmk.supabase.co') {
        return Promise.resolve(new Response(JSON.stringify({message:'Preview mode; live backend disabled.'}),{status:503,headers:{'Content-Type':'application/json'}}));
      }
      return nativeFetch(input,options);
    };
  }
})();
