/* Kansan budjetti – klikattava demo. Ei riippuvuuksia, tila tallennetaan selaimeen. */
(function () {
  'use strict';

  const STORE = 'suoravero-demo-v1';
  const TOTAL = 10;
  // Yksi painallus = puoli pistettä (5 %), jotta pieniäkin osuuksia voi ilmaista.
  const STEP = 0.5;

  // Nimetön käyttölaskuri (laskuri.php). Käytössä vain titiu.comissa, jossa on PHP:
  // GitHub Pagesissa, Claudessa ja paikallisesti ei lähetetä mitään. Ei evästeitä eikä tunnisteita.
  const COUNTER = /(^|\.)titiu\.com$/.test(location.hostname) ? 'laskuri.php' : null;
  function track(e) {
    if (!COUNTER) return;
    const body = new URLSearchParams({ e });
    try { if (navigator.sendBeacon && navigator.sendBeacon(COUNTER, body)) return; } catch (_) { /* varareitti alla */ }
    fetch(COUNTER, { method: 'POST', body, keepalive: true }).catch(() => {});
  }
  // Kerran selainistunnossa (sessionStorage tyhjenee, kun välilehti suljetaan).
  function trackOnce(e) {
    try { const k = 'sv-laskettu-' + e; if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (_) { /* lasketaan silti */ }
    track(e);
  }
  const app = document.getElementById('app');

  // ---------- tila ----------
  const zeros = lvl => Array(LEVELS[lvl].cats.length).fill(0);
  const blank = () => ({
    tax: DEMO.defaultTax,
    taxOwn: false,
    alloc: { valtio: zeros('valtio'), kunta: zeros('kunta') },
    confirmed: { valtio: false, kunta: false },
    base: { valtio: null, kunta: null }, // puolue, jonka jaosta käyttäjä lähti liikkeelle
  });
  let state;
  try { state = Object.assign(blank(), JSON.parse(localStorage.getItem(STORE)) || {}); }
  catch (e) { state = blank(); }
  // Jos sektorit ovat muuttuneet (esim. kunnan sektorit talousarvion ryhmiin), vanha jako ei enää sovi: aloitetaan alusta.
  for (const l of Object.keys(LEVELS)) {
    if (!Array.isArray(state.alloc[l]) || state.alloc[l].length !== LEVELS[l].cats.length) {
      state.alloc[l] = zeros(l); state.confirmed[l] = false; state.base[l] = null;
    }
  }
  const ui = { cmp: {}, part: DEMO.participation };
  // Mikroanimaatiot: näkymä piirretään aina kokonaan, joten muutos välitetään piirrolle tässä
  // ({ lvl, i, prev = jako ennen muutosta }). Piirto merkitsee muuttuneet osat, runAnim hoitaa luvut.
  let anim = null;
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Luku rullaa vanhasta uuteen (ease-out). fmt muotoilee välivaiheet.
  function countUp(el, from, to, fmt, dur = 350) {
    if (!el || from === to || reduced()) return;
    const t0 = performance.now();
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = fmt(from);
    requestAnimationFrame(step);
  }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* demo */ } };

  // ---------- apurit ----------
  const sum = a => a.reduce((s, x) => s + x, 0);
  const used = lvl => sum(state.alloc[lvl]);
  const left = lvl => TOTAL - used(lvl);
  const levelTax = lvl => lvl === 'valtio' ? Math.round(state.tax * LEVELS.valtio.share) : state.tax - Math.round(state.tax * LEVELS.valtio.share);
  const lockedTax = lvl => Math.round(levelTax(lvl) * LEVELS[lvl].locked.share);
  const freeTax = lvl => levelTax(lvl) - lockedTax(lvl);
  const eur = n => Math.round(n).toLocaleString('fi-FI') + '\u00a0€';
  const pct = n => (Math.round(n * 10) / 10).toLocaleString('fi-FI') + ' %';
  const num = n => n.toLocaleString('fi-FI');
  const pisteWord = n => n === 1 ? 'piste' : 'pistettä';
  const listText = (lvl, arr) => LEVELS[lvl].cats.map((c, i) => arr[i] ? `${c.name} ${num(arr[i])} p` : '').filter(Boolean).join(', ') || 'ei pisteitä';
  const similarity = (a, b) => Math.round(100 * (1 - a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0) / (2 * TOTAL)));
  // Tuttu jakokuvake: kolme pistettä viivoin yhdistettynä.
  const shareIcon = 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4';
  const svg = (d, stroke, size = 18, sw = 2) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const backBtn = to => `<button class="back" data-go="${to}" aria-label="Takaisin">${svg('M15 5l-7 7 7 7', '#2B2F2B', 14, 2.5)}</button>`;
  // Logo "Kymmenen siivua – sinun valintasi": kymmenen pistettä kehänä, keltaiset ovat sinun pisteesi.
  const logo = size => {
    const colors = ['#006600', '#006600', '#006600', '#3F8A3A', '#3F8A3A', '#E3C65A', '#E3C65A', '#CCDFCC', '#CCDFCC', '#CCDFCC'];
    const p = (deg) => { const a = (deg - 90) * Math.PI / 180; return `${(32 + 17 * Math.cos(a)).toFixed(2)} ${(32 + 17 * Math.sin(a)).toFixed(2)}`; };
    const segs = colors.map((c, i) => `<path style="--i:${i}" d="M${p(i * 36 + 3.5)}A17 17 0 0 1 ${p(i * 36 + 32.5)}" fill="none" stroke="${c}" stroke-width="9"/>`).join('');
    return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#F3F7F1"/>${segs}<circle cx="32" cy="32" r="5" fill="#006600"/></svg>`;
  };
  // Pisteympyrä: kymmenen siivua kuten logossa, jaetut pisteet kategorioiden väreissä.
  // mini: etusivun laatan pieni rengas. Siivut samat, keskellä vain jaettujen pisteiden määrä tai vahvistuksen rasti.
  // Kymmenen siivun kehä annetusta jaosta (käyttäjän tai puolueen), viewBox 0 0 100 100.
  // prev: jako ennen muutosta; siivut, joiden väri muuttui (ja jotka eivät tyhjentyneet), piirtyvät kehää pitkin.
  const ringSegs = (lvl, a, prev) => {
    const cats = LEVELS[lvl].cats;
    // Jokainen siivu on kaksi puolikasta, koska pisteitä jaetaan puolen pisteen tarkkuudella.
    const fillsOf = arr => cats.flatMap((c, i) => Array(Math.round(arr[i] / STEP)).fill(PALETTE[c.c].bar));
    const fills = fillsOf(a), was = prev ? fillsOf(prev) : null;
    const changed = h => !!(was && fills[h] && was[h] !== fills[h]);
    const p = deg => { const t = (deg - 90) * Math.PI / 180; return `${(50 + 38 * Math.cos(t)).toFixed(2)} ${(50 + 38 * Math.sin(t)).toFixed(2)}`; };
    // Kymmenen siivua ilman väliviivaa puolikkaiden välissä: yhtenäinen siivu piirretään yhtenä kaarena,
    // ja vain eriväriset puolikkaat jaetaan kahdeksi kaareksi (puolikas täyttö näkyy silti).
    const arc = (s, e, c, i, draw) => `<path${draw ? ' class="draw"' : ''} style="--i:${i}" pathLength="1" d="M${p(s)}A38 38 0 0 1 ${p(e)}" fill="none" stroke="${c}" stroke-width="14"/>`;
    return Array.from({ length: TOTAL }, (_, i) => {
      const s = i * 36 + 3, e = s + 30, c1 = fills[2 * i] || '#E4E9E2', c2 = fills[2 * i + 1] || '#E4E9E2';
      return c1 === c2 ? arc(s, e, c1, i, changed(2 * i) || changed(2 * i + 1))
        : arc(s, s + 15.4, c1, i, changed(2 * i)) + arc(s + 15, e, c2, i, changed(2 * i + 1));
    }).join('');
  };
  // Puolueen pallo logon tapaan: kehällä puolueen jako, keskellä sen kategorian väri, jolle puolue antoi eniten pisteitä.
  const partyRing = (lvl, k, size) => {
    const prof = LEVELS[lvl].parties[k].profile, top = prof.indexOf(Math.max(...prof));
    return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${ringSegs(lvl, prof)}<circle cx="50" cy="50" r="23" fill="${PALETTE[LEVELS[lvl].cats[top].c].bar}"/></svg>`;
  };
  const pointRing = (lvl, size, mini) => {
    const prev = !mini && anim && anim.lvl === lvl ? anim.prev : null;
    const r = left(lvl), segs = ringSegs(lvl, state.alloc[lvl], prev);
    const check = `<circle class="chkc" cx="50" cy="50" r="20" fill="#006600"/><path class="chk" pathLength="1" d="M41 50.5l6 6 12-12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (mini) {
      const u = used(lvl);
      // Vahvistetussa kehässä ei rastia (se peittäisi jaon värit); rasti näkyy jo rivin numeropallossa.
      // Aloittamattomassa kehässä näytetään jaettavat 10 pistettä vihreällä (ei harmaata nollaa, joka näyttää passiiviselta).
      const c = state.confirmed[lvl] ? ''
        : `<text x="50" y="61" text-anchor="middle" font-size="${Number.isInteger(u) ? 32 : 25}" font-weight="700" fill="${u ? '#1F2A1F' : '#006600'}">${num(u || TOTAL)}</text>`;
      return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${segs}${c}</svg>`;
    }
    const center = r
      ? `<text x="50" y="52" text-anchor="middle" font-size="${Number.isInteger(r) ? 26 : 21}" font-weight="700" fill="#1F2A1F">${num(r)}</text><text x="50" y="66" text-anchor="middle" font-size="10" fill="#5E665E">jäljellä</text>`
      : check;
    // Viimeinen piste jaettu tällä muutoksella: kehä välähtää kerran ympäri.
    const full = prev && sum(prev) < TOTAL && !r;
    return `<svg class="ring${full ? ' full' : ''}" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${segs}${center}</svg>`;
  };
  const brand = (title, small) => `<header class="appbar brandbar"><div class="mark">${logo(64)}</div><div class="name">${title}${small ? `<small>${small}</small>` : ''}</div></header>`;
  const bar = (title, back) => `<header class="appbar">${backBtn(back)}<h1 class="title" tabindex="-1">${title}</h1></header>`;
  // Valitsin vaihtaa näkymää, joten se on navigaatio (aria-current), ei välilehtiryhmä.
  // Valitsin näytetään vain, kun molemmat tasot ovat valmiita tähän näkymään (ready), jotta polku etenee järjestyksessä.
  const seg = (lvl, base, ready) => Object.keys(LEVELS).every(ready) ? `<nav class="seg" aria-label="Valtio vai kunta">${Object.keys(LEVELS).map(k =>
    `<button ${k === lvl ? 'aria-current="page" class="on"' : ''} data-go="${base}/${k}">${k === 'kunta' ? 'Kunta · ' + DEMO.municipality : LEVELS[k].label}</button>`).join('')}</nav>` : '';
  // Toissijaiset toiminnot sisällön lopussa linkkeinä; kiinteään alapalkkiin jää vain päätoiminto.
  const subLinks = (...links) => `<div class="sublinks">${links.filter(Boolean).join('')}</div>`;
  // d = null: vihje ilman kuvaketta.
  const tip = (d, html) => `<div class="tip">${d ? svg(d, 'currentColor', 18) : ''}<span>${html}</span></div>`;
  // label: tekstivastine ruudunlukijalle; ilman sitä palkki on koriste (tiedot ovat muualla tekstinä).
  const stack = (lvl, arr, h, withLocked, label) => {
    const cats = LEVELS[lvl].cats;
    const rest = TOTAL - sum(arr);
    // Lukittu osuus suhteessa 10 pisteeseen: share / (1 - share) * 10.
    const ls = LEVELS[lvl].locked.share, lockFlex = ls / (1 - ls) * TOTAL;
    return `<div class="stack"${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}${h ? ` style="height:${h}px"` : ''}>${arr.map((v, i) => { const r = Math.round(v * 10) / 10; return v ? `<i style="flex:${v};background:${PALETTE[cats[i].c].bar}" data-tip="${cats[i].name}: ${num(r)} ${pisteWord(r)}"></i>` : ''; }).join('')}${withLocked ? `<i style="flex:${lockFlex};background:#B9C2B7" data-tip="Pakolliset menot (lukittu)"></i>` : ''}${rest > 0 ? `<i style="flex:${rest};background:#E4E9E2"></i>` : ''}</div>`;
  };

  // ---------- näkymät ----------
  function taxForm() {
    const picks = [5000, 10000, 15000, 25000];
    // Lomake on etusivun avattavan Verosi-askeleen sisältö, joten se käyttää samaa vaaleaa tyyliä kuin muut askeleet.
    return `<form class="taxform" data-form="tax" novalidate>
        <label class="k" for="tax">Paljonko maksoit veroja vuonna ${DEMO.year - 2}?</label>
        <div class="field"><input id="tax" type="text" inputmode="numeric" autocomplete="off" value="${state.tax}" aria-describedby="taxErr taxHint"><span aria-hidden="true">€</span></div>
        <p class="err" id="taxErr" role="alert"></p>
        <div class="quick">${picks.map(v => `<button type="button" data-action="tax-pick" data-v="${v}">${eur(v)}</button>`).join('')}</div>
        <p class="hint" id="taxHint">Summan löydät vuoden ${DEMO.year - 2} verotuspäätöksestäsi. Demo ei tallenna sitä minnekään.</p>
        <div class="actions"><button type="button" class="btn ghost" data-action="cancel-tax">Peruuta</button><button type="submit" class="btn">Tallenna</button></div>
      </form>`;
  }

  // Etusivu askelpolkuna: 1 valtio, 2 kunta, 3 kansan budjetti (verosumma on erillinen asetusrivi yllä).
  // Nykyinen askel on auki ja sisältää oman napin; tehdyt ja tulevat askeleet ovat tiiviitä rivejä.
  const checkPath = 'M5 12.5l4.5 4.5L19 7.5';
  const pnum = (n, kind) => `<span class="pnum ${kind}" aria-hidden="true">${kind === 'ok' ? svg(checkPath, 'currentColor', 15, 3) : n}</span>`;
  // Verosumma on asetus eikä vaihe, joten se on oma rivinsä numeroidun polun yläpuolella.
  // Rivi on nappi, joka avaa tai sulkee lomakkeen animoiden (sama .pstep/.pdet-mekaniikka kuin askeleilla).
  // Sisältö on aina DOMissa, jotta avaus ja sulkeminen voidaan animoida.
  function taxBar(open) {
    const label = state.taxOwn ? `Oma verosi <b>${eur(state.tax)}</b>` : `Esimerkkivero <b>${eur(state.tax)}</b>`;
    return `
      <section class="pstep taxbar card${open ? ' open' : ''}" aria-label="Verosumma">
        <button class="prow phead" data-action="toggle" data-step="vero" aria-expanded="${open}" aria-controls="ps-vero">
          <span class="tbic" aria-hidden="true">${svg('M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5', 'currentColor', 16, 2)}</span><span class="tbt">${label}</span><span class="pside tbact">${state.taxOwn ? 'Muuta' : 'Syötä oma'}</span><span class="chev">${svg('M6 9l6 6 6-6', 'currentColor', 18, 2.2)}</span>
        </button>
        <div class="pdet" id="ps-vero"><div class="pclip"><div class="pin">${taxForm()}</div></div></div>
      </section>`;
  }
  // Polku etenee aina järjestyksessä, joten vain nykyinen askel on auki (eikä sitä voi sulkea).
  // Tehdyt ja aloitetut askeleet ovat rivejä, joista pääsee jatkamaan; tulevat ja lukitut eivät ole klikattavia.
  const chevRight = `<span class="chev" aria-hidden="true">${svg('M9 6l6 6-6 6', 'currentColor', 18, 2.2)}</span>`;
  function stepRow(n, kind, title, meta, side, go, muted) {
    const inner = `${pnum(n, kind)}<span class="pt"><b>${title}</b><span class="pm">${meta}</span></span>${side}`;
    return go
      ? `<li class="pstep"><button class="prow prowbtn" data-go="${go}">${inner}${chevRight}</button></li>`
      : `<li class="pstep${muted ? ' muted' : ''}"><div class="prow">${inner}</div></li>`;
  }
  function curStep(n, title, body) {
    return `
      <li class="pstep cur open" aria-current="step">
        <div class="prow">${pnum(n, 'cur')}<span class="pt"><b>${title}</b></span></div>
        <div class="pdet"><div class="pclip"><div class="pin">${body}</div></div></div>
      </li>`;
  }
  function levelStep(l, n, next) {
    const u = used(l), ok = state.confirmed[l];
    const title = l === 'kunta' ? `Kunnan verot · ${DEMO.municipality}` : 'Valtion verot';
    const gen = l === 'kunta' ? 'kunnan' : 'valtion';
    // Iso euromäärä saa selitteen, ja pakollisten menojen osuus kerrotaan, jotta 10 × pisteen arvo täsmää jaettavaan summaan.
    if (l === next) return curStep(n, title, `
          <div class="pbody">${pointRing(l, 60, true)}<span><span class="pk">${l === 'kunta' ? 'Kunnan' : 'Valtion'} osuus veroistasi</span><span class="pv">${eur(levelTax(l))}</span><span class="pm">josta ${eur(lockedTax(l))} pakollisiin menoihin</span><span class="pm">${u ? `<b>${num(u)}/10 pistettä</b> jaettu` : `Jaat <b>${eur(freeTax(l))}</b> · 1 piste ${freeTax(l) % TOTAL ? '≈' : '='} ${eur(freeTax(l) / TOTAL)}`}</span></span></div>
          <button class="btn" data-go="jako/${l}">${u ? `Jatka ${gen} jakoa` : `Aloita ${gen} jako`}</button>`);
    if (ok) return stepRow(n, 'ok', title, `${eur(levelTax(l))} · vahvistettu`, pointRing(l, 38, true), `jako/${l}`);
    if (u) return stepRow(n, 'todo', title, `${eur(levelTax(l))} · ${num(u)}/10 jaettu`, pointRing(l, 38, true), `jako/${l}`);
    // Polku etenee järjestyksessä: kerrotaan, milloin tämä askel on vuorossa.
    return stepRow(n, 'todo', title, `${eur(levelTax(l))} · vuorossa ${next === 'kunta' ? 'kunnan' : 'valtion'} jaon jälkeen`, '', null, true);
  }
  function resultStep(next, done) {
    // Kaikki tehty: kansan budjetin lisäksi kehotetaan jakamaan demo, koska palvelu kasvaa jakamalla.
    if (!next) return curStep(3, 'Tulokset', `
          <p class="pnote">Molemmat jakosi on vahvistettu. Katso, mihin kansa jakoi verot ja miten oma jakosi vertautuu siihen.</p>
          <button class="btn" data-go="tulokset/valtio">Katso tulokset</button>
          <p class="pnote">Mitä useampi jakaa veronsa, sitä paremmin kansan tahto näkyy.</p>
          <button class="btn ghost" data-action="share-demo">${svg(shareIcon, 'currentColor', 18)}Jaa demo eteenpäin</button>`);
    if (done) return stepRow(3, 'todo', 'Tulokset', `${done === 'kunta' ? 'Kunnan' : 'Valtion'} tulokset ovat auki`, '', `tulokset/${done}`);
    return stepRow(3, 'todo', 'Tulokset', 'Näet, mihin kansa jakoi verot. Aukeaa, kun olet vahvistanut jakosi.', `<span class="plock" aria-hidden="true">${svg(lockIcon, 'currentColor', 30, 1.7)}</span>`, null, true);
  }
  // Etusivun lyhyet tiedot: määräaika, osallistuminen ja yksityisyys.
  const facts = () => `<ul class="facts">
        <li>${svg('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', 'currentColor', 18)}<span>Äänestys on auki <b>${DEMO.closes}</b> asti. Voit muuttaa jakoasi siihen saakka.</span></li>
        <li>${svg('M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.8 6 5M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a2.5 2.5 0 1 0 0-5', 'currentColor', 18)}<span>${DEMO.participation} % äänioikeutetuista on jo jakanut veronsa.</span></li>
        <li>${svg('M12 3l7 3v5c0 4.4-3 8.3-7 10-4-1.7-7-5.6-7-10V6z', 'currentColor', 18)}<span>Jakosi on nimetön. Demossa se pysyy vain tässä selaimessa.</span></li>
      </ul>`;
  // Virallinen esittely: ensimmäinen lause näkyy aina, loput aukeavat "Lue lisää" -linkistä animoiden
  // (sama 0fr → 1fr -mekaniikka kuin askeleissa; sisältö on aina DOMissa).
  const aboutText = () => `
        <div class="official${ui.more ? ' open' : ''}">
          <p><button class="link more" data-action="more" aria-expanded="${!!ui.more}" aria-controls="aboutMore">${ui.more ? 'Näytä vähemmän' : 'Lue lisää'}</button></p>
          <div class="moredet" id="aboutMore"><div class="pclip"><div class="morein">
            <p>Kansan budjetti on julkinen sähköinen asiointipalvelu, jonka kautta äänioikeutettu kansalainen voi osallistua maksamiensa verojen käyttökohteiden päättämiseen.</p>
            <p>Palvelussa jaat 10 pistettä valtion menoihin ja 10 pistettä kotikuntasi menoihin. Pisteet kohdistuvat siihen osaan veroistasi, jota ei ole sidottu pakollisiin menoihin, kuten velkojen korkoihin, EU-jäsenmaksuun ja muihin lakisääteisiin tai sopimuksiin perustuviin velvoitteisiin.</p>
            <p>Kaikkien äänestäjien jaoista muodostetaan kansan budjetti. Antamasi äänet vaikuttavat suoraan siihen, miten valtion ja kuntasi verovarat kohdennetaan talousarviossa. Jokaisen äänestäjän jaolla on sama paino maksettujen verojen määrästä riippumatta.</p>
            <p>Voit verrata jakoasi eduskuntapuolueiden julkaisemiin jakoihin tai käyttää puolueen jakoa oman jakosi pohjana. Jakoa voi muuttaa äänestyksen päättymiseen saakka (${DEMO.closes}).</p>
            <p>Äänestys toteutetaan vaalisalaisuutta noudattaen, eikä yksittäistä jakoa voida yhdistää äänestäjään.</p>
          </div></div></div>
        </div>`;
  function home() {
    const next = Object.keys(LEVELS).find(l => !state.confirmed[l]);
    const done = Object.keys(LEVELS).find(l => state.confirmed[l]);
    const fresh = !Object.keys(LEVELS).some(l => used(l) || state.confirmed[l]);
    // Vain Verosi on avattava (valinnainen oma summa); muut askeleet seuraavat polkua.
    const taxOpen = ui.shown = ui.open === 'vero' ? 'vero' : null;
    // Ensikävijälle näkyvä otsikko ja johdanto; palaavalle kävijälle otsikko vain ruudunlukijalle.
    return `${brand('Kansan budjetti', 'Päätä itse, mihin verosi menevät')}
    <main>
      ${fresh ? `<div class="intro"><h1 class="homeh" tabindex="-1">Jos sinä saisit päättää, mihin<br> verosi menisivät?</h1><p class="lead">Nyt saat. Jaa 10&nbsp;pistettä valtiolle ja&nbsp;10&nbsp;kunnalle.</p>
        ${aboutText()}</div>`
        : `<h1 class="visually-hidden" tabindex="-1">Kansan budjetti</h1>`}
      ${taxBar(taxOpen === 'vero')}
      <ol class="path card" aria-label="Äänestyksen vaiheet">
        ${Object.keys(LEVELS).map((l, i) => levelStep(l, i + 1, next)).join('')}
        ${resultStep(next, done)}
      </ol>
      ${facts()}
      ${demoBox()}
    </main>`;
  }
  // Konseptidemo-huomioboksi jokaisen näkymän alaosassa: huomautus, Tietoa konseptista ja nollaus.
  // Tietoa-sivulla ei linkitetä sivuun itseensä.
  function demoBox() {
    const onAbout = location.hash.replace(/^#/, '') === 'tietoa';
    return `
      <div class="demobox">
      <p class="demonote">Konseptidemo. Budjettiluvut ovat vuoden 2026 talousarvioista, puolueet ja tulokset keksittyjä.${COUNTER ? '<br>Käyttöä lasketaan nimettömästi, ilman evästeitä.' : ''}</p>
      ${ui.confirmReset ? `
      <div class="resetask" role="group" aria-labelledby="resetQ">
        <p id="resetQ">Nollataanko demo? Verosummasi ja molemmat jakosi poistetaan.</p>
        <div class="actions"><button class="btn ghost" data-action="reset-cancel">Peruuta</button><button class="btn danger" data-action="reset-yes">Nollaa</button></div>
      </div>` : `<div class="homelinks">${onAbout ? '' : '<button class="link" data-go="tietoa">Tietoa konseptista</button>'}<button class="link subtle" data-action="reset">Nollaa demo</button></div>`}
      </div>`;
  }

  const lockIcon = 'M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3';
  const lockedCard = (lvl, inResults) => {
    const Lk = LEVELS[lvl].locked;
    return `<section class="locked" aria-label="Pakolliset menot, lukittu osuus">
        <span class="ic">${svg(lockIcon, '#5E665E', 18)}</span>
        <span class="t"><span class="hd"><b>Pakolliset menot</b><span class="lk">Lukittu</span></span>
          <span class="amt">${Math.round(Lk.share * 100)} % · ${eur(lockedTax(lvl))}</span>
          <span>${inResults ? 'Maksetaan joka tapauksessa, joten ne eivät olleet äänestettävissä.' : `Maksetaan joka tapauksessa. Pisteesi jakavat loput ${eur(freeTax(lvl))}.`}</span>
          <details class="lkdet"><summary>Mitä tähän kuuluu?</summary><span>${Lk.items.join(', ')}.</span></details></span>
      </section>`;
  };

  // Haamupisteet: 10 pistepalloa, nykyinen osuus näkyy niiden takana haaleana alueena.
  const ptsTxt = n => n.toLocaleString('fi-FI') + ' p';
  // Yhteinen pallorivi jako- ja tulosnäkymälle. fill voi olla murtoluku (tuloksissa), viimeinen pallo täyttyy osittain.
  // you: tuloksissa oman jaon kohta pystyviivana pallojen päällä.
  // prev: jakosivulla edellinen arvo, jolloin juuri täyttyneet pallot saavat pop-animaation.
  const dots = (fill, ghost, pal, you, prev) => `<span class="pts" aria-hidden="true">
      <span class="ghost" style="width:calc(${ghost} * (var(--d) + 3px) + 1.5px);background:${pal.bg};border-color:${pal.bar}"></span>
      ${you === undefined ? '' : `<span class="you" style="left:calc(${you} * (var(--d) + 3px) + 1.5px)"></span>`}
      ${Array.from({ length: TOTAL }, (_, k) => {
        const f = Math.max(0, Math.min(1, fill - k));
        const cls = `f${prev !== undefined && f > Math.max(0, Math.min(1, prev - k)) ? ' pop' : ''}`;
        if (f >= 0.999) return `<i class="${cls}" style="--k:${k};background:${pal.bar};box-shadow:none"></i>`;
        if (f > 0.05) return `<i class="${cls}" style="--k:${k};background:linear-gradient(90deg,${pal.bar} ${f * 100}%,transparent ${f * 100}%)"></i>`;
        return '<i></i>';
      }).join('')}
    </span>`;

  // Periaate: vapaa, oma valinta ensin. Puolueisiin verrataan vasta oman jaon jälkeen,
  // ja jos puolueen jaon ottaa käyttöön, se on vain muokattava lähtökohta.
  const baseModified = lvl => {
    const b = state.base[lvl];
    return b && state.alloc[lvl].some((v, i) => v !== LEVELS[lvl].parties[b].profile[i]);
  };
  const baseNote = lvl => {
    const b = state.base[lvl];
    if (!b) return '';
    return `<section class="basenote" style="--pc:${PARTIES[b].color}">
        ${partyRing(lvl, b, 40)}
        <span class="t"><b>Pohjana ${PARTIES[b].name}:n jako${baseModified(lvl) ? ' · muokattu' : ''}</b>
          <span>Siirrä pisteitä vapaasti. Jaosta tulee sinun, kun vahvistat sen.</span>
          <button class="link" data-action="clear-base">Tyhjennä ja aloita alusta</button></span>
      </section>`;
  };

  // Koko otsikko avaa lisätiedot; pieni kärki nimen perässä vihjaa siitä. Kärki sidotaan viimeiseen sanaan, jotta se ei rivity yksin.
  const nameWithCaret = name => {
    const k = name.lastIndexOf(' ');
    return `${name.slice(0, k + 1)}<span class="lastw">${name.slice(k + 1)}<span class="caret" aria-hidden="true">${svg('M6 9l6 6 6-6', 'currentColor', 16, 2.2)}</span></span>`;
  };
  // Sektorin lisätiedot: kuvaus, osuus nykyisestä budjetista ja budjetin jakautuminen sektorin sisällä.
  // Paneeli on aina DOMissa ja avautuu animoiden (0fr → 1fr), jotta avaus ei hyppää.
  function catInfo(lvl, i, per) {
    const L = LEVELS[lvl], c = L.cats[i], inf = INFO[lvl][c.id], pal = PALETTE[c.c], cur = L.current[i];
    // Sävyt kategorian väristä: osat erottuvat toisistaan mutta kuuluvat samaan sektoriin.
    const shade = k => `color-mix(in srgb, ${pal.bar} ${100 - k * 18}%, #fff)`;
    return `
          <div class="catinfo${ui.info === i ? ' open' : ''}" id="ci-${i}"><div class="pclip"><div class="ciin">
            <p>${inf.d}</p>
            <p class="cinow">Nykyisessä budjetissa <b>${ptsTxt(cur)}</b> eli ${pct(cur * 10)} jaettavasta. Sinun veroistasi se olisi noin <b>${eur(cur * per)}</b>.</p>
            <p class="cihd">${inf.hd || 'Miten sektorin budjetti jakautuu'}</p>
            <div class="cibar" aria-hidden="true">${inf.parts.map(([, v], k) => `<i style="flex:${v};background:${shade(k)}"></i>`).join('')}</div>
            <ul class="ciparts">${inf.parts.map(([n, v], k) => `<li><i style="background:${shade(k)}"></i><span>${n}</span><b>${v} %</b></li>`).join('')}</ul>
            <p class="cinote">${SOURCES[lvl]}</p>
          </div></div></div>`;
  }
  function allocate(lvl) {
    const L = LEVELS[lvl], a = state.alloc[lvl], r = left(lvl), per = freeTax(lvl) / TOTAL;
    // Tasot jaetaan yksi kerrallaan etusivun kautta, joten jakosivulla ei ole valtio/kunta-valitsinta; taso näkyy otsikossa.
    return `${bar(`Mihin ${lvl === 'kunta' ? 'kunnan' : 'valtion'} verosi menisivät?`, '')}
    <main>
      <section class="card budget">
        ${pointRing(lvl, 96)}
        <div class="left"><b>${r ? `${num(r)} ${pisteWord(r)} jäljellä` : 'Kaikki jaettu!'}</b>
          <span>${num(used(lvl))} / 10 jaettu</span>
          <span class="per">1 piste = <strong>${eur(per)}</strong></span>
          <span class="stepnote">Napauta palloja tai paina + / −</span></div>
        <!-- Nykyinen budjetti näytetään vain pyynnöstä (oletuksena pois), jotta oma jako syntyy ilman ankkuria. -->
        <button class="switch curtoggle" role="switch" aria-checked="${!!ui.showCur}" data-action="toggle-cur"><i class="gh" aria-hidden="true"></i><span class="lbl">Näytä nykyinen budjetti</span><span class="track" aria-hidden="true"><span class="knob"></span></span></button>
      </section>
      ${baseNote(lvl)}
      <section class="cats${ui.showCur ? '' : ' nocur'}">
        ${L.cats.map((c, i) => `
        <div class="cat ${a[i] ? '' : 'zero'}">
          <button class="cathd" data-action="cat-info" data-i="${i}" aria-expanded="${ui.info === i}" aria-controls="ci-${i}">
            <span class="ic" style="--pc:${PALETTE[c.c].bar}">${svg(ICONS[c.icon], PALETTE[c.c].fg)}</span>
            <span class="t"><b>${nameWithCaret(c.name)}</b><span class="fig"><span class="eur">${eur(a[i] * per)}</span><span class="nw"> · nyt ${ptsTxt(L.current[i])}</span></span><span class="visually-hidden">, lisätietoja sektorista</span></span>
          </button>
          <span class="step">
            <button data-dec="${i}" ${a[i] ? '' : 'disabled'} aria-label="Vähennä puoli pistettä: ${c.name}">${svg('M6 12h12', 'currentColor', 14, 2.6)}</button>
            <output>${num(a[i])}</output>
            <button class="p${r ? '' : ' full'}" data-inc="${i}" aria-label="Lisää puoli pistettä: ${c.name}">${svg('M12 6v12M6 12h12', 'currentColor', 14, 2.6)}</button>
          </span>
          <span class="ghostrow tap" data-dots="${i}" role="img" aria-label="${c.name}: sinä ${ptsTxt(a[i])}${ui.showCur ? `, nykyinen budjetti ${ptsTxt(L.current[i])}` : ''}">
            ${dots(a[i], L.current[i], PALETTE[c.c], undefined, anim && anim.lvl === lvl && anim.i === i ? anim.prev[i] : undefined)}
          </span>
          ${catInfo(lvl, i, per)}
        </div>`).join('')}
      </section>
      ${r ? '' : subLinks(`<button class="link" data-go="vertailu/${lvl}">Vertaa jakoasi puolueisiin</button>`)}
      ${lockedCard(lvl)}
      ${state.confirmed[lvl] ? tip('M4 12.5l5 5L20 6.5', 'Tämä jako on vahvistettu. Jos muutat sitä, vahvista uudelleen.') : ''}
      ${demoBox()}
    </main>
    <div class="foot">
      ${r ? `<button class="btn" disabled>Jaa vielä ${num(r)} ${pisteWord(r)}</button>`
          : `<button class="btn${anim && anim.lvl === lvl && sum(anim.prev) < TOTAL ? ' enable' : ''}" data-go="vahvista/${lvl}">Jatka vahvistukseen</button>`}
    </div>`;
  }

  function compare(lvl) {
    const L = LEVELS[lvl], a = state.alloc[lvl];
    const ranked = Object.keys(PARTIES).map(k => ({ k, s: similarity(a, L.parties[k].profile) })).sort((x, y) => y.s - x.s);
    const sel = ui.cmp[lvl] || ranked[0].k;
    const p = PARTIES[sel], prof = L.parties[sel].profile;
    // Erot sektoreittain suurimmasta pienimpään: vastaa suoraan kysymykseen "missä olemme eri mieltä?".
    const diffs = L.cats.map((c, i) => ({ c, you: a[i], them: prof[i], d: a[i] - prof[i] })).filter(x => x.you || x.them)
      .sort((x, y) => Math.abs(y.d) - Math.abs(x.d));
    const sgn = d => d > 0 ? '+' + num(d) : d < 0 ? '−' + num(-d) : '±0';
    return `${bar('Kuka ajattelee kuten sinä?', 'jako/' + lvl)}
    <main>
      ${seg(lvl, 'vertailu', k => used(k) > 0)}
      <section class="card matches">
        ${ranked.map(({ k, s }) => `
        <button class="match ${k === sel ? 'sel' : ''}" data-action="pick" data-party="${k}" aria-pressed="${k === sel}">
          ${partyRing(lvl, k, 52)}
          <span class="t"><b>${PARTIES[k].name}</b><small>${PARTIES[k].tagline}</small><span class="bar"><i style="width:${used(lvl) ? s : 0}%"></i></span></span>
          <span class="pct">${used(lvl) ? s + ' %' : '–'}</span>
        </button>`).join('')}
      </section>
      <section class="card">
        <h2 class="h2">Sinun jakosi ja ${p.name}</h2>
        <div class="row-l"><span>Sinä</span><span>${num(used(lvl))} / 10 pistettä</span></div>
        ${stack(lvl, a, 0, false, 'Sinun jakosi: ' + listText(lvl, a))}
        <div class="row-l"><span>${p.name}</span><span>10 pistettä</span></div>
        ${stack(lvl, prof, 0, false, p.name + ': ' + listText(lvl, prof))}
        <table class="diffs">
          <caption class="visually-hidden">Erot sektoreittain, pisteinä</caption>
          <thead><tr><th scope="col">Sektori</th><th scope="col">Sinä</th><th scope="col">${p.name.replace('Puolue ', '')}</th><th scope="col">Ero</th></tr></thead>
          <tbody>${diffs.map(x => `<tr><th scope="row"><i style="background:${PALETTE[x.c.c].bar}"></i>${x.c.name}</th><td>${num(x.you)}</td><td>${num(x.them)}</td><td class="${x.d > 0 ? 'up' : x.d < 0 ? 'down' : ''}">${sgn(x.d)}</td></tr>`).join('')}</tbody>
        </table>
        ${subLinks(`<button class="link" data-action="adopt" data-party="${sel}">Vaihda ${p.name}:n jakoon ja muokkaa sitä</button>`)}
      </section>
      ${tip('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01', used(lvl) ? 'Vertailu on tietoa, ei suositus. Sinun jakosi on yhtä arvokas, vaikka se ei muistuttaisi yhtäkään puoluetta.' : 'Jaa ensin pisteesi, niin näet, kuka on lähimpänä sinua.')}
      ${demoBox()}
    </main>
    <div class="foot">
      ${left(lvl) ? `<button class="btn" data-go="jako/${lvl}">Palaa jakamaan</button>`
                  : `<button class="btn" data-go="vahvista/${lvl}">Jatka omalla jaolla</button>`}
    </div>`;
  }

  function confirmView(lvl) {
    const L = LEVELS[lvl], a = state.alloc[lvl], per = freeTax(lvl) / TOTAL;
    if (left(lvl)) return allocate(lvl);
    const rows = L.cats.map((c, i) => ({ c, v: a[i] })).filter(x => x.v).sort((x, y) => y.v - x.v);
    const title = lvl === 'kunta' ? 'Kunnan verot · ' + DEMO.municipality : L.title;
    return `${bar('Tarkista jakosi', 'jako/' + lvl)}
    <main>
      <section class="card">
        <h2 class="h2" style="margin-bottom:4px">${title} · ${eur(levelTax(lvl))}</h2>
        <p class="origin">${state.base[lvl] ? `Lähtökohtana ${PARTIES[state.base[lvl]].name}:n jako${baseModified(lvl) ? ', jota muokkasit' : ' sellaisenaan'}` : 'Oma jakosi'}</p>
        <div style="margin-bottom:10px">${stack(lvl, a, 14, true)}</div>
        ${rows.map(({ c, v }) => `<div class="sum"><span><i style="background:${PALETTE[c.c].bar}"></i>${c.name}</span><b>${num(v)} p · ${eur(v * per)}</b></div>`).join('')}
        <div class="sum lockrow"><span>${svg(lockIcon, 'currentColor', 14)}Pakolliset menot (lukittu)</span><b>${eur(lockedTax(lvl))}</b></div>
        ${subLinks(`<button class="link" data-go="jako/${lvl}">Muokkaa jakoa</button>`)}
      </section>
      <section class="info">
        <h3>Entä jos en äänestä?</h3>
        <p>Silloin verosi jaetaan puolueiden kesken ${L.election} tuloksen mukaan, ja kukin puolue käyttää osuutensa oman ohjelmansa painotuksilla.</p>
      </section>
      ${tip('M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3', 'Jakosi on salainen. Tuloksissa näkyvät vain koosteet.')}
      ${demoBox()}
    </main>
    <div class="foot">
      ${state.confirmed[lvl]
        ? `<button class="btn" data-go="tulokset/${lvl}">Katso tulokset</button>`
        : `<button class="btn" data-action="confirm" data-level="${lvl}">Vahvista ääni</button>`}
    </div>`;
  }

  // Vahvistuksen jälkeinen näkymä: ääni on laskettu, ja tästä jatketaan seuraavaan tasoon tai tuloksiin.
  function doneView(lvl) {
    if (!state.confirmed[lvl]) return home();
    const other = Object.keys(LEVELS).find(k => !state.confirmed[k]);
    const gen = l => l === 'kunta' ? 'kunnan' : 'valtion';
    return `${bar('Ääni vahvistettu', '')}
    <main>
      <section class="card donec">
        ${pointRing(lvl, 96)}
        <h2 class="h2">${other ? `Kiitos! ${gen(lvl)[0].toUpperCase() + gen(lvl).slice(1)} verojen jakosi on mukana kansan budjetissa.` : 'Kiitos! Molemmat jakosi on vahvistettu.'}</h2>
        <p>Voit muuttaa jakoa ${DEMO.closes} asti.</p>
        ${stack(lvl, state.alloc[lvl], 14, false, 'Jakosi: ' + listText(lvl, state.alloc[lvl]))}
      </section>
      ${other ? tip(null, `Seuraavaksi <b>${other === 'kunta' ? 'kunnan verot · ' + DEMO.municipality : 'valtion verot'}</b>: jaettavana ${eur(freeTax(other))}.`)
        // Viimeinen vahvistus: demo leviää vain jakamalla, joten jakaminen nostetaan esiin.
        : `<section class="card sharec"><p>Mitä useampi jakaa veronsa, sitä paremmin kansan tahto näkyy.</p>
          <button class="btn ghost" data-action="share-demo">${svg(shareIcon, 'currentColor', 18)}Jaa demo eteenpäin</button></section>`}
      ${subLinks(
        other ? `<button class="link" data-go="tulokset/${lvl}">Katso ${gen(lvl)} tulokset</button>` : '',
        `<button class="link" data-action="share" data-level="${lvl}">Jaa oma jakosi</button>`,
        '<button class="link" data-go="">Etusivulle</button>')}
      ${demoBox()}
    </main>
    <div class="foot">
      ${other ? `<button class="btn" data-go="jako/${other}">${used(other) ? `Jatka ${gen(other)} jakoa` : `Aloita ${gen(other)} jako`}</button>`
              : `<button class="btn" data-go="tulokset/${lvl}">Katso tulokset</button>`}
    </div>`;
  }

  function computeResults(lvl) {
    const L = LEVELS[lvl], p = ui.part / 100;
    const viaParties = L.cats.map((_, i) => Object.keys(L.parties).reduce((s, k) => s + L.parties[k].result / 100 * L.parties[k].profile[i], 0));
    const final = L.cats.map((_, i) => p * L.voterAvg[i] + (1 - p) * viaParties[i]);
    return { final, p };
  }

  function resultsBody(lvl) {
    const L = LEVELS[lvl];
    const { final, p } = computeResults(lvl);
    // Samat pallorivit kuin jakonäkymässä: pisteinä ja prosentteina äänestettävistä veroista.
    // Pakolliset menot ovat lukittu oma korttinsa listan lopussa.
    const ls = L.locked.share;
    const mine = state.alloc[lvl];
    const rows = L.cats.map((c, i) => ({ c, pts: final[i], cur: L.current[i], you: mine[i] })).sort((x, y) => y.pts - x.pts);
    const gap = rows.reduce((b, r) => Math.abs(r.pts - r.cur) > Math.abs(b.pts - b.cur) ? r : b, rows[0]);
    const diff = (gap.pts - gap.cur) * 10;
    // Oma jako kansan budjettiin verrattuna: missä annoit selvimmin enemmän ja missä vähemmän kuin muut.
    const more = rows.reduce((b, r) => r.you - r.pts > b.you - b.pts ? r : b, rows[0]);
    const less = rows.reduce((b, r) => r.you - r.pts < b.you - b.pts ? r : b, rows[0]);
    const pp = r => pct(Math.abs(r.you - r.pts) * 10).replace(/\s%$/, ' %‑yks.');
    const youLine = `
      <section class="card yousum">
        <h2 class="h2">Sinun jakosi ja kansan budjetti</h2>
        <p class="simrow"><span>Samankaltaisuus</span><b data-sim="${similarity(mine, final)}">${similarity(mine, final)} %</b></p>
        ${more.you - more.pts >= 0.5 ? `<p class="sum"><span>Painotit muita enemmän</span><b>${more.c.name} +${pp(more)}</b></p>` : ''}
        ${less.you - less.pts <= -0.5 ? `<p class="sum"><span>Painotit muita vähemmän</span><b>${less.c.name} −${pp(less)}</b></p>` : ''}
        <p class="note">Demossa muiden jaot ovat keksittyjä, joten yksittäinen ääni ei liikuta kansan budjetin lukuja.</p>
      </section>`;
    // Järjestys vastaa käyttäjän kysymyksiä: mihin kansa jakoi verot, miten minä vertaudun, ja vasta sitten miten tulos syntyi.
    return `
      <h2 class="h2 sect">Mihin kansa jakoi ${lvl === 'kunta' ? 'kunnan' : 'valtion'} verot</h2>
      <p class="cats-hint"><span><i class="dot"></i>Kansan budjetti</span><span><i class="gh"></i>Nykyinen (${DEMO.year - 1})</span><span><i class="youk"></i>Sinun jakosi</span></p>
      <section class="cats">
        ${rows.map((r, ri) => `
        <div class="cat res" style="--r:${ri}">
          <span class="ic" style="--pc:${PALETTE[r.c.c].bar}">${svg(ICONS[r.c.icon], PALETTE[r.c.c].fg)}</span>
          <span class="t"><b>${r.c.name}</b></span>
          <span class="rv">${pct(r.pts * 10)}</span>
          <span class="ghostrow" role="img" aria-label="${r.c.name}: kansan budjetti ${pct(r.pts * 10)}, nykyinen budjetti ${pct(r.cur * 10)}, sinun jakosi ${pct(r.you * 10)}">
            ${dots(r.pts, r.cur, PALETTE[r.c.c], r.you)}
            <span class="nw">nyt ${pct(r.cur * 10)}<br>sinä ${pct(r.you * 10)}</span>
          </span>
        </div>`).join('')}
      </section>
      <p class="note sect">Osuudet äänestettävistä ${lvl === 'kunta' ? 'kunnan' : 'valtion'} veroista, 1 pallo = 10 %. Suurin ero nykyiseen: <b>${gap.c.name}</b> ${diff > 0 ? '+' : '−'}${pct(Math.abs(diff))}-yks.</p>
      ${youLine}
      <section class="card partc">
        <h2 class="h2">Mitä enemmän äänestäjiä, sitä enemmän kansan tahto tulee näkyväksi</h2>
        <div class="stack" role="img" aria-label="${pct(p * 100)} jakoi itse, ${pct((1 - p) * 100)} jaettiin puolueiden kautta"><i style="flex:${p};background:var(--green)"></i><i style="flex:${1 - p};background:#9CC596"></i></div>
        <p><b>${Math.round(p * 100)} %</b> äänioikeutetuista jakoi itse. Muiden <b>${Math.round((1 - p) * 100)} %</b> jaettiin ${L.election} tuloksen mukaan.</p>
        <p class="note">Siksi jokainen jako painaa: jokainen äänestäjä vähentää puolueiden osuutta.</p>
      </section>
      ${lockedCard(lvl, true)}
      <section class="card">
        <h2 class="h2">Äänestämättä jääneiden osuus puolueille</h2>
        <div class="stack" role="img" aria-label="${Object.keys(L.parties).map(k => `${PARTIES[k].name} ${pct((1 - p) * L.parties[k].result)}`).join(', ')}">${Object.keys(L.parties).map(k => `<i style="flex:${L.parties[k].result};background:${PARTIES[k].color}"></i>`).join('')}</div>
        <div class="legend">${Object.keys(L.parties).map(k => `<span><i style="background:${PARTIES[k].color}"></i>${PARTIES[k].name} ${pct((1 - p) * L.parties[k].result)}</span>`).join('')}</div>
        <p class="note">Osuudet äänestettävistä veroeuroista (kuten yllä), jaettu ${L.election} tuloksen (${Object.keys(L.parties).map(k => k + ' ' + L.parties[k].result + ' %').join(', ')}) mukaan.</p>
      </section>`;
  }

  function results(lvl) {
    // Tulokset avautuvat vasta oman vahvistuksen jälkeen, jotta muiden valinnat eivät ankkuroi omaa jakoa.
    if (!state.confirmed[lvl]) {
      return `${bar('Kansan budjetti ' + DEMO.year, '')}
    <main>
      <section class="card gate">
        <span class="ic">${svg(lockIcon, '#006600', 22)}</span>
        <h2 class="h2">Tulokset avautuvat, kun olet vahvistanut jakosi</h2>
        <p>Näin muiden valinnat eivät ohjaa omaasi. ${lvl === 'kunta' ? 'Kunnan' : 'Valtion'} verojen jakosi: ${num(used(lvl))} / 10 pistettä.</p>
      </section>
      ${demoBox()}
    </main>
    <div class="foot">
      <button class="btn" data-go="jako/${lvl}">${used(lvl) ? 'Jatka jakoa' : 'Jaa verot'}</button>
    </div>`;
    }
    return `${bar('Kansan budjetti ' + DEMO.year, '')}
    <main>
      ${seg(lvl, 'tulokset', k => state.confirmed[k])}
      <div id="res" style="display:flex;flex-direction:column;gap:12px">${resultsBody(lvl)}</div>
      <p class="note center">Nykyinen budjetti on vuoden ${DEMO.year - 1} talousarviosta. Kansan budjetti, osallistuminen ja puolueet ovat keksittyjä.</p>
      ${demoBox()}
    </main>
    <div class="foot">
      <button class="btn" data-action="share" data-level="${lvl}">${svg(shareIcon, 'currentColor', 20)}Jaa oma jakosi</button>
    </div>`;
  }

  // ---------- jaettu jako ----------
  // Jakolinkki #jaettu-kunta-6530200: yksi merkki sektoria kohden, puolikkaina pisteinä base36-muodossa (0–k).
  // Näkymä vain näyttää jaon; avaajan oma jako ei muutu.
  const encodeAlloc = a => a.map(v => Math.round(v * 2).toString(36)).join('');
  function decodeAlloc(lvl, code) {
    const n = LEVELS[lvl].cats.length;
    if (!code || code.length !== n || !/^[0-9a-k]+$/.test(code)) return null;
    const a = [...code].map(ch => parseInt(ch, 36) / 2);
    const s = sum(a);
    return s > 0 && s <= TOTAL ? a : null;
  }
  function shared(lvl, code) {
    const L = LEVELS[lvl], a = decodeAlloc(lvl, code);
    if (!a) return home();
    const rows = L.cats.map((c, i) => ({ c, v: a[i], cur: L.current[i] })).sort((x, y) => y.v - x.v);
    const mine = used(lvl) ? similarity(state.alloc[lvl], a) : null;
    return `${bar(`Näin joku jakoi ${lvl === 'kunta' ? 'kunnan' : 'valtion'} verot`, '')}
    <main>
      <section class="card">
        <h2 class="h2" style="margin-bottom:10px">${lvl === 'kunta' ? 'Kunnan verot · ' + DEMO.municipality : L.title}</h2>
        ${stack(lvl, a, 14, false, 'Jaettu jako: ' + listText(lvl, a))}
      </section>
      <h2 class="h2 sect">Jaettu jako vs. nykyinen</h2>
      <section class="cats">
        ${rows.map((r, ri) => `
        <div class="cat res" style="--r:${ri}">
          <span class="ic" style="--pc:${PALETTE[r.c.c].bar}">${svg(ICONS[r.c.icon], PALETTE[r.c.c].fg)}</span>
          <span class="t"><b>${r.c.name}</b></span>
          <span class="rv">${pct(r.v * 10)}</span>
          <span class="ghostrow" role="img" aria-label="${r.c.name}: jaettu jako ${pct(r.v * 10)}, nykyinen budjetti ${pct(r.cur * 10)}">
            ${dots(r.v, r.cur, PALETTE[r.c.c])}
            <span class="nw">nyt ${pct(r.cur * 10)}</span>
          </span>
        </div>`).join('')}
      </section>
      <p class="note sect">Osuudet äänestettävistä ${lvl === 'kunta' ? 'kunnan' : 'valtion'} veroista, 1 pallo = 10 %. Katkoviiva näyttää nykyisen budjetin.</p>
      ${tip('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01', mine === null
        ? 'Mihin sinun verosi menisivät? Jaa omat pisteesi ja vertaa.'
        : `Sinun jakosi ja tämä jako ovat <b>${mine} %</b> samanlaiset.`)}
      ${subLinks('<button class="link" data-go="">Mikä Kansan budjetti on?</button>')}
      ${demoBox()}
    </main>
    <div class="foot">
      ${state.confirmed[lvl] ? `<button class="btn" data-go="tulokset/${lvl}">Katso tulokset</button>`
        : `<button class="btn" data-go="jako/${lvl}">${used(lvl) ? 'Jatka omaa jakoasi' : 'Tee oma jakosi'}</button>`}
    </div>`;
  }

  // ---------- tietoa konseptista ----------
  // Vastaukset ensimmäisiin kysymyksiin, joita demo herättää. Kuvaa demon todellista mallia.
  const FAQ = [
    ['Mikä tämä on?',
      `Konseptidemo ajatuksesta, jossa jokainen voisi kertoa, mihin hänen verorahansa pitäisi käyttää. Jaat 10 pistettä valtion ja kunnan menoihin, ja kaikkien jaoista lasketaan kansan budjetti. Demo ei ole virallinen palvelu. Nykyisen budjetin luvut ovat valtion ja Tampereen vuoden 2026 talousarvioista, mutta puolueet, vaalitulokset ja muiden äänestäjien jaot ovat keksittyjä.`],
    ['Olisiko äänestys sitova?',
      `Ei nykyisellä lailla. Perustuslain mukaan valtion talousarviosta päättää eduskunta, ja kunnan talousarviosta päättää valtuusto. Ensimmäinen askel olisi neuvoa-antava äänestys, jonka tulos olisi päättäjien käytössä. Sitovuus vaatisi lainmuutoksia.`],
    ['Miten pisteistä tulee budjetti?',
      `Kaikkien jakojen keskiarvosta. Euromäärät vain havainnollistavat, mitä pisteet tarkoittaisivat sinun veroissasi. Äänestämättä jättäneiden osuus jaetaan eduskunta- ja kuntavaalien tuloksen mukaan puolueiden ilmoittamilla jaoilla.`],
    ['Painaako enemmän veroja maksavan ääni enemmän?',
      `Ei. Jokaisen jako painaa yhtä paljon, maksoi hän veroja paljon tai vähän: yksi ihminen, yksi ääni. Harkitsimme myös Ayn Randin ajattelua mukailevaa mallia, jossa ääni painaisi maksettujen verojen mukaan, eli jokainen päättäisi enemmän omista euroistaan. Valitsimme samanarvoisen painon, koska verojen mukainen paino olisi todennäköisesti perustuslain yhdenvertaisuusperiaatteen vastainen.`],
    ['Miksi kaikkea ei voi jakaa?',
      `Osa menoista on sidottu: velan korot, EU-jäsenmaksu, valtion henkilöstön eläkkeet ja hallinto. Ne on lukittu, ja pisteet jakavat vain loput. Valtion puolella lukittu on myös kunnille maksettava valtionosuus, koska kuntien menoista äänestetään kunnan puolella. Lakisääteisiä on paljon muitakin menoja, kuten kansaneläkkeet ja työttömyysturva, mutta niiden tasosta päätetään silti budjetissa, joten ne ovat jaettavissa.`],
    ['Mistä luvut tulevat?',
      `Valtion luvut ovat vuoden 2026 talousarviosta lisätalousarvioineen (valtiovarainministeriön ajantasainen yhdistelmä 5.11.2026, budjetti.vm.fi). Menoja on yhteensä 91,8 miljardia euroa. Talousarvion hallinnonalat ja luvut on ryhmitelty demon sektoreihin näin:</p>
      <ul class="srclist">
        <li><b>Terveys ja sote:</b> hyvinvointialueiden rahoitus sekä sairausvakuutuksen, terveydenhuollon tuen ja valvonnan menot (29,7 mrd €)</li>
        <li><b>Sosiaaliturva ja eläkkeet:</b> kansan- ja yrittäjäeläkkeet, työttömyysturva, perhe-etuudet, asumistuki ja toimeentulotuki (11,9 mrd €)</li>
        <li><b>Koulutus ja tutkimus:</b> opetus- ja kulttuuriministeriön koulutus, korkeakoulut, tutkimus ja opintotuki (8,2 mrd €)</li>
        <li><b>Infrastruktuuri ja liikenne:</b> liikenne- ja viestintäministeriö ilman Yleisradiota (3,4 mrd €)</li>
        <li><b>Turvallisuus ja puolustus:</b> puolustus-, sisä- ja oikeusministeriö (10,2 mrd €)</li>
        <li><b>Työ, elinkeinot ja asuminen:</b> työ- ja elinkeinoministeriö, maa- ja metsätalousministeriö sekä asumisen tuet (6,3 mrd €)</li>
        <li><b>Ympäristö ja ilmasto:</b> ympäristöministeriö ilman asumista (0,2 mrd €)</li>
        <li><b>Kulttuuri, liikunta, nuoriso:</b> taide ja kulttuuri, liikunta, nuorisotyö ja Yleisradio (1,4 mrd €)</li>
        <li><b>Kolmas sektori ja järjestöt:</b> sosiaali- ja terveysjärjestöjen avustukset (0,3 mrd €)</li>
        <li><b>Kansainvälinen toiminta:</b> ulkoministeriö, kehitysyhteistyö mukaan lukien (1,2 mrd €)</li>
        <li><b>Lukittu, 20,7 %:</b> valtion henkilöstön eläkkeet, kuntien valtionosuudet, valtionvelan korot, EU-jäsenmaksu, Ahvenanmaan siirrot sekä eduskunta, valtioneuvosto, verotus ja muu yleishallinto (19,0 mrd €)</li>
      </ul>
      <p>Kunnan luvut ovat Tampereen vuoden 2026 talousarviosta. Ne ovat nettomenoja eli sitä osaa menoista, joka katetaan veroilla ja valtionosuuksilla, ei asiakasmaksuilla tai lipputuloilla. Sektorit noudattavat talousarvion lautakuntia ja palveluryhmiä, koska talousarvio ei erittele menoja tarkemmin:</p>
      <ul class="srclist">
        <li><b>Päiväkodit ja esiopetus</b> (188,8 milj. €) ja <b>Peruskoulut</b> (236,7 milj. €): kasvatus- ja opetuslautakunta</li>
        <li><b>Lukiot, työllisyys ja elinkeinot</b> (149,8 milj. €): elinvoima- ja osaamislautakunta ilman valtion rahoittamaa ammatillista koulutusta</li>
        <li><b>Kirjastot, museot ja kulttuuri</b> (69,2 milj. €) ja <b>Liikunta ja nuoriso</b> (55,0 milj. €): kulttuuri- ja vapaa-aikalautakunta</li>
        <li><b>Kadut, puistot ja kaupunkiympäristö</b> (54,2 milj. €): yhdyskuntalautakunta</li>
        <li><b>Joukkoliikenne</b> (38,0 milj. €): kaupungin osuus Nyssen ja raitiotien kustannuksista</li>
        <li><b>Lukittu, 18,7 %:</b> konsernihallinto ja yhteiset menot sekä lainojen korot (182 milj. €)</li>
      </ul>
      <p>Pois on jätetty pienet kaupunkikehityksen ohjelmat sekä asunto- ja kiinteistöpalvelut, joiden kulut näkyvät jo muiden palvelujen tilavuokrissa. Ryhmittely on tulkinta, ja moni meno sopisi useampaan sektoriin. Euromäärät omista veroistasi ovat edelleen esimerkkejä: valtion ja kunnan osuus veroistasi riippuu tuloistasi ja kotikunnastasi.`],
    ['Kuka voisi äänestää?',
      `Äänioikeutetut, vahvasti tunnistautuneina esimerkiksi Suomi.fi-tunnistuksella. Näin jokaisella on yksi ääni tasoa kohden. Kuten vaaleissa, ääni ei saisi olla yhdistettävissä äänestäjään.`],
    ['Miksi puolueet ovat mukana?',
      `Puolueet julkaisisivat omat jakonsa samassa muodossa, joten niitä voi verrata omaan jakoon. Vertailu on vapaaehtoinen ja avautuu vasta, kun olet jakanut pisteesi, jotta valinta on oma.`],
    ['Mitä minusta tallennetaan?',
      `Demossa jakosi ja verosummasi tallentuvat vain omaan selaimeesi, eivätkä ne lähde minnekään. ${COUNTER ? 'Sivuston käyttöä lasketaan nimettömästi, ilman evästeitä ja henkilötietoja: vain kuinka monta kertaa esimerkiksi jako on vahvistettu.' : 'Mitään ei lähetetä palvelimelle.'}`],
    ['Kuka on tämän taustalla?',
      `Yksi työtön UI/UX- ja palvelusuunnittelija, jolla oli yllättävän paljon aikaa miettiä, mihin hänen veroeuronsa oikein menevät. Kun vastausta ei löytynyt, hän teki asiasta käyttöliittymän, koska niin suunnittelijat käsittelevät tunteitaan.</p>
      <p>Kansan budjetti on harrastusprojekti eikä virallinen palvelu, mutta suunnittelutyö on aivan oikeaa: käyttäjäpolku, saavutettavuus, testaus ja lukematon määrä kierroksia oman etusivun kritisointia.</p>
      <p>Jos tiimisi tarvitsee ihmisen, joka tekee monimutkaisista asioista helppokäyttöisiä (ja tuntee nyt valtion menot paremmin kuin moni kansanedustaja), portfolio löytyy osoitteesta <a href="https://titiu.com/" target="_blank" rel="noopener">titiu.com</a>. Palkkatoiveen voi jakaa kymmeneen pisteeseen.`,
      // Tekijän logo (titiu.com/img/tiu-logo.svg) upotettuna, linkkinä portfolioon.
      `<a class="faqlogo" href="https://titiu.com/" target="_blank" rel="noopener" aria-label="Titiu Rajanto, portfolio titiu.com"><svg viewBox="0 0 80 80" width="56" height="56" aria-hidden="true"><path fill="#833D87" d="M14.8 28.68C6.3 28.2 2.4 31.37.757 33.4.393 35.58.2 37.79.21 40c0 3.587.476 7.064 1.365 10.372C3.907 45.395 14.8 28.68 14.8 28.68zm51.22 34.054c-3.84 0-5.82-4.414-6.053-10.237-6.654 10.18-11.38 11.623-13.505 11.806-14.43 1.243-5.813-29.74 3.574-29.74 2.1 0 2.162 2.208.25 4.916-5.042 7.132-2.1 11.28.257 11.722 7.17 1.186 6.354-12.526 13.7-17.84 2.685-1.938 4.53 1.8 4.362 1.382 2.96 5.9-4.318 17.298.644 17.56 3.136.06 8.446-4.662 10.315-6.424A39.96 39.96 0 0 0 80 40.003C80 17.967 62.14.104 40.104.104c-14.4 0-27.032 7.64-34.044 19.087 1.18-.75 2.83-1.665 4.235-1.95 4.197-.945 10.158.135 12.226.614 7.14 1.695 14.33-.92 20.98-2.25 5.206-1.288.862 8.153-1.634 10.17-7.103 4.835-12.35 3.463-19.72 3.214-9.505 12.503-10.506 19.896-7.44 22.726 7.622 6.04 17.132-3.14 19.478-4.572 3.115-1.73 3.245 1.4 1.185 5.017C28.626 63.78 14.437 64.9 8.92 64.89c7.3 9.147 18.56 15 31.182 15 16.92 0 31.382-10.537 37.18-25.408-2.88 3.646-7.468 8.246-11.273 8.246l.012.005zm-12.583-39c1.517.208.855 1.703 1.744 2.317.875.605 2.055-.477 3.152 1.025 1.63 2.392-1.3 4.288-3.678 4.65-2.735.55-3.2-.385-3.832-3.732-.336-2.206.24-4.585 2.614-4.26z"/></svg></a>`],
  ];
  function about() {
    return `${bar('Tietoa konseptista', '')}
    <main>
      <p class="sub" style="margin-top:0">Vastauksia kysymyksiin, joita Kansan budjetti herättää.</p>
      ${FAQ.map(([q, a, logo]) => `<section class="card faq">${logo ? `<div class="faqhd"><h2 class="h2">${q}</h2>${logo}</div>` : `<h2 class="h2">${q}</h2>`}<p>${a}</p></section>`).join('')}
      ${demoBox()}
    </main>
    <div class="foot"><button class="btn" data-go="">Takaisin etusivulle</button></div>`;
  }

  // ---------- reititys ----------
  const routes = { jako: allocate, vertailu: compare, vahvista: confirmView, tulokset: results, jaettu: shared, kiitos: doneView };
  function render() {
    // Reitit ovat muotoa #jako-valtio (pelkkä #nimi toimii myös jaetuissa linkeissä); jaettu jako #jaettu-valtio-koodi.
    const [view, lvl, code] = location.hash.replace(/^#/, '').split('-');
    const fn = routes[view];
    app.innerHTML = view === 'tietoa' ? about() : fn && LEVELS[lvl] ? fn(lvl, code) : home();
    // Logo pyörähtää paikalleen vain ensimmäisellä piirrolla, samankaltaisuus laskee nollasta ylös.
    const bb = app.querySelector('.brandbar');
    if (bb && !ui.logoShown) bb.classList.add('logo-in');
    ui.logoShown = true;
    // Sisääntuloanimaatiot (tulokset, kiitos) vain kun näkymä vaihtuu, ei saman näkymän uudelleenpiirrossa.
    const fresh = location.hash !== ui.lastHash; ui.lastHash = location.hash;
    app.classList.toggle('enter', fresh);
    const sim = app.querySelector('[data-sim]');
    if (sim && fresh) countUp(sim, 0, +sim.dataset.sim, v => Math.round(v) + ' %', 700);
    if (view === 'jaettu' && LEVELS[lvl]) trackOnce('jaettu');
    if (view === 'tietoa') trackOnce('tietoa');
    if (view === 'vertailu' && LEVELS[lvl]) trackOnce('vertailu');
    if (view === 'tulokset' && state.confirmed[lvl]) trackOnce('tulokset');  }
  function go(path) {
    const target = path ? '#' + path.replace('/', '-') : '';
    if (location.hash === target || (!target && location.hash === '#')) { render(); focusHeading(); } else location.hash = target;
    window.scrollTo(0, 0);
  }
  function currentLevel() { return location.hash.replace(/^#/, '').split('-')[1]; }

  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    // Ilman kiinteää alapalkkia (etusivu) ilmoitus tulee lähelle alareunaa.
    t.classList.toggle('low', !app.querySelector('.foot'));
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // Jakosivun luvut rullaavat edellisestä arvosta uuteen (näkymä on jo piirretty uusilla arvoilla).
  function runAnim() {
    const A = anim; anim = null;
    if (!A) return;
    const { lvl, i, prev } = A, a = state.alloc[lvl], per = freeTax(lvl) / TOTAL;
    const half = v => Math.round(v * 2) / 2;
    countUp(app.querySelector('.budget .left b'), TOTAL - sum(prev), left(lvl),
      v => { v = half(v); return v ? `${num(v)} ${pisteWord(v)} jäljellä` : 'Kaikki jaettu!'; });
    countUp(app.querySelectorAll('.cat .eur')[i], prev[i] * per, a[i] * per, eur);
  }

  // ---------- saavutettavuus ----------
  // Näkymä piirretään kokonaan uudelleen, joten kohdistus palautetaan käsin.
  function focusHeading() {
    const h = app.querySelector('h1');
    if (h) h.focus({ preventScroll: true });
  }
  function keepFocus(kind, other, i) {
    const b = app.querySelector(`[data-${kind}="${i}"]`);
    const fb = app.querySelector(`[data-${other}="${i}"]`);
    (b && !b.disabled ? b : fb || app).focus();
  }
  function sr(msg) {
    const s = document.getElementById('sr');
    s.textContent = '';
    setTimeout(() => { s.textContent = msg; }, 30);
  }
  function announce(lvl, i) {
    const n = state.alloc[lvl][i], r = left(lvl);
    sr(`${LEVELS[lvl].cats[i].name}: ${num(n)} ${pisteWord(n)}.${r ? ` ${num(r)} jäljellä.` : ' Kaikki pisteet jaettu.'}`);
  }

  // ---------- oman jaon jakaminen ----------
  function shareMine(lvl) {
    const a = state.alloc[lvl], cats = LEVELS[lvl].cats;
    const all = cats.map((c, i) => ({ n: c.name, v: a[i] })).filter(x => x.v).sort((x, y) => y.v - x.v)
      .map(x => `${x.n} ${pct(x.v * 10)}`).join(', ');
    // Linkki avaa saman jaon vastaanottajalle (#jaettu-taso-koodi).
    return shareText(`Jaoin ${lvl === 'kunta' ? 'kunnan' : 'valtion'} veroni näin: ${all}. Mihin sinun verosi menisivät?`, `#jaettu-${lvl}-${encodeAlloc(a)}`);
  }
  const shareDemo = () => shareText('Jaoin veroni Kansan budjetti -demossa. Mihin sinun verosi menisivät? Kokeile:');
  async function shareText(text, hash = '') {
    // Ilman kyselyosaa, jotta seurantaparametrit (esim. fbclid) eivät kulje jaossa eteenpäin.
    const url = location.origin + location.pathname + hash;
    try {
      if (navigator.share) { await navigator.share({ title: 'Kansan budjetti', text, url }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); toast('Teksti kopioitu leikepöydälle'); sr('Jakoteksti kopioitu leikepöydälle.'); }
    catch (e) { toast('Jakaminen ei onnistu tässä selaimessa'); }
  }

  // ---------- tapahtumat ----------
  // Pallon napautus asettaa pisteet suoraan: vasen puolikas = ½ pistettä, oikea = koko piste.
  // Täytetyn viimeisen pallon napautus tyhjentää sen. Näppäimistöllä sama onnistuu +/−-napeilla.
  function tapDots(row, x) {
    const lvl = currentLevel(), i = +row.dataset.dots, a = state.alloc[lvl];
    const balls = [...row.querySelectorAll('.pts i')];
    if (!balls.length) return;
    // Lähin pallo vaakasuunnassa, jotta koko rivin korkeus toimii osuma-alueena.
    let k = 0, best = Infinity;
    balls.forEach((b, j) => { const r = b.getBoundingClientRect(), d = Math.abs(x - (r.left + r.width / 2)); if (d < best) { best = d; k = j; } });
    const r = balls[k].getBoundingClientRect();
    if (x < r.left - 8 || x > r.right + 8) return;
    let v = k + (x < r.left + r.width / 2 ? 0.5 : 1);
    if (v === a[i]) v = k;
    const room = a[i] + left(lvl);
    if (v > room) {
      if (room === a[i]) { toast('Vähennä ensin toisesta kohteesta'); sr('Kaikki pisteet on jaettu. Vähennä ensin toisesta kohteesta.'); return; }
      v = room; toast('Loput pisteet lisätty tänne');
    }
    if (v === a[i]) return;
    if (!used(lvl)) trackOnce('aloitettu_' + lvl);
    anim = { lvl, i, prev: a.slice() };
    a[i] = v; state.confirmed[lvl] = false; save(); render(); runAnim();
    announce(lvl, i);
    if (!left(lvl)) toast('Kaikki 10 pistettä jaettu');
  }

  app.addEventListener('click', e => {
    const row = e.target.closest('[data-dots]');
    if (row) return tapDots(row, e.clientX);
    const el = e.target.closest('button');
    if (!el || el.disabled) return;
    const lvl = currentLevel();
    if (el.dataset.go !== undefined) return go(el.dataset.go);
    if (el.dataset.inc !== undefined) {
      const i = +el.dataset.inc;
      // Täynnä: kerrotaan miten pistettä siirretään sen sijaan, että nappi olisi vain pois käytöstä.
      if (left(lvl) < STEP) { const m = 'Kaikki pisteet on jaettu. Vähennä ensin toisesta kohteesta, niin voit siirtää pisteen tänne.'; toast('Vähennä ensin toisesta kohteesta'); sr(m); return; }
      if (!used(lvl)) trackOnce('aloitettu_' + lvl);
      anim = { lvl, i, prev: state.alloc[lvl].slice() };
      state.alloc[lvl][i] += STEP; state.confirmed[lvl] = false; save(); render(); runAnim();
      keepFocus('inc', 'dec', i); announce(lvl, i);
      if (!left(lvl)) toast('Kaikki 10 pistettä jaettu');
      return;
    }
    if (el.dataset.dec !== undefined) {
      const i = +el.dataset.dec;
      if (state.alloc[lvl][i] > 0) { anim = { lvl, i, prev: state.alloc[lvl].slice() }; state.alloc[lvl][i] = Math.max(0, state.alloc[lvl][i] - STEP); state.confirmed[lvl] = false; save(); render(); runAnim(); keepFocus('dec', 'inc', i); announce(lvl, i); }
      return;
    }
    switch (el.dataset.action) {
      case 'pick': ui.cmp[lvl] = el.dataset.party; render(); break;
      case 'adopt':
        state.alloc[lvl] = LEVELS[lvl].parties[el.dataset.party].profile.slice();
        state.base[lvl] = el.dataset.party;
        state.confirmed[lvl] = false; save(); track('puolueen_pohja');
        toast(PARTIES[el.dataset.party].name + ':n jako pohjana – muokkaa vapaasti');
        go('jako/' + lvl); break;
      case 'confirm': {
        const l = el.dataset.level;
        state.confirmed[l] = true; save(); trackOnce('vahvistettu_' + l);
        go('kiitos/' + l); break;
      }
      case 'share': track('jaa'); shareMine(el.dataset.level); break;
      case 'share-demo': track('jaa'); shareDemo(); break;
      case 'clear-base':
        state.alloc[lvl] = zeros(lvl); state.base[lvl] = null; state.confirmed[lvl] = false; save(); render();
        focusHeading(); toast('Jako tyhjennetty'); break;
      // Nollaus pyyhkii kaikki jaot, joten se kysytään ensin sivulla itsellään.
      // (Selaimen confirm() ei toimi kaikissa upotuksissa, esim. Clauden artefaktissa se palauttaa heti false.)
      case 'reset':
        ui.confirmReset = true; render(); app.querySelector('[data-action="reset-cancel"]').focus(); break;
      case 'reset-cancel':
        ui.confirmReset = false; render(); app.querySelector('[data-action="reset"]').focus(); break;
      case 'reset-yes':
        state = blank(); ui.cmp = {}; ui.part = DEMO.participation; ui.open = undefined; ui.confirmReset = false; save();
        toast('Demo nollattu'); track('nollaus');
        // Nollauksen jälkeen palataan aina etusivulle (alinäkymissä jaot olisivat nyt tyhjiä).
        if (location.hash.replace(/^#/, '')) { go(''); break; }
        render(); focusHeading(); break;
      case 'toggle': {
        const k = el.dataset.step;
        setOpen(ui.shown === k ? null : k);
        break;
      }
      case 'cancel-tax': cancelTax(); break;
      // Sektorin lisätiedot: yksi auki kerrallaan, vaihdetaan luokat ilman uudelleenpiirtoa, jotta animaatio näkyy.
      case 'cat-info': {
        const i = +el.dataset.i;
        ui.info = ui.info === i ? undefined : i;
        app.querySelectorAll('.cathd').forEach(b => {
          const o = +b.dataset.i === ui.info;
          b.setAttribute('aria-expanded', o);
          document.getElementById('ci-' + b.dataset.i).classList.toggle('open', o);
        });
        break;
      }
      // Nykyisen budjetin näyttö jakosivulla: vaihdetaan luokka ilman uudelleenpiirtoa, jotta häivytys näkyy.
      case 'toggle-cur':
        ui.showCur = !ui.showCur;
        el.setAttribute('aria-checked', ui.showCur);
        app.querySelector('.cats').classList.toggle('nocur', !ui.showCur);
        app.querySelectorAll('.ghostrow').forEach((g, i) => {
          const L = LEVELS[lvl], c = L.cats[i];
          g.setAttribute('aria-label', `${c.name}: sinä ${ptsTxt(state.alloc[lvl][i])}${ui.showCur ? `, nykyinen budjetti ${ptsTxt(L.current[i])}` : ''}`);
        });
        break;
      // Esittelyn avaus ilman uudelleenpiirtoa, jotta siirtymä näkyy.
      case 'more':
        ui.more = !ui.more;
        el.closest('.official').classList.toggle('open', ui.more);
        el.setAttribute('aria-expanded', ui.more);
        el.textContent = ui.more ? 'Näytä vähemmän' : 'Lue lisää';
        break;
      case 'tax-pick': {
        const inp = document.getElementById('tax'); inp.value = el.dataset.v; inp.focus(); break;
      }
    }
  });
  app.addEventListener('submit', e => {
    if (e.target.dataset.form !== 'tax') return;
    e.preventDefault();
    const inp = document.getElementById('tax');
    const v = Math.round(Number(inp.value.replace(/[^\d]/g, '')));
    if (!v) {
      // Virhe kentän yhteydessä (ei pelkkä ohimenevä ilmoitus) ja kenttä merkitään virheelliseksi.
      document.getElementById('taxErr').textContent = 'Syötä summa euroina, esimerkiksi 8400.';
      inp.setAttribute('aria-invalid', 'true'); inp.focus(); return;
    }
    state.tax = Math.min(v, 1e7); state.taxOwn = true; save(); track('verosumma');
    // Suljetaan ensin animoiden, piirretään sitten uusilla euromäärillä (kaikki askeleet kiinni).
    setOpen(null); focusVero(); toast('Verosumma päivitetty');
    setTimeout(() => { if (!currentLevel() && ui.open === null) { render(); focusVero(); } }, 320);
  });
  app.addEventListener('keydown', e => {
    if (e.key === 'Escape' && e.target.closest && e.target.closest('[data-form="tax"]')) cancelTax();
  });
  app.addEventListener('input', e => {
    if (e.target.id === 'tax') {
      e.target.value = e.target.value.replace(/[^\d]/g, '').slice(0, 7);
      if (e.target.value) { e.target.removeAttribute('aria-invalid'); document.getElementById('taxErr').textContent = ''; }
    }
  });
  // Avaa yhden etusivun askeleen (tai null = kaikki kiinni) ilman uudelleenpiirtoa, jotta CSS-siirtymät näkyvät.
  function setOpen(k) {
    ui.open = ui.shown = k;
    app.querySelectorAll('.phead[data-action="toggle"]').forEach(b => {
      const o = b.dataset.step === k;
      b.setAttribute('aria-expanded', o);
      b.closest('.pstep').classList.toggle('open', o);
    });
  }
  const focusVero = () => { const b = app.querySelector('[data-step="vero"]'); if (b) b.focus(); };
  // Peruuta: palautetaan kenttä tallennettuun summaan ja suljetaan Verosi-askel.
  function cancelTax() {
    const inp = document.getElementById('tax');
    if (inp) { inp.value = state.tax; inp.removeAttribute('aria-invalid'); document.getElementById('taxErr').textContent = ''; }
    setOpen(null); focusVero();
  }

  // Työkaluvihjeet palkkien osille ([data-tip]): hiirellä hover, kosketuksella napautus.
  const tipBox = document.createElement('div');
  tipBox.className = 'tipbox'; tipBox.setAttribute('role', 'tooltip'); tipBox.hidden = true;
  document.body.appendChild(tipBox);
  let tipFor = null;
  const showTip = el => {
    tipFor = el; tipBox.textContent = el.dataset.tip; tipBox.hidden = false;
    const r = el.getBoundingClientRect(), w = tipBox.offsetWidth, h = tipBox.offsetHeight;
    const cx = r.left + r.width / 2, x = Math.max(8, Math.min(innerWidth - w - 8, cx - w / 2));
    tipBox.style.left = x + 'px'; tipBox.style.top = (r.top - h - 10) + 'px';
    tipBox.style.setProperty('--ax', (cx - x) + 'px');
  };
  const hideTip = () => { tipFor = null; tipBox.hidden = true; };
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const el = e.target.closest('[data-tip]'); if (el) showTip(el); });
  document.addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && e.target.closest('[data-tip]')) hideTip(); });
  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    const el = e.target.closest('[data-tip]');
    if (el && el !== tipFor) showTip(el); else hideTip();
  });
  window.addEventListener('scroll', hideTip, { passive: true });

  window.addEventListener('hashchange', () => { ui.open = undefined; ui.info = undefined; ui.confirmReset = false; hideTip(); render(); focusHeading(); });
  render();
  trackOnce('kaynti');

  // ---------- uusi versio ----------
  // Puhelimen selain näyttää auki jääneen välilehden muistista, joten uusi versio ei näy ennen uudelleenlatausta.
  // Kun välilehteen palataan, haetaan tuore index.html ja verrataan sen tiedostoversioita (versioi.js) ladattuihin.
  // Jos ne ovat muuttuneet, sivu ladataan uudelleen; jako säilyy, koska se on localStoragessa.
  // Artefaktiversiossa tiedostot ovat sivun sisällä (ei ?v=-tunnisteita), joten tarkistus ei tee siellä mitään.
  const versionsOf = html => (html.match(/\b[\w-]+\.(?:css|js)\?v=[0-9a-f]+/g) || []).sort().join(' ');
  const loaded = versionsOf([...document.querySelectorAll('link[href*="?v="],script[src*="?v="]')].map(e => e.getAttribute('href') || e.getAttribute('src')).join(' '));
  let lastCheck = Date.now();
  async function checkVersion() {
    if (!loaded || Date.now() - lastCheck < 30000) return; // korkeintaan kerran 30 sekunnissa
    lastCheck = Date.now();
    try {
      const res = await fetch(location.pathname, { cache: 'no-store' });
      if (!res.ok) return;
      const fresh = versionsOf(await res.text());
      if (!fresh || fresh === loaded) return;
      // Ei latauskierrettä: sama uusi versio yritetään ladata vain kerran (esim. jos palvelin tarjoaa vanhaa välimuistista).
      if (sessionStorage.getItem('sv-versio') === fresh) return;
      sessionStorage.setItem('sv-versio', fresh);
      location.reload();
    } catch (e) { /* offline tms.: jatketaan vanhalla versiolla */ }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkVersion(); });
  window.addEventListener('pageshow', e => { if (e.persisted) checkVersion(); }); // palautus selaimen välimuistista (bfcache)
})();
