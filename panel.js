/* YOUR MOVE · couche testeurs commune aux sept histoires.
   Ajoutée à la fin de chaque jeu par tools/site-testeurs/build.py, avec window.YM = {jeu:'...', titre:'...'}.
   Ce qu'elle fait, sans toucher au jeu :
   - mesure le temps passé sur chaque écran, repère les décisions et le choix confirmé, les fins ;
   - ajoute un onglet « Pas clair ? » pour signaler l'écran affiché, avec un commentaire ;
   - propose trois questions à chaque écran de fin ;
   - envoie tout à la feuille Google (window.YM_ENDPOINT, dans config.js), ou le garde en attente si elle n'est pas joignable.
   Deux familles d'écrans : « stage » (#stage .card, boutons #cLeft/#cRight/#cUp, fin dans #end) pour Le Sel et la Couronne,
   Les Enfants du Vide, Le Monde en apnée, Fall of Democracy, The Edge of the World ; « scene » (#c, #gestes, .fin) pour
   Débranche-moi et Sa Majesté. */
(function () {
  'use strict';
  var YM = window.YM || {}, JEU = YM.jeu || location.pathname, VERSION = YM.version || '';
  var CLE_T = 'ym-testeur', CLE_Q = 'ym-file';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function $(s, r) { return (r || document).querySelector(s); }
  function vis(el) { if (!el || el.hidden || !el.getClientRects().length) return false; var s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; }
  function net(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }

  /* ---------- envoi ---------- */
  var file = []; try { file = JSON.parse(ls(CLE_Q) || '[]'); } catch (e) { file = []; }
  function garder() { ls(CLE_Q, JSON.stringify(file.slice(-200))); }
  function envoyer(rec) { file.push(rec); garder(); vider(); }
  var envoiEnCours = false;
  function vider() {
    var url = window.YM_ENDPOINT; if (!url || envoiEnCours || !file.length) return;
    envoiEnCours = true; var lot = file.slice(0, 20);
    fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(lot) })
      .then(function () { file = file.slice(lot.length); garder(); envoiEnCours = false; if (file.length) setTimeout(vider, 500); })
      .catch(function () { envoiEnCours = false; });
  }
  function balise(rec) { // à la fermeture de la page : un dernier envoi qui ne bloque pas
    var url = window.YM_ENDPOINT; file.push(rec); garder();
    if (url && navigator.sendBeacon) { try { if (navigator.sendBeacon(url, new Blob([JSON.stringify(file.slice(-20))], { type: 'text/plain' }))) { file = []; garder(); } } catch (e) {} }
  }
  setInterval(vider, 15000);

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.ym-tab{position:fixed;right:0;top:42%;z-index:9998;writing-mode:vertical-rl;transform:rotate(180deg);background:#f3c64b;color:#1a1408;font:600 13px/1 -apple-system,"Segoe UI",sans-serif;padding:12px 7px;border-radius:0 8px 8px 0;border:0;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.4);letter-spacing:.02em}' +
    '.ym-tab:focus-visible{outline:3px solid #fff}' +
    '.ym-voile{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;padding:12px}' +
    '@media(min-width:600px){.ym-voile{align-items:center}}' +
    '.ym-boite{width:100%;max-width:460px;max-height:92vh;overflow:auto;background:#fbf7ee;color:#1d1a15;border-radius:14px;padding:18px 18px 16px;font:16px/1.45 -apple-system,"Segoe UI",sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.5)}' +
    '.ym-boite h3{margin:0 0 6px;font-size:18px}.ym-boite p{margin:0 0 10px}' +
    '.ym-cite{font-size:13.5px;color:#5b5346;background:#efe7d6;border-radius:8px;padding:8px 10px;max-height:110px;overflow:auto;margin-bottom:10px}' +
    '.ym-boite textarea,.ym-boite input[type=text]{width:100%;box-sizing:border-box;font:16px/1.4 inherit;font-family:inherit;padding:10px;border:1px solid #c9bda6;border-radius:8px;background:#fff;color:#1d1a15}' +
    '.ym-boite textarea{min-height:90px;resize:vertical}' +
    '.ym-puces{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.ym-puces button{border:1px solid #c9bda6;background:#fff;border-radius:999px;padding:7px 11px;font:14px inherit;font-family:inherit;cursor:pointer;color:#1d1a15}' +
    '.ym-puces button[aria-pressed=true]{background:#1d1a15;color:#fbf7ee;border-color:#1d1a15}' +
    '.ym-notes{display:flex;gap:6px;margin:0 0 12px}.ym-notes button{flex:1;min-height:44px;border:1px solid #c9bda6;background:#fff;border-radius:8px;font:600 17px inherit;font-family:inherit;cursor:pointer;color:#1d1a15}' +
    '.ym-notes button[aria-pressed=true]{background:#1d1a15;color:#fbf7ee}' +
    '.ym-btns{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}.ym-btns button{min-height:44px;padding:0 16px;border-radius:8px;border:0;font:600 15px inherit;font-family:inherit;cursor:pointer}' +
    '.ym-ok{background:#1d1a15;color:#fbf7ee}.ym-non{background:transparent;color:#5b5346;text-decoration:underline}' +
    '.ym-lab{display:block;font-size:14px;font-weight:600;margin:10px 0 5px}' +
    '.ym-menu{position:fixed;left:12px;bottom:14px;z-index:9998;display:none;align-items:center;gap:6px;background:#f3c64b;color:#1a1408;font:600 15px/1 -apple-system,"Segoe UI",sans-serif;padding:13px 18px;border-radius:999px;text-decoration:none;box-shadow:0 4px 16px rgba(0,0,0,.45)}' +
    '.ym-menu.on{display:flex}.ym-menu:focus-visible{outline:3px solid #fff}' +
    '.ym-quit{position:fixed;left:0;top:42%;z-index:9998;writing-mode:vertical-rl;transform:rotate(180deg);background:rgba(29,26,21,.82);color:#fbf7ee;font:600 13px/1 -apple-system,"Segoe UI",sans-serif;padding:12px 7px;border-radius:8px 0 0 8px;border:1px solid rgba(255,255,255,.25);border-left:0;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.4);letter-spacing:.02em}' +
    '.ym-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10000;background:#1d1a15;color:#fbf7ee;padding:10px 16px;border-radius:999px;font:14px -apple-system,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.4)}';
  document.head.appendChild(css);

  function toast(t) { var d = document.createElement('div'); d.className = 'ym-toast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); }
  function boite(html) {
    var v = document.createElement('div'); v.className = 'ym-voile';
    v.innerHTML = '<div class="ym-boite" role="dialog" aria-modal="true">' + html + '</div>';
    // les touches tapées dans la boîte ne doivent pas jouer à la place du testeur
    ['keydown', 'keyup', 'keypress'].forEach(function (k) { v.addEventListener(k, function (e) { e.stopPropagation(); if (k === 'keydown' && e.key === 'Escape') v.remove(); }); });
    ['pointerdown', 'pointerup', 'click'].forEach(function (k) { v.addEventListener(k, function (e) { e.stopPropagation(); }); });
    v.addEventListener('click', function (e) { if (e.target === v) v.remove(); });
    document.body.appendChild(v); return v;
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- qui joue ---------- */
  var testeur = ls(CLE_T);
  function demanderNom(suite) {
    var v = boite('<h3>Avant de jouer</h3><p>Tu testes une histoire de YOUR MOVE. Écris ton prénom ou un pseudo : il sert seulement à regrouper tes retours.</p>' +
      '<input type="text" id="ym-nom" maxlength="30" autocomplete="nickname"><div class="ym-btns"><button class="ym-ok" id="ym-go">Jouer</button></div>');
    var i = $('#ym-nom', v); i.focus();
    function ok() { var n = net(i.value); if (!n) { i.focus(); return; } testeur = n; ls(CLE_T, n); v.remove(); if (suite) suite(); }
    $('#ym-go', v).onclick = ok; i.addEventListener('keydown', function (e) { if (e.key === 'Enter') ok(); });
  }

  /* ---------- lecture de l'écran ---------- */
  var famille = $('#stage') ? 'stage' : 'scene';
  function ecran() { // {sig, texte, dec, arme, fin, titreFin}
    var r = { sig: '', texte: '', dec: false, arme: '', fin: false, titreFin: '' };
    if (famille === 'stage') {
      var end = $('#end');
      if (vis(end)) { var h = $('h1,h2,.fin-h,#endTitle', end); r.fin = true; r.titreFin = net(h ? h.textContent : '').slice(0, 80); r.texte = net(end.innerText).slice(0, 1500); r.sig = 'FIN:' + r.titreFin; return r; }
      var cs = document.querySelectorAll('#stage .card'), c = cs[cs.length - 1]; if (!c) return r;
      var t = $('.txt', c) || $('.body', c) || c; r.texte = net(t.innerText).slice(0, 1500);
      r.dec = vis($('#cLeft')) || vis($('#cRight'));
      var a = document.querySelector('#cLeft.arme,#cRight.arme,#cUp.arme,#cDown.arme') || (r.dec ? document.querySelector('#cLeft.hot,#cRight.hot,#cUp.hot,#cDown.hot') : null);
      if (a) r.arme = ({ cLeft: '←', cRight: '→', cUp: '↑', cDown: '↓' })[a.id] + ' ' + net(a.innerText).replace(/^[←→↑↓]\s*/, '').slice(0, 80);
    } else {
      var f = $('.fin');
      if (vis(f)) { var h2 = $('h2', f); r.fin = true; r.titreFin = net(h2 ? h2.textContent : '').slice(0, 80); r.texte = net(f.innerText).slice(0, 1500); r.sig = 'FIN:' + r.titreFin; return r; }
      var c2 = $('#c'); if (!c2) return r;
      var t2 = $('.txt', c2) || c2; var ti = $('.titreDec', c2);
      r.texte = net((ti ? ti.textContent + ' · ' : '') + t2.innerText).slice(0, 1500);
      r.dec = !!document.querySelector('#gestes button.L');
      var a2 = document.querySelector('#gestes button.arme');
      if (a2) r.arme = ({ L: '←', R: '→', U: '↑' })[a2.className.split(' ')[0]] + ' ' + net(a2.innerText).replace(/[←→↑]/g, '').trim().slice(0, 80);
    }
    r.sig = r.texte.slice(0, 90);
    return r;
  }

  /* ---------- la session ---------- */
  var S = { type: 'session', id: uid(), jeu: JEU, version: VERSION, debut: new Date().toISOString(), ecrans: [], fins: [], avis: [], signalements: 0, ua: navigator.userAgent.slice(0, 120), largeur: window.innerWidth };
  var cur = null, t0 = Date.now(), cache = false, perdu = 0, dernierArme = '';
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { cache = Date.now(); } else if (cache) { perdu += Date.now() - cache; cache = false; }
  });
  function fermerEcran() {
    if (!cur || !cur.sig) return;
    var ms = Date.now() - t0 - perdu; if (cache) ms -= Date.now() - cache;
    var e = { n: S.ecrans.length + 1, sig: cur.sig.slice(0, 60), ms: Math.max(0, Math.round(ms)) };
    if (cur.dec) { e.dec = 1; e.choix = dernierArme; }
    if (cur.fin) e.fin = cur.titreFin;
    S.ecrans.push(e);
  }
  function enregistrer() { S.testeur = testeur || ''; S.maj = new Date().toISOString(); S.duree_s = Math.round((Date.now() - Date.parse(S.debut)) / 1000); return JSON.parse(JSON.stringify(S)); }
  function tic() {
    var e = ecran(); menu.classList.toggle('on', e.fin && !dejaMenu()); if (!e.sig) return;
    if (cur && e.sig === cur.sig) { if (e.arme) dernierArme = e.arme; cur.dec = cur.dec || e.dec; return; }
    fermerEcran(); cur = e; t0 = Date.now(); perdu = 0; dernierArme = e.arme || '';
    if (e.fin) {
      S.fins.push({ titre: e.titreFin, apres_s: Math.round((Date.now() - Date.parse(S.debut)) / 1000) });
      envoyer(enregistrer());
      setTimeout(function () { questionsFin(e.titreFin); }, 1200);
    } else if (S.ecrans.length && S.ecrans.length % 10 === 0) envoyer(enregistrer());
  }
  setInterval(tic, 400);
  window.addEventListener('pagehide', function () { fermerEcran(); cur = null; S.sortie = 1; balise(enregistrer()); });

  /* ---------- retour au menu, sur les écrans de fin ---------- */
  var menu = document.createElement('a'); menu.className = 'ym-menu'; menu.href = '../index.html'; menu.textContent = '← Toutes les histoires';
  ['pointerdown', 'pointerup', 'click', 'keydown'].forEach(function (k) { menu.addEventListener(k, function (e) { e.stopPropagation(); }); });
  document.body.appendChild(menu);
  function dejaMenu() { // le jeu a-t-il déjà son propre bouton vers les histoires ?
    return Array.prototype.some.call(document.querySelectorAll('a,button'), function (b) { return b !== menu && vis(b) && /toutes les histoires|autres aventures|menu principal/i.test(b.textContent); });
  }

  /* ---------- quitter en cours de partie (retour de Caline, 12 déc.) ---------- */
  var quit = document.createElement('button'); quit.className = 'ym-quit'; quit.type = 'button'; quit.textContent = 'Quitter';
  quit.setAttribute('aria-label', 'Quitter la partie et revenir à toutes les histoires');
  ['pointerdown', 'pointerup'].forEach(function (k) { quit.addEventListener(k, function (e) { e.stopPropagation(); }); });
  quit.addEventListener('click', function (e) {
    e.stopPropagation();
    var v = boite('<h3>Quitter la partie ?</h3><p style="margin:0 0 14px;line-height:1.45">Ce que tu as joué jusqu’ici est bien enregistré. Tu reviendras à la liste des histoires.</p>' +
      '<div class="ym-btns"><button class="ym-non" type="button" id="ym-rester">Continuer à jouer</button><button class="ym-ok" type="button" id="ym-partir">Quitter</button></div>');
    v.querySelector('#ym-rester').onclick = function () { v.remove(); };
    v.querySelector('#ym-partir').onclick = function () { location.href = '../index.html'; };
  });
  document.body.appendChild(quit);
  setInterval(function () { var f = false; try { f = ecran().fin; } catch (_) {} quit.style.display = f || dejaMenu() ? 'none' : ''; }, 500);

  /* ---------- « Pas clair ? » ---------- */
  var tab = document.createElement('button'); tab.className = 'ym-tab'; tab.type = 'button'; tab.textContent = 'Pas clair ?';
  tab.setAttribute('aria-label', 'Signaler ce qui n’est pas clair sur cet écran');
  ['pointerdown', 'pointerup'].forEach(function (k) { tab.addEventListener(k, function (e) { e.stopPropagation(); }); });
  tab.addEventListener('click', function (e) { e.stopPropagation(); signaler(); });
  document.body.appendChild(tab);
  var RAISONS = ['Je ne comprends pas ce qui se passe', 'Je ne sais pas qui parle', 'Je ne comprends pas le choix', 'La réaction ne colle pas', 'Faute ou phrase bizarre', 'Autre'];
  function signaler() {
    var e = ecran(), choisies = {};
    var v = boite('<h3>Qu’est-ce qui n’est pas clair ?</h3><div class="ym-cite">' + esc(e.texte.slice(0, 400)) + (e.texte.length > 400 ? '…' : '') + '</div>' +
      '<div class="ym-puces">' + RAISONS.map(function (r) { return '<button type="button" aria-pressed="false">' + esc(r) + '</button>'; }).join('') + '</div>' +
      '<label class="ym-lab" for="ym-com">Ton commentaire (facultatif)</label><textarea id="ym-com" placeholder="Ce que tu as compris, ce qui t’a arrêté…"></textarea>' +
      '<div class="ym-btns"><button class="ym-non" type="button" id="ym-ann">Annuler</button><button class="ym-ok" type="button" id="ym-env">Envoyer</button></div>');
    Array.prototype.forEach.call(v.querySelectorAll('.ym-puces button'), function (b) {
      b.onclick = function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); if (on) choisies[b.textContent] = 1; else delete choisies[b.textContent]; };
    });
    $('#ym-ann', v).onclick = function () { v.remove(); };
    $('#ym-env', v).onclick = function () {
      var com = net($('#ym-com', v).value), rs = Object.keys(choisies);
      if (!com && !rs.length) { $('#ym-com', v).focus(); return; }
      S.signalements++;
      envoyer({ type: 'signalement', id: uid(), session: S.id, testeur: testeur || '', jeu: JEU, version: VERSION, quand: new Date().toISOString(),
        ecran_n: S.ecrans.length + 1, sig: e.sig.slice(0, 60), texte: e.texte, decision: e.dec ? 1 : 0, raisons: rs.join(' ; '), commentaire: com });
      v.remove(); toast('Merci, c’est noté.');
    };
  }

  /* ---------- questions de fin ---------- */
  function questionsFin(titre) {
    if (document.querySelector('.ym-voile')) return;
    var note = 0;
    var v = boite('<h3>Tu as atteint une fin' + (titre ? ' : ' + esc(titre) : '') + '</h3><p>Trois questions rapides (facultatif).</p>' +
      '<span class="ym-lab">As-tu aimé cette partie ?</span><div class="ym-notes">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" aria-pressed="false" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
      '<label class="ym-lab" for="ym-a">Ce qui t’a plu</label><textarea id="ym-a" style="min-height:60px"></textarea>' +
      '<label class="ym-lab" for="ym-g">Ce qui t’a gêné ou perdu</label><textarea id="ym-g" style="min-height:60px"></textarea>' +
      '<div class="ym-btns"><button class="ym-non" type="button" id="ym-pas">Plus tard</button><button class="ym-ok" type="button" id="ym-env2">Envoyer</button></div>');
    Array.prototype.forEach.call(v.querySelectorAll('.ym-notes button'), function (b) {
      b.onclick = function () { note = +b.dataset.n; Array.prototype.forEach.call(v.querySelectorAll('.ym-notes button'), function (x) { x.setAttribute('aria-pressed', x === b); }); };
    });
    $('#ym-pas', v).onclick = function () { v.remove(); };
    $('#ym-env2', v).onclick = function () {
      S.avis.push({ fin: titre, note: note, aime: net($('#ym-a', v).value), gene: net($('#ym-g', v).value), quand: new Date().toISOString() });
      envoyer(enregistrer()); v.remove(); toast('Merci pour ton avis.');
    };
  }

  if (!testeur) demanderNom(); else vider();
  window.__YM = { ecran: ecran, session: function () { return S; }, file: function () { return file; } };
})();
