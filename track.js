function trackDownload(event, link) {
  var href = link && link.href ? link.href : '';
  var gcScript = document.querySelector('script[data-goatcounter]');
  var endpoint = (gcScript && gcScript.getAttribute('data-goatcounter')) || 'https://YOUR_CODE.goatcounter.com/count';
  var query = '?p=' + encodeURIComponent('/apk-download') + '&t=' + encodeURIComponent('APK Download') + '&e=true';

  try {
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({
        path: '/apk-download',
        title: 'APK Download',
        event: true
      });
    } else if (navigator.sendBeacon) {
      navigator.sendBeacon(endpoint + query);
    } else {
      fetch(endpoint + query, { mode: 'no-cors', keepalive: true }).catch(function () {});
    }
  } catch (e) {}

  if (!href || !event || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (link && link.target === '_blank')) {
    return true;
  }

  event.preventDefault();
  setTimeout(function () {
    window.location.href = href;
  }, 150);
  return false;
}
