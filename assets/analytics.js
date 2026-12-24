(() => {
  'use strict';
  // Optional: only active when deployed with the analytics companion service.
  const endpoint = '/_metrics/event';
  const qs = new URLSearchParams(location.search);
  const payload = kind => ({kind, path:location.pathname, referrer:document.referrer,
    utm_source:qs.get('utm_source')||'', utm_medium:qs.get('utm_medium')||'', utm_campaign:qs.get('utm_campaign')||''});
  const send = obj => {
    const data = JSON.stringify(obj);
    try {
      if (navigator.sendBeacon) {navigator.sendBeacon(endpoint,new Blob([data],{type:'application/json'}));return;}
      fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:data,keepalive:true,credentials:'omit'}).catch(()=>{});
    } catch (_) { /* analytics never blocks the site */ }
  };
  if (navigator.doNotTrack !== '1' && navigator.globalPrivacyControl !== true) send(payload('pageview'));
  document.addEventListener('click',e=>{
    if (navigator.doNotTrack==='1' || navigator.globalPrivacyControl===true)return;
    const link=e.target.closest('a[href]');if(!link)return;
    const href=link.getAttribute('href')||'';
    const channel=href.startsWith('mailto:')?'email':/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)?'whatsapp':null;
    if(channel)send({...payload('contact'),channel});
  });
})();
