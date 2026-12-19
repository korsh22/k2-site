/* Скалодром К2 — страницы блога: шапка, меню, поиск, прогресс чтения, оглавление, фильтр рубрик. */
/* Защита: каждый блок страницы запускается отдельно. Блока нет на странице — его скрипт пропускается;
   ошибка внутри одного блока пишется в консоль и не останавливает остальные. Новый блок — тоже в K2block(…) */
window.K2block = window.K2block || function (name, fn) { try { fn(); } catch (e) { if (window.console) console.error('K2: блок «' + name + '»', e); } };
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  // безопасные помощники: если элемента нет на странице — ничего не делают
  var on = function (el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt); };
  var put = function (el, t) { if (el) el.textContent = t; };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* Кнопки: стрелка в красной кнопке и заливка от курсора — как на главной */
  var ARROW = '<svg class="ico" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  $$('.btn').forEach(function (btn) {
    if (btn.classList.contains('btn--primary') && !$('.btn__arr', btn)) {
      var a = document.createElement('span');
      a.className = 'btn__arr'; a.setAttribute('aria-hidden', 'true'); a.innerHTML = ARROW + ARROW;
      btn.appendChild(a);
    }
    btn.addEventListener('mouseenter', function (e) {
      var r = btn.getBoundingClientRect();
      btn.style.setProperty('--x', (e.clientX - r.left) + 'px');
      btn.style.setProperty('--y', (e.clientY - r.top) + 'px');
      btn.style.setProperty('--s', (r.width * 2.4) + 'px');
    });
  });

  /* Промобар */
  var promo = $('#promo');
  if (promo) {
    if (store.get('k2-promo-closed') === '1') promo.classList.add('is-hidden');
    var px = $('.promo__x', promo);
    if (px) px.addEventListener('click', function () { promo.classList.add('is-hidden'); store.set('k2-promo-closed', '1'); });
  }

  /* Выпадающие меню */
  var dds = $$('.dd').filter(function (d) { return $('.dd__btn', d); });
  function closeDd(except) { dds.forEach(function (d) { if (d !== except) { d.classList.remove('is-open'); $('.dd__btn', d).setAttribute('aria-expanded', 'false'); } }); }
  dds.forEach(function (d) {
    var b = $('.dd__btn', d);
    b.addEventListener('click', function (e) { e.stopPropagation(); var o = !d.classList.contains('is-open'); closeDd(d); d.classList.toggle('is-open', o); b.setAttribute('aria-expanded', String(o)); });
  });
  document.addEventListener('click', function () { closeDd(); });

  /* Мобильное меню */
  var hdr = $('#hdr'), burger = $('.burger'), mmenu = $('#mmenu');
  function setMenu(open) {
    if (!mmenu) return;
    mmenu.classList.toggle('is-open', open);
    mmenu.setAttribute('aria-hidden', String(!open));
    if (burger) burger.setAttribute('aria-expanded', String(open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open && hdr) { hdr.classList.remove('is-hidden'); mmenu.style.paddingTop = (hdr.offsetHeight + 16) + 'px'; }
  }
  if (burger && mmenu) burger.addEventListener('click', function () { setMenu(!mmenu.classList.contains('is-open')); });
  $$('a', mmenu || document.createElement('div')).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* Поиск */
  var search = $('#search'), q = $('#q');
  function setSearch(open) { if (!search) return; search.classList.toggle('is-open', open); search.setAttribute('aria-hidden', String(!open)); if (open && q) setTimeout(function () { q.focus(); }, 50); }
  var sOpen = $('.js-search'), sClose = $('.js-search-close');
  if (sOpen) sOpen.addEventListener('click', function () { setSearch(true); });
  if (sClose) sClose.addEventListener('click', function () { setSearch(false); });
  if (search) search.addEventListener('click', function (e) { if (e.target === search) setSearch(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setSearch(false); setMenu(false); closeDd(); } });

  /* Появление */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(function (el) { reduce ? el.classList.add('in') : io.observe(el); });

  /* Прокрутка: шапка, прогресс чтения, активный пункт оглавления */
  var bar = $('.readbar span'), body = $('.art__body');
  var tocLinks = $$('.toc a'), heads = tocLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var lastY = scrollY, ticking = false;
  function frame() {
    var y = scrollY, dy = y - lastY; lastY = y;
    if (hdr) hdr.classList.toggle('is-solid', y > 40);
    if (hdr && (!mmenu || !mmenu.classList.contains('is-open'))) {
      if (dy > 4 && y > 400) hdr.classList.add('is-hidden');
      else if (dy < -4 || y < 160) hdr.classList.remove('is-hidden');
    }
    if (bar && body) {
      var r = body.getBoundingClientRect();
      var k = Math.min(1, Math.max(0, (innerHeight * 0.4 - r.top) / Math.max(1, r.height - innerHeight * 0.4)));
      bar.style.setProperty('--read', k.toFixed(4));
    }
    if (heads.length) {
      var cur = 0;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < innerHeight * 0.35) cur = i; });
      tocLinks.forEach(function (a, i) { a.classList.toggle('is-on', i === cur); });
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  /* Скопировать ссылку на статью */
  K2block('Ссылка на статью', function () {
  var cl = $('.copy-link');
  if (cl) cl.addEventListener('click', function () {
    var label = $('span', cl) || cl, base = label.textContent;
    var done = function () { cl.classList.add('is-done'); label.textContent = 'Ссылка скопирована'; setTimeout(function () { cl.classList.remove('is-done'); label.textContent = base; }, 1800); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(location.href).then(done, done);
    else { var t = document.createElement('textarea'); t.value = location.href; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); done(); }
  });

  });

  /* Фильтр статей: можно отметить несколько тем сразу; подборка открывается и ссылкой (blog/index.html#train, #skaly или #skaly,sila).
     Кнопки-рубрики (.chip) — на странице мероприятий: там выбор один */
  K2block('Фильтр статей', function () {
  var chips = $$('.chip[data-f]'), cards = $$('.bcard'), empty = $('.bempty'), pick = $('.bpick');
  var boxes = $$('.bf input'), heads = $$('.bf__name');
  var names = pick ? JSON.parse(pick.dataset.names) : {};
  var known = function (k) { return !!names[k] || chips.some(function (c) { return c.dataset.f === k && k !== 'all'; }); };
  // «Показать ещё» (только список блога): сначала MORE0 статей, по кнопке — ещё MORE_STEP; лимит считается по выбранной подборке
  var bmore = $('.bmore'), MORE0 = 10, MORE_STEP = 9, lim = MORE0, lastSel = [];
  function show(sel, keepHash, more) {
    if (!more) lim = MORE0; lastSel = sel;
    boxes.forEach(function (b) { b.checked = sel.indexOf(b.value) >= 0; });
    heads.forEach(function (h) { h.setAttribute('aria-pressed', String(sel.indexOf(h.dataset.f) >= 0)); });
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(sel.length ? sel.indexOf(c.dataset.f) >= 0 : c.dataset.f === 'all')); });
    var shown = 0;
    cards.forEach(function (c) {
      var tags = (c.dataset.tags || c.dataset.cat).split(' ');
      var on = !sel.length || sel.some(function (k) { return tags.indexOf(k) >= 0; });
      if (on) shown++;
      var vis = on && (!bmore || shown <= lim);
      c.hidden = !vis;
      if (vis) c.classList.add('in');
    });
    if (bmore) {
      var left = shown - lim;
      bmore.hidden = left <= 0;
      put($('.bmore__n', bmore), 'Показано ' + Math.min(lim, shown) + ' из ' + shown);
      put($('.js-bmore', bmore), 'Показать ещё ' + Math.min(MORE_STEP, Math.max(left, 0)));
    }
    if (empty) empty.hidden = shown > 0;
    if (pick) { pick.hidden = !sel.length; put($('b', pick), sel.map(function (k) { return names[k]; }).join(', ')); }
    if (!keepHash) history.replaceState(null, '', sel.length ? '#' + sel.join(',') : location.pathname);
  }
  var current = function () {
    return boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; })
      .concat(heads.filter(function (h) { return h.getAttribute('aria-pressed') === 'true'; }).map(function (h) { return h.dataset.f; }));
  };
  if (cards.length && (chips.length || boxes.length)) {
    chips.forEach(function (c) { c.addEventListener('click', function () { show(c.dataset.f === 'all' ? [] : [c.dataset.f]); }); });
    boxes.forEach(function (b) { b.addEventListener('change', function () { show(current()); }); });
    heads.forEach(function (h) { h.addEventListener('click', function () { h.setAttribute('aria-pressed', String(h.getAttribute('aria-pressed') !== 'true')); show(current()); }); });
    if (pick) on($('.bpick__x', pick), 'click', function () { show([]); });
    if (bmore) on($('.js-bmore', bmore), 'click', function () { lim += MORE_STEP; show(lastSel, true, true); });
    // темы раздела — по стрелке. Компьютер: выпадающий список поверх статей, открыт один, закрывается кликом мимо и Esc.
    // Телефон: разделы листаются в строку, темы — панелью под строкой; тоже открыт один, закрывается тапом мимо
    var groups = $$('.bf__g').filter(function (g) { return $('.bf__x', g) && $('.bf__h', g); }), mob = window.matchMedia('(max-width: 767px)');
    var bfWrap = $('.bf-wrap');
    var setOpen = function (g, open) {
      g.classList.toggle('is-closed', !open); $('.bf__x', g).setAttribute('aria-expanded', String(open));
      // пока список тем открыт — страница под ним слегка затемнена (клик по затемнению закрывает список)
      if (bfWrap) bfWrap.classList.toggle('is-open', groups.some(function (o) { return !o.classList.contains('is-closed'); }));
    };
    groups.forEach(function (g) { $('.bf__x', g).addEventListener('click', function () {
      var open = g.classList.contains('is-closed');
      if (open) groups.forEach(function (o) { if (o !== g) setOpen(o, false); }); // открыт один раздел (и на телефоне)
      setOpen(g, open);
    }); });
    // крестик в выпадающем списке тем — закрыть и вернуть фокус на раздел
    groups.forEach(function (g) { var c = $('.bf__close', g); if (c) c.addEventListener('click', function (e) { e.stopPropagation(); setOpen(g, false); $('.bf__x', g).focus({ preventScroll: true }); }); });
    // клик в любом месте строки раздела — как по стрелке
    groups.forEach(function (g) { $('.bf__h', g).addEventListener('click', function (e) { if (!e.target.closest('.bf__x')) $('.bf__x', g).click(); }); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.bf__g')) groups.forEach(function (g) { setOpen(g, false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      groups.forEach(function (g) { if (!g.classList.contains('is-closed')) { setOpen(g, false); $('.bf__x', g).focus(); } });
    });
    var fromHash = function () {
      var sel = location.hash.slice(1).split(',').map(decodeURIComponent).filter(known);
      show(sel, true);
      groups.forEach(function (g) { setOpen(g, false); }); // выбранное видно в строке «Подборка», панель тем сама не открывается
    };
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }
  });
})();

/* Загруженность зала — как на главной */
K2block('Загруженность зала', function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  // безопасные помощники: если элемента нет на странице — ничего не делают
  var on = function (el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt); };
  var put = function (el, t) { if (el) el.textContent = t; };
  /* ---------- Загруженность зала (онлайн из CRM) ----------
     Настройки — data-атрибуты у #occ:
       data-endpoint  адрес, который отдаёт JSON (через свой сервер / сниппет MODX — ключ CRM НЕ хранить на странице):
                      { "count": 23, "capacity": 120, "updated": "2026-10-14T15:20:00+03:00", "hourly": [..по часам 0–23, ожидаемое число людей..] }
       data-capacity  вместимость зала, если CRM её не отдаёт
       data-refresh   период обновления, секунд
     Пока data-endpoint пустой, показываются демо-данные с пометкой «Демо». */
  var occ = $('#occ');
  if (occ) {
    var OCC = { endpoint: occ.dataset.endpoint || '', capacity: +occ.dataset.capacity || 120, refresh: (+occ.dataset.refresh || 60) * 1000 };
    var hoursEl = $('.status'), openH = 8, closeH = 23;
    if (hoursEl) { openH = +hoursEl.dataset.open.split(':')[0]; closeH = +hoursEl.dataset.close.split(':')[0]; }
    // Типичная посещаемость по часам (демо): утро свободно, пик вечером
    var DEMO_HOURLY = [0,0,0,0,0,0,0,0,10,14,16,18,22,24,22,24,32,52,78,92,88,66,40,18];
    var spbHour = function () { return +new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', hour12: false }); };
    var chips = $$('.js-occ'), lines = $$('.js-occ-line');
    var occX = $('.occ__x', occ);
    var level = function (k) { return k < 0.35 ? { id: 'low', t: 'Свободно', d: 'Можно спокойно выбирать трассы' } : k < 0.7 ? { id: 'mid', t: 'Средняя загрузка', d: 'Людей немного, но\u00a0очереди на\u00a0популярные трассы бывают' } : { id: 'high', t: 'Много людей', d: 'Сейчас пик\u00a0— если хотите свободнее, загляните позже' }; };
    var plural = function (n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'человек' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'человека' : 'человек'; };
    var render = function (d) {
      var h = spbHour(), open = h >= openH && h < closeH;
      var cap = d.capacity || OCC.capacity, n = open ? Math.max(0, Math.round(d.count)) : 0, k = Math.min(1, n / cap);
      var L = level(k);
      chips.forEach(function (c) {
        c.dataset.level = open ? L.id : 'closed';
        put($('.occ-chip__n', c), open ? n : '—');
        c.setAttribute('aria-label', open ? 'Сейчас в\u00a0зале ' + n + ' ' + plural(n) + ', ' + L.t.toLowerCase() + '. Подробнее о\u00a0загруженности' : 'Зал закрыт. Загруженность по\u00a0часам');
      });
      lines.forEach(function (l) { l.dataset.level = open ? L.id : 'closed'; put($('span', l), open ? 'Сейчас в\u00a0зале ' + n + ' ' + plural(n) + ' · ' + L.t.toLowerCase() : 'Сейчас закрыто · загруженность по\u00a0часам'); });
      put($('.occ__n', occ), open ? n : '—');
      put($('.occ__unit', occ), open ? plural(n) + ' в\u00a0зале' : 'зал закрыт');
      put($('.occ__lvl', occ), open ? L.t : 'Сейчас закрыто');
      put($('.occ__desc', occ), open ? L.d : 'Откроемся в ' + openH + ':00');
      occ.dataset.level = open ? L.id : 'closed';
      var fillBar = $('.occ__bar i', occ), chart = $('.occ__chart', occ);
      if (fillBar) fillBar.style.width = (k * 100).toFixed(1) + '%';
      put($('.occ__cap', occ), 'из ' + cap + ' мест');
      // График по часам работы
      var hourly = d.hourly || DEMO_HOURLY, max = Math.max.apply(null, hourly.slice(openH, closeH)) || 1, html = '';
      var best = null;
      for (var i = openH; i < closeH; i++) {
        var v = hourly[i] || 0, cls = i === h ? ' is-now' : i < h ? ' is-past' : '';
        html += '<li class="occ__col' + cls + '" style="--v:' + (v / max).toFixed(3) + '"><i></i><span>' + (i % 3 === 0 || i === h ? i : '') + '</span></li>';
        if (i > h && (best === null || v < hourly[best])) best = i;
      }
      if (chart) chart.innerHTML = html;
      put($('.occ__tip', occ), best !== null && open ? 'Свободнее всего сегодня\u00a0— около ' + best + ':00' : 'Утром обычно свободнее всего');
      var upd = d.updated ? new Date(d.updated) : new Date();
      put($('.occ__upd span:last-child', occ), (d.demo ? 'Демо-\u2060данные · ' : 'Обновлено ') + upd.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' }));
      occ.classList.toggle('is-demo', !!d.demo);
    };
    var demo = function () {
      var h = spbHour(), m = new Date().getMinutes() / 60;
      var a = DEMO_HOURLY[h] || 0, b = DEMO_HOURLY[(h + 1) % 24] || 0;
      return { count: a + (b - a) * m + (Math.sin(Date.now() / 6e5) * 3), capacity: OCC.capacity, hourly: DEMO_HOURLY, demo: true };
    };
    var load = function () {
      if (!OCC.endpoint) { render(demo()); return; }
      fetch(OCC.endpoint, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw r; return r.json(); })
        .then(function (d) { render(d); })
        .catch(function () { render(demo()); });   // CRM недоступна — показываем демо, а не пустоту
    };
    load();
    setInterval(load, OCC.refresh);

    // Панель: открыть по плашке, закрыть по клику мимо / Esc
    var setPanel = function (open, from) {
      occ.hidden = !open;
      chips.concat(lines).forEach(function (c) { c.setAttribute('aria-expanded', String(open)); });
      if (open) {
        if (from && window.innerWidth > 767) {
          var r = from.getBoundingClientRect();
          occ.style.top = Math.round(r.bottom + 12) + 'px';
          occ.style.left = Math.round(Math.min(Math.max(16, r.left + r.width / 2 - 190), innerWidth - 396)) + 'px';
        } else { occ.style.top = ''; occ.style.left = ''; }
        if (occX) occX.focus({ preventScroll: true });
      }
    };
    chips.concat(lines).forEach(function (c) {
      c.addEventListener('click', function (e) { e.stopPropagation(); setPanel(occ.hidden, c); });
    });
    on(occX, 'click', function () { setPanel(false); });
    occ.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function () { if (!occ.hidden) setPanel(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !occ.hidden) setPanel(false); });
    window.addEventListener('scroll', function () { if (!occ.hidden && window.innerWidth > 767) setPanel(false); }, { passive: true });
  }
});

/* Подвал — как на главной: «камни» К и 2 встают на место при прокрутке, в букве К под «фонариком» проступает фото */
K2block('Подвал', function () {
  'use strict';
  var giant = document.querySelector('.foot__giant');
  if (!giant) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { giant.style.setProperty('--f', 1); }
  else {
    var tick = false;
    var frame = function () {
      var r = giant.getBoundingClientRect();
      giant.style.setProperty('--f', Math.min(1, Math.max(0, (innerHeight - r.top) / Math.max(1, r.height * 0.9))).toFixed(3));
      tick = false;
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
    window.addEventListener('resize', frame);
    frame();
  }
  var torch = giant.querySelector('.torch__c'), svg = giant.querySelector('svg'), k = giant.querySelector('.gk > path');
  if (!torch || !svg || !k) return;
  var move = function (x, y) {
    var pt = svg.createSVGPoint(); pt.x = x; pt.y = y;
    var m = svg.getScreenCTM(); if (!m) return;
    var s = pt.matrixTransform(m.inverse()), b = k.getBBox();
    torch.setAttribute('cx', s.x.toFixed(1)); torch.setAttribute('cy', s.y.toFixed(1));
    var near = s.x > b.x - 20 && s.x < b.x + b.width + 20 && s.y > b.y - 20 && s.y < b.y + b.height + 20;
    torch.setAttribute('r', near ? 130 : 0);
    giant.classList.toggle('is-torch', near);
  };
  var off = function () { torch.setAttribute('r', 0); giant.classList.remove('is-torch'); };
  giant.addEventListener('mousemove', function (e) { move(e.clientX, e.clientY); });
  giant.addEventListener('mouseleave', off);
  giant.addEventListener('touchmove', function (e) { var t = e.touches[0]; move(t.clientX, t.clientY); }, { passive: true });
  giant.addEventListener('touchend', off);
});
