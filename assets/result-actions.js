/* RetireAtlas calculator actions: share the tool link or print/save the current page.
   No calculator inputs or results are sent anywhere by this script. */
(function () {
  function addStyles() {
    var style = document.createElement('style');
    style.textContent = [
      '.ra-result-actions{display:flex;flex-wrap:wrap;gap:10px;margin:22px auto;max-width:1120px;padding:0 24px}',
      '.ra-result-actions button{appearance:none;border:1px solid #6d5ce7;background:#6d5ce7;color:#fff;border-radius:10px;padding:11px 16px;font:inherit;font-size:16px;font-weight:800;cursor:pointer}',
      '.ra-result-actions button.ra-secondary{background:#fff;color:#172b4d;border-color:#cfd6e4}',
      '.ra-result-actions button:focus-visible{outline:3px solid #b9adff;outline-offset:2px}',
      '.ra-result-note{flex-basis:100%;color:#657187;font-size:14px}',
      '@media print{header,footer,nav,.ra-result-actions{display:none!important}body{background:#fff!important}main{max-width:none!important;padding:0!important}a{color:#172b4d!important;text-decoration:none!important}}'
    ].join('\n');
    document.head.appendChild(style);
  }
  function copyLink(button) {
    var url = window.location.href.split('#')[0];
    function done() { button.textContent = 'Link copied'; setTimeout(function(){ button.textContent = 'Copy calculator link'; }, 2200); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(function(){ window.prompt('Copy this calculator link:', url); });
    } else { window.prompt('Copy this calculator link:', url); }
  }
  function init() {
    if (document.querySelector('.ra-result-actions')) return;
    addStyles();
    var bar = document.createElement('div');
    bar.className = 'ra-result-actions';
    bar.setAttribute('aria-label', 'Share or print this calculator');
    var share = document.createElement('button'); share.type = 'button'; share.textContent = 'Share this calculator';
    var copy = document.createElement('button'); copy.type = 'button'; copy.className = 'ra-secondary'; copy.textContent = 'Copy calculator link';
    var print = document.createElement('button'); print.type = 'button'; print.className = 'ra-secondary'; print.textContent = 'Print / save PDF';
    var note = document.createElement('span'); note.className = 'ra-result-note';
    note.textContent = 'Sharing sends only this calculator link — not your inputs or results. Use Print / save PDF if you want to keep your current result.';
    share.addEventListener('click', function () {
      var data = { title: document.title, text: 'Free retirement calculator from RetireAtlas', url: window.location.href.split('#')[0] };
      if (navigator.share) { navigator.share(data).catch(function(){}); } else { copyLink(copy); }
    });
    copy.addEventListener('click', function(){ copyLink(copy); });
    print.addEventListener('click', function(){ window.print(); });
    bar.appendChild(share); bar.appendChild(copy); bar.appendChild(print); bar.appendChild(note);
    var footer = document.querySelector('footer');
    if (footer && footer.parentNode) footer.parentNode.insertBefore(bar, footer);
    else document.body.appendChild(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
