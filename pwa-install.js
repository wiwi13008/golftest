
/* Proposition d'installation : uniquement via la fenetre native du navigateur */
(function () {
  var standalone = window.matchMedia('(display-mode: standalone)').matches ||
                   window.navigator.standalone === true;
  if (standalone) return;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  var deferred = null;

  var wrap = document.createElement('div');
  wrap.style.cssText =
    'position:fixed;left:0;right:0;bottom:calc(10px + env(safe-area-inset-bottom));' +
    'display:none;justify-content:center;z-index:99999;pointer-events:none;padding:0 10px;';

  var card = document.createElement('div');
  card.style.cssText =
    'pointer-events:auto;display:flex;flex-direction:column;gap:8px;align-items:stretch;' +
    'background:rgba(255,255,255,0.97);border-radius:16px;padding:12px 14px;max-width:340px;' +
    'box-shadow:0 6px 24px rgba(0,0,0,0.28);font-family:system-ui,-apple-system,sans-serif;' +
    'color:#17301F;touch-action:auto;';
  card.innerHTML =
    '<div style="font-size:15px;font-weight:700;line-height:1.25">Installer le jeu sur l\u2019\u00e9cran d\u2019accueil ?</div>' +
    '<div style="font-size:12.5px;color:#4D6B57;line-height:1.3" id="pwaInfo">' +
      'L\u2019ic\u00f4ne s\u2019ajoute sur le t\u00e9l\u00e9phone et tu pourras jouer tout le temps.</div>' +
    '<div style="display:flex;gap:8px;margin-top:2px">' +
      '<button id="pwaYes" style="flex:2;border:0;border-radius:11px;padding:11px 10px;background:#1F6B3F;' +
        'color:#fff;font-size:14px;font-weight:700;font-family:inherit">Installer</button>' +
      '<button id="pwaNo" style="flex:1;border:0;border-radius:11px;padding:11px 10px;background:#E7EEE7;' +
        'color:#2C4436;font-size:14px;font-weight:600;font-family:inherit">Plus tard</button>' +
    '</div>';
  wrap.appendChild(card);

  function show() { document.body.appendChild(wrap); wrap.style.display = 'flex'; }
  function hide() { wrap.style.display = 'none'; }

  card.querySelector('#pwaNo').onclick = function () {
    hide();
    try { localStorage.setItem('pwa_later', String(Date.now())); } catch (e) {}
  };
  card.querySelector('#pwaYes').onclick = function () {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; hide(); });
    } else {
      hide();
    }
  };

  // Android / Chrome : on affiche la carte seulement si le navigateur
  // propose vraiment l'installation (sinon il ne se passerait rien).
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    show();
  });
  window.addEventListener('appinstalled', hide);

  // iPhone / iPad : Apple n'a aucune installation automatique.
  // On l'explique dans la meme carte, sans fenetre supplementaire.
  if (isIOS) {
    var later = 0;
    try { later = parseInt(localStorage.getItem('pwa_later') || '0', 10); } catch (e) {}
    if (Date.now() - later > 3 * 24 * 3600 * 1000) {
      card.querySelector('#pwaInfo').innerHTML =
        'Sur iPhone : appuie sur <b>Partager</b> ' +
        '<span style="display:inline-block;border:1.5px solid #1F6B3F;border-radius:5px;padding:0 4px">\u2191</span> ' +
        'puis sur <b>Sur l\u2019\u00e9cran d\u2019accueil</b>.';
      setTimeout(show, 1500);
    }
  }
})();
