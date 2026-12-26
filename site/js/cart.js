/* Скалодром К2 — корзина (все страницы).
   Хранение: localStorage, ключ «k2cart». Позиция: {id, kind, name, img, url, params[], unit, price, old, qty, max}.
     kind: training (тренировки, курсы, пробные) · event (мероприятия) · cert (сертификаты) · merch (товары).
   Кнопки «В корзину»: .js-cart-add с атрибутом data-cart='{…json позиции…}'.
   Значок в шапке: .hdr__cart .cart-n — число позиций в корзине.
   Страница корзины (korzina.html, #cart): таблица, промокод, оформление, «Оплатить» → банк → spasibo.html.
   ДЛЯ РАЗРАБОТЧИКА: цены, скидки и промокоды на сайте — только для показа. Итоговую сумму и промокод
   обязательно пересчитывает сервер при создании заказа, иначе их можно подменить в браузере. */
/* Защита: каждый блок страницы запускается отдельно. Блока нет на странице — его скрипт пропускается;
   ошибка внутри одного блока пишется в консоль и не останавливает остальные. Новый блок — тоже в K2block(…) */
window.K2block = window.K2block || function (name, fn) { try { fn(); } catch (e) { if (window.console) console.error('K2: блок «' + name + '»', e); } };
(function () {
  'use strict';
  var KEY = 'k2cart', ORDER_KEY = 'k2order', PROMO_KEY = 'k2promo';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var read = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  var write = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* приватный режим — корзина живёт до перезагрузки */ } };
  var mem = read(KEY, []);
  if (!Array.isArray(mem)) mem = [];
  var rub = function (n) { return Math.round(n).toLocaleString('ru-RU') + ' ₽'; };
  var esc = function (s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; };
  // склонение: 1 позиция, 2 позиции, 5 позиций
  var plural = function (n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };

  var Cart = {
    items: function () { return mem; },
    save: function () { write(KEY, mem); Cart.badge(); document.dispatchEvent(new CustomEvent('k2cart')); },
    key: function (it) { return it.id + '|' + (it.params || []).join('|'); },
    add: function (it, qty) {
      var k = Cart.key(it), found = mem.filter(function (x) { return Cart.key(x) === k; })[0];
      var max = it.max || 20;
      if (found) found.qty = Math.min(max, found.qty + (qty || 1));
      else mem.push({ id: it.id, kind: it.kind || 'training', name: it.name, img: it.img || '', url: it.url || '', params: it.params || [],
                      unit: it.unit || 'за штуку', price: +it.price || 0, old: +it.old || 0, qty: Math.min(max, qty || 1), max: max });
      Cart.save();
    },
    setQty: function (i, q) { if (!mem[i]) return; mem[i].qty = Math.max(1, Math.min(mem[i].max || 20, q)); Cart.save(); },
    remove: function (i) { mem.splice(i, 1); Cart.save(); },
    clear: function () { mem = []; Cart.save(); },
    count: function () { return mem.reduce(function (s, x) { return s + x.qty; }, 0); },
    badge: function () {
      var n = Cart.count();
      $$('.hdr__cart').forEach(function (a) {
        var b = $('.cart-n', a); if (b) { b.textContent = n > 99 ? '99+' : n; b.hidden = !n; }
        a.setAttribute('aria-label', n ? 'Корзина: ' + n + ' ' + plural(n, 'позиция', 'позиции', 'позиций') : 'Корзина пуста');
        a.classList.toggle('is-full', n > 0);
      });
    }
  };
  window.K2Cart = Cart;
  // Ответ сервера: {"paymentUrl": "…", "n": "номер заказа"}. Номер с сервера важнее временного из браузера — по нему «Спасибо» узнаёт заказ.
  // Корзину здесь не трогаем: если человек не оплатит и вернётся, заказ останется. Очищает её страница «Спасибо».
  var toBank = function (res, order) {
    if (!res || !res.paymentUrl) throw new Error('Сервер не вернул paymentUrl');
    if (res.n) order.n = String(res.n);
    write(ORDER_KEY, order); window.location.href = res.paymentUrl;
  };
  Cart.badge();
  window.addEventListener('storage', function (e) { if (e.key === KEY) { mem = read(KEY, []); Cart.badge(); document.dispatchEvent(new CustomEvent('k2cart')); } });

  /* ---------- Сообщение «Добавлено в корзину» ---------- */
  var toast;
  function showToast(name, base) {
    if (!toast) {
      toast = document.createElement('div'); toast.className = 'cart-toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.innerHTML = '<span class="cart-toast__ic" aria-hidden="true">✓</span><span><b>Добавлено в корзину</b><small>' + esc(name) + '</small></span>' +
      '<a class="btn btn--primary btn--sm" href="' + base + 'korzina.html">Перейти в корзину</a>';
    toast.classList.remove('is-on'); void toast.offsetWidth; toast.classList.add('is-on');
    clearTimeout(toast._t); toast._t = setTimeout(function () { toast.classList.remove('is-on'); }, 5000);
  }
  var base = (function () { var s = $('script[src*="js/cart.js"]'); return s ? s.getAttribute('src').replace(/js\/cart\.js.*$/, '') : ''; })();
  Cart.toast = function (name) { showToast(name, base); };

  /* ---------- Кнопки «В корзину» ---------- */
  $$('.js-cart-add').forEach(function (b) {
    b.addEventListener('click', function () {
      var it; try { it = JSON.parse(b.dataset.cart); } catch (e) { return; }
      // Варианты товара (.itp__vars): каждая группа должна быть выбрана; выбранное — в параметры позиции.
      // Выбор есть и в шапке, и в правой карточке (они синхронизированы) — проверяем тот, что рядом с кнопкой
      var vars = $('.itp__vars', b.closest('.itp__card') || b.closest('.itp__ht') || document);
      if (vars) {
        var groups = $$('.itp__var', vars), miss = [], chosen = [];
        groups.forEach(function (g) {
          var c = $('input:checked', g), k = $('legend', g).textContent;
          if (c) chosen.push(k + ': ' + c.value.replace(/\u00a0/g, ' ')); else miss.push(k.toLowerCase());
        });
        var err = $('.itp__vars-err', vars);
        if (miss.length) {
          err.textContent = 'Выберите ' + miss.join(' и ') + ', чтобы добавить в корзину';
          err.hidden = false; vars.classList.add('is-bad');
          vars.scrollIntoView({ behavior: 'smooth', block: 'center' });
          var first = $('.itp__var input:not(:checked)', vars); if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 400);
          return;
        }
        err.hidden = true; vars.classList.remove('is-bad');
        it.params = (it.params || []).concat(chosen);
      }
      Cart.add(it, 1);
      showToast(it.name, base);
      if (b.dataset.cartDone) { if (!b.dataset.cartLabel) b.dataset.cartLabel = b.innerHTML; b.innerHTML = b.dataset.cartDone; }
      b.classList.add('is-added');
    });
  });

  // выбор варианта: тот же вариант отмечается во втором блоке выбора; убирает подсказку «Выберите размер»
  $$('.itp__vars input').forEach(function (i) {
    i.addEventListener('change', function () {
      $$('.itp__vars input').forEach(function (o) { if (o !== i && o.dataset.k === i.dataset.k && o.value === i.value) o.checked = true; });
      var all = $$('.itp__vars'); if (!all.length || !$$('.itp__var', all[0]).every(function (g) { return $('input:checked', g); })) return;
      all.forEach(function (v) { v.classList.remove('is-bad'); $('.itp__vars-err', v).hidden = true; });
      $$('.js-cart-add.is-added').forEach(function (b) { b.classList.remove('is-added'); if (b.dataset.cartLabel) b.innerHTML = b.dataset.cartLabel; });  // другой вариант — можно добавить снова
    });
  });

  // Элемент окна или формы; если его скрыли в CMS — пустая замена вне страницы, чтобы остальное работало
  var part = function (s, r) { return $(s, r) || document.createElement('input'); };
  var mark = function (el, ok) { var f = el.closest('.field'); if (f) f.classList.toggle('is-bad', !ok); };
  // Проверка контактов: поля, которых нет в форме, не проверяются. Возвращает первое неверное поле или null
  function badField(f, needPhone) {
    var ph = f.phone.value.replace(/\D/g, ''), ok = {
      name: !f.name.isConnected || !!f.name.value.trim(),
      phone: !f.phone.isConnected || ph.length === 11 || (!needPhone && !ph.length),
      mail: !f.mail.isConnected || /^\S+@\S+\.\S+$/.test(f.mail.value.trim()),
      agree: !f.agree.isConnected || f.agree.checked };
    mark(f.name, ok.name); mark(f.phone, ok.phone); mark(f.mail, ok.mail);
    f.err.classList.toggle('is-on', !ok.agree);
    return !ok.name ? f.name : !ok.phone ? f.phone : !ok.mail ? f.mail : !ok.agree ? f.agree : null;
  }
  var fieldsOf = function (form) {
    return { name: part('[name="name"]', form), phone: part('[name="phone"]', form), mail: part('[name="email"]', form), agree: part('[name="agree"]', form), err: part('.field__err--agree', form) };
  };

  /* ---------- Телефон: маска +7 (корзина и быстрая покупка) ---------- */
  function phoneMask(phone) {
    phone.addEventListener('focus', function () { if (!phone.value) phone.value = '+7 '; });
    phone.addEventListener('blur', function () { if (phone.value.replace(/\D/g, '').length <= 1) phone.value = ''; });
    phone.addEventListener('input', function () {
      var d = phone.value.replace(/\D/g, ''); if (d[0] === '8') d = '7' + d.slice(1); if (d[0] !== '7') d = '7' + d; d = d.slice(0, 11);
      var o = '+7'; if (d.length > 1) o += ' ' + d.slice(1, 4); if (d.length > 4) o += ' ' + d.slice(4, 7); if (d.length > 7) o += '-' + d.slice(7, 9); if (d.length > 9) o += '-' + d.slice(9, 11);
      phone.value = o;
    });
  }

  /* ---------- Быстрая покупка из прайса (окно #buy, кнопки .js-buy) ----------
     data-buy кнопки — JSON {id, kind, name, desc, unit, price, old, max, alt: {label, note, price, old}}; alt — льготная цена (может не быть).
     Корзину не трогает: заказ из одной позиции сразу уходит на data-action формы в том же виде, что и из корзины (плюс quick: true). */
  K2block('Быстрая покупка', function () {
    var dlg = $('#buy'), btns = $$('.js-buy');
    if (!dlg || !dlg.showModal || !btns.length) return;
    var form = $('form', dlg); if (!form) return;
    var it = null, n = 1, html = document.documentElement;
    var isAlt = function () { return !!(it.alt && part('[name="tarif"][value="alt"]', form).checked); };
    var cur = function () { return isAlt() ? it.alt : it; };
    var draw = function () {
      var c = cur(), max = it.max || 10, sale = c.old > c.price;
      part('.buy__unit-v', dlg).textContent = rub(c.price);
      part('.buy__old', dlg).textContent = sale ? rub(c.old) : ''; part('.buy__old', dlg).hidden = !sale;
      part('.step__v', dlg).textContent = n;
      part('[data-d="-1"]', dlg).disabled = n <= 1; part('[data-d="1"]', dlg).disabled = n >= max;
      part('.buy__total-v', dlg).textContent = rub(c.price * n);
      part('.buy__hint', dlg).hidden = !isAlt();
    };
    var close = function () {
      if (!dlg.open || dlg.classList.contains('is-closing')) return;
      dlg.classList.add('is-closing');
      setTimeout(function () { dlg.classList.remove('is-closing'); dlg.close(); }, 200);
    };
    dlg.addEventListener('close', function () { html.classList.remove('modal-open'); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    dlg.addEventListener('mousedown', function (e) { if (e.target === dlg) close(); });
    $$('.js-buy-close', dlg).forEach(function (b) { b.addEventListener('click', close); });
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        try { it = JSON.parse(b.dataset.buy); } catch (e) { return; }
        n = 1; part('[name="tarif"][value="main"]', form).checked = true;   // контакты, если уже вводили, остаются
        part('.buy__name', dlg).textContent = it.name; part('.buy__desc', dlg).textContent = it.desc || '';
        part('.buy__unit', dlg).textContent = it.unit || '';
        part('.buy__tarif', dlg).hidden = !it.alt;
        if (it.alt) {
          part('.buy__t-main', dlg).textContent = rub(it.price); part('.buy__t-name', dlg).textContent = it.alt.label.replace(/ цена$/, '');
          part('.buy__t-alt', dlg).textContent = rub(it.alt.price); part('.buy__hint', dlg).textContent = it.alt.note.replace(/\s*—?\s*при предъявлении документа\.?$/, '.') + ' Купить можно онлайн, документ покажете на ресепшене при первом посещении.';
        }
        part('.buy__fail', dlg).hidden = true; part('.cform__go', form).disabled = false;
        draw(); html.classList.add('modal-open'); dlg.showModal(); form.scrollTop = 0;
      });
    });
    $$('.step__b', dlg).forEach(function (b) { b.addEventListener('click', function () { n = Math.min(it.max || 10, Math.max(1, n + +b.dataset.d)); draw(); }); });
    $$('[name="tarif"]', form).forEach(function (r) { r.addEventListener('change', draw); });
    var F = fieldsOf(form), name = F.name, phone = F.phone, mail = F.mail, agree = F.agree;
    phoneMask(phone);
    [name, phone, mail].forEach(function (i) { i.addEventListener('input', function () { mark(i, true); }); });
    agree.addEventListener('change', function () { if (agree.checked) F.err.classList.remove('is-on'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = badField(F, true);
      if (first) { form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake'); first.focus(); return; }
      var c = cur(), sum = c.price * n, full = (c.old > c.price ? c.old : c.price) * n;
      var order = { n: 'K2-' + String(Date.now()).slice(-6), date: new Date().toISOString(), quick: true,
        items: [{ id: it.id, kind: it.kind, name: it.name, url: it.url, params: it.alt ? ['Цена: ' + (isAlt() ? 'льготная' : 'обычная')] : [], unit: it.unit, price: c.price, old: c.old, qty: n, max: it.max }],
        promo: null, totals: { base: full, disc: full - sum, items: sum, promo: 0, total: sum },
        buyer: { name: name.value.trim(), phone: phone.value, email: mail.value.trim(), comment: '' } };
      var go = part('.cform__go', form), action = form.dataset.action; go.disabled = true;
      var done = function () { write(ORDER_KEY, order); window.location.href = base + 'spasibo.html?order=' + encodeURIComponent(order.n); };
      // ЗДЕСЬ РАЗРАБОТЧИК: тот же адрес, что у корзины; сервер сам считает сумму и отвечает {"paymentUrl": "…"}. Пустой data-action — демо.
      if (!action) { done(); return; }
      fetch(action, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify(order) })
        .then(function (r) { if (!r.ok) throw r; return r.json(); })
        .then(function (res) { toBank(res, order); })
        .catch(function () { go.disabled = false; part('.buy__fail', dlg).hidden = false; });
    });
  });

  /* ---------- Страница корзины ---------- */
  K2block('Корзина', function () {
  var root = $('#cart');
  if (!root) return;
  // Промокоды — ДЕМО. На сайте их проверяет сервер (адрес — атрибут data-promo-action у #cart).
  var PROMO = {
    'K2-10': { type: 'pct', v: 10, t: 'скидка 10%' },
    'START500': { type: 'sum', v: 500, t: 'скидка 500 ₽' },
    'LETO2026': { expired: true }
  };
  var promo = read(PROMO_KEY, null);
  var list = part('.cart__list', root), empty = $('.cart__empty', root), full = $('.cart__full', root);
  var pForm = $('.cart__promo', root), pIn = pForm && $('[name="promo"]', pForm), pMsg = $('.cart__promo-msg', root);

  function totals() {
    var base = 0, items = 0;
    mem.forEach(function (x) { items += x.price * x.qty; base += (x.old > x.price ? x.old : x.price) * x.qty; });
    var pd = 0;
    if (promo && PROMO[promo.code] && !PROMO[promo.code].expired) {
      var P = PROMO[promo.code]; pd = P.type === 'pct' ? Math.round(items * P.v / 100) : Math.min(items, P.v);
    }
    return { base: base, disc: base - items, items: items, promo: pd, total: Math.max(0, items - pd) };
  }
  function row(x, i) {
    var sale = x.old > x.price;
    var params = x.params && x.params.length ? '<ul class="cart__params">' + x.params.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '<span class="cart__none">—</span>';
    var name = x.url ? '<a class="cart__name" href="' + esc(x.url) + '">' + esc(x.name) + '</a>' : '<b class="cart__name">' + esc(x.name) + '</b>';
    return '<div class="cart__row" role="row" data-i="' + i + '">' +
      '<div class="cart__item" role="cell">' + (x.img ? '<img src="assets/img/' + esc(x.img) + '" alt="" loading="lazy">' : '<span class="cart__ph" aria-hidden="true"></span>') +
        '<span>' + name + '<span class="cart__kind">' + ({ training: 'Тренировка', event: 'Мероприятие', cert: 'Сертификат', merch: 'Товар' }[x.kind] || '') + '</span></span></div>' +
      '<div class="cart__opts" role="cell"><span class="cart__lbl">Параметры</span>' + params + '</div>' +
      '<div class="cart__unit" role="cell"><span class="cart__lbl">Цена</span>' + (sale ? '<s>' + rub(x.old) + '</s>' : '') + '<b>' + rub(x.price) + '</b><small>' + esc(x.unit) + '</small>' +
        (sale ? '<span class="cart__sale">−' + Math.round(100 - x.price * 100 / x.old) + '%</span>' : '') + '</div>' +
      '<div class="cart__qty" role="cell"><span class="cart__lbl">Количество</span><div class="step"><button type="button" class="step__b" data-d="-1" aria-label="Уменьшить количество: ' + esc(x.name) + '"' + (x.qty <= 1 ? ' disabled' : '') + '>−</button>' +
        '<output class="step__v" aria-live="polite">' + x.qty + '</output><button type="button" class="step__b" data-d="1" aria-label="Увеличить количество: ' + esc(x.name) + '"' + (x.qty >= (x.max || 20) ? ' disabled' : '') + '>+</button></div></div>' +
      '<div class="cart__sum" role="cell"><span class="cart__lbl">Сумма</span>' + (sale ? '<s>' + rub(x.old * x.qty) + '</s>' : '') + '<b>' + rub(x.price * x.qty) + '</b>' +
        (sale ? '<small class="cart__save">Скидка ' + rub((x.old - x.price) * x.qty) + '</small>' : '') + '</div>' +
      '<div class="cart__del" role="cell"><button type="button" class="cart__x" aria-label="Удалить из корзины: ' + esc(x.name) + '"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg><span>Удалить</span></button></div>' +
      '</div>';
  }
  function render() {
    var n = mem.length;
    if (empty) empty.hidden = !!n;
    if (full) full.hidden = !n;
    ($('.cart__count') || {}).textContent = n ? Cart.count() + ' ' + plural(Cart.count(), 'позиция', 'позиции', 'позиций') : '';
    list.innerHTML = mem.map(row).join('');
    var T = totals();
    $$('.js-t-base', root).forEach(function (e) { e.textContent = rub(T.base); });
    $$('.js-t-disc', root).forEach(function (e) { e.textContent = '−' + rub(T.disc); e.closest('.cart__line').hidden = !T.disc; });
    $$('.js-t-promo', root).forEach(function (e) { e.textContent = '−' + rub(T.promo); e.closest('.cart__line').hidden = !T.promo; });
    $$('.js-t-total', root).forEach(function (e) { e.textContent = rub(T.total); });
    var saved = T.disc + T.promo;
    $$('.js-t-saved', root).forEach(function (e) { e.hidden = !saved; e.textContent = 'Ваша выгода: ' + rub(saved) + (T.promo ? ' (в том числе по промокоду ' + promo.code + ' — ' + rub(T.promo) + ')' : ''); });
    // телефон обязателен для тренировок и мероприятий
    var needPhone = mem.some(function (x) { return x.kind === 'training' || x.kind === 'event'; });
    var ph = $('[name="phone"]', root); if (ph) ph.required = needPhone;
    var opt = $('.cart__ph-opt', root); if (opt) opt.hidden = needPhone;
  }
  list.addEventListener('click', function (e) {
    var r = e.target.closest('.cart__row'); if (!r) return; var i = +r.dataset.i;
    var st = e.target.closest('.step__b'); if (st) { Cart.setQty(i, mem[i].qty + +st.dataset.d); return; }
    if (e.target.closest('.cart__x')) Cart.remove(i);
  });
  document.addEventListener('k2cart', render);

  // Промокод
  function promoMsg(t, ok) { if (!pMsg) return; pMsg.textContent = t; pMsg.className = 'cart__promo-msg ' + (ok ? 'is-ok' : 'is-bad'); pMsg.hidden = false; }
  if (pIn) pForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var code = pIn.value.trim().toUpperCase();
    if (!code) { promoMsg('Введите промокод', false); pIn.focus(); return; }
    var P = PROMO[code];
    if (!P) { promoMsg('Промокод не найден. Проверьте, нет ли ошибки', false); return; }
    if (P.expired) { promoMsg('Срок действия промокода истёк', false); return; }
    promo = { code: code }; write(PROMO_KEY, promo);
    promoMsg('Промокод применён: ' + P.t, true); render();
  });
  var pDel = $('.cart__promo-del', root);
  if (pDel && pIn) pDel.addEventListener('click', function () { promo = null; write(PROMO_KEY, null); pIn.value = ''; if (pMsg) pMsg.hidden = true; render(); });
  if (promo && pIn) { pIn.value = promo.code; promoMsg('Промокод применён: ' + (PROMO[promo.code] ? PROMO[promo.code].t : ''), true); }

  // «Добавить комментарий»
  var cBtn = $('.js-cart-comment', root), cBox = $('.cart__comment', root);
  if (cBtn && cBox) cBtn.addEventListener('click', function () { cBox.hidden = false; cBtn.hidden = true; $('textarea', cBox).focus(); });

  // Оформление: проверка полей → (разработчик: создать заказ на сервере и перейти на страницу банка) → spasibo.html
  var form = $('.cart__form', root); if (!form) { render(); return; }
  var F = fieldsOf(form), phone = F.phone;
  phoneMask(phone);
  $$('input', form).forEach(function (inp) { inp.addEventListener('input', function () { inp.closest('.field') && inp.closest('.field').classList.remove('is-bad'); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!mem.length) return;
    var name = F.name, mail = F.mail, first = badField(F, phone.required);
    if (first) { form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake'); first.focus(); return; }
    var T = totals();
    var order = { n: 'K2-' + String(Date.now()).slice(-6), date: new Date().toISOString(), items: mem, promo: promo && promo.code, totals: T,
                  buyer: { name: name.value.trim(), phone: phone.value, email: mail.value.trim(), comment: ($('[name="comment"]', form) || {}).value || '' } };
    var go = part('.cart__pay', form); go.disabled = true;
    // ЗДЕСЬ РАЗРАБОТЧИК: отправить order на сервер (data-action у формы), сервер пересчитывает суммы, создаёт заказ
    // и возвращает ссылку на оплату банка → window.location = paymentUrl. Банк после оплаты возвращает на spasibo.html?order=…
    var action = form.dataset.action;
    var finish = function () { write(ORDER_KEY, order); window.location.href = 'spasibo.html?order=' + encodeURIComponent(order.n); };
    if (!action) { finish(); return; }
    fetch(action, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify(order) })
      .then(function (r) { if (!r.ok) throw r; return r.json(); })
      .then(function (res) { toBank(res, order); })
      .catch(function () { go.disabled = false; var p = $('.cart__fail', form); if (p) p.hidden = false; });
  });
  render();
  });
})();

/* ---------- Страница «Спасибо» (spasibo.html?order=НОМЕР): данные последнего заказа, очистка корзины, покупка в Метрику ---------- */
K2block('Спасибо', function () {
  var box = document.getElementById('thanks'); if (!box) return;
  var q = function (s, r) { return (r || document).querySelector(s); };
  var n = new URLSearchParams(location.search).get('order') || ''; if (!/^[\wА-Яа-я-]{1,40}$/.test(n)) n = '';
  var put = function (s, t) { var e = q(s); if (e) e.textContent = t; };
  if (n) put('.thanks__n', '№ ' + n);
  var o; try { o = JSON.parse(localStorage.getItem('k2order')); } catch (e) { o = null; }
  if (!o || !n || o.n !== n) return; // открыли без оплаты или на другом устройстве — остаётся общий текст
  var rub = function (v) { return Math.round(v).toLocaleString('ru-RU') + ' ₽'; };
  var esc = function (s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; };
  if (o.buyer && o.buyer.email) { put('.thanks__to', o.buyer.email); }
  var call = q('.ty__call'); if (call) call.hidden = !o.items.some(function (x) { return x.kind === 'training' || x.kind === 'event'; });
  var list = q('.thanks__list'), sec = q('#thanks-order');
  if (list && sec) {
    list.innerHTML = o.items.map(function (x) {
      return '<li><span><b>' + esc(x.name) + '</b>' + (x.params && x.params.length ? '<small>' + esc(x.params.join(' · ')) + '</small>' : '') + '</span><span>' + x.qty + ' × ' + rub(x.price) + '</span></li>';
    }).join('');
    put('.thanks__total', rub(o.totals.total)); sec.hidden = false;
  }
  // Дальше — один раз на заказ: при обновлении страницы покупка в Метрике не задвоится, а новая корзина не очистится
  if (o.done) return;
  o.done = true; try { localStorage.setItem('k2order', JSON.stringify(o)); if (!o.quick) localStorage.removeItem('k2promo'); } catch (e) {}
  if (!o.quick && window.K2Cart) window.K2Cart.clear();
  // Яндекс Метрика: электронная коммерция (в счётчике включить ecommerce: "dataLayer") и цель order_paid. Имя, телефон и почту не передаём.
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: { currencyCode: 'RUB', purchase: {
    actionField: { id: o.n, revenue: o.totals.total, coupon: o.promo || undefined },
    products: o.items.map(function (x) { return { id: x.id, name: x.name, category: x.kind, variant: (x.params || []).join(', '), price: x.price, quantity: x.qty }; })
  } } });
  if (window.K2_METRIKA && typeof window.ym === 'function') window.ym(window.K2_METRIKA, 'reachGoal', 'order_paid', { order_price: o.totals.total, currency: 'RUB' });
});
