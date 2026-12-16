(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Швидкий вихід ---------- */
  $('#exit').addEventListener('click', function (e) {
    e.preventDefault();
    document.documentElement.style.display = 'none'; // ховаємо вміст, поки вантажиться Google
    try { sessionStorage.clear(); localStorage.clear(); } catch (err) {}
    window.location.replace('https://www.google.com');
  });

  /* ---------- Вкладки ----------
     Адресу й історію навмисно не змінюємо: кнопка «Назад» не покаже переглянуті розділи. */
  function openTab(id) {
    $$('.screen').forEach(function (s) { s.hidden = s.id !== id; });
    $$('.nav button').forEach(function (b) {
      if (b.dataset.tab === id) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
    var h = $('#' + id + ' h1');
    if (h) h.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]');
    if (b) openTab(b.dataset.tab);
  });

  /* ---------- Каталог ---------- */
  var TYPES = { crisis: 'Кризові кімнати', mobile: 'Мобільна бригада', consult: 'Консультування' };
  var district = '', type = '';
  var list = $('#list'), count = $('#count'), select = $('#district');

  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function phone(p) { // +380989001516 → 098 900 15 16
    return p.replace(/^\+38(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4');
  }
  function plural(n) {
    var a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return n + ' служба';
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return n + ' служби';
    return n + ' служб';
  }
  function card(s) {
    var map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.address + ', Вінницька область');
    return '<li class="card">' +
      '<p class="badges"><span class="badge ' + s.type + '">' + TYPES[s.type] + '</span>' +
      '<span class="badge">' + s.district + ' район</span></p>' +
      '<h2>' + esc(s.name) + '</h2>' +
      (s.org ? '<p class="org">' + esc(s.org) + '</p>' : '') +
      '<a class="line" href="' + esc(map) + '" target="_blank" rel="noopener noreferrer"><svg><use href="#i-pin"/></svg><span>' + esc(s.address) + '</span></a>' +
      (s.email ? '<a class="line" href="mailto:' + esc(s.email) + '"><svg><use href="#i-mail"/></svg><span>' + esc(s.email) + '</span></a>' : '') +
      '<div class="phones">' + s.phones.map(function (p) {
        return '<a class="btn dark" href="tel:' + p + '"><svg><use href="#i-phone"/></svg>' + phone(p) + '</a>';
      }).join('') + '</div></li>';
  }
  function render() {
    var found = window.SERVICES.filter(function (s) {
      return (!district || s.district === district) && (!type || s.type === type);
    });
    count.textContent = found.length ? 'Знайдено: ' + plural(found.length) : 'Нічого не знайдено';
    list.innerHTML = found.length ? found.map(card).join('') :
      '<li class="card empty"><h2>У цьому районі такої служби в каталозі немає</h2>' +
      '<p>Зателефонуй на обласну «Лінію довіри» або переглянь служби по всій області.</p>' +
      '<div class="phones"><a class="btn dark" href="tel:0800750475"><svg><use href="#i-phone"/></svg>0 800 75 04 75</a>' +
      '<button class="btn lilac" type="button" id="all">Показати по всій області</button></div></li>';
  }
  select.addEventListener('change', function () { district = select.value; render(); });
  $$('#types button').forEach(function (b) {
    b.addEventListener('click', function () {
      type = b.dataset.type;
      $$('#types button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      render();
    });
  });
  list.addEventListener('click', function (e) {
    if (e.target.id !== 'all') return;
    district = select.value = '';
    render();
    select.focus();
  });
  select.value = ''; // браузер може відновити старий вибір після перезавантаження
  render();
})();
