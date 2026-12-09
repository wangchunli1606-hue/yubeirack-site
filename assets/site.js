/* YubeiRack — shared JS: mobile nav, product filter, mailto inquiry */
(function () {
  'use strict';

  /* ---------- mobile nav ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') nav.classList.remove('open');
    });
  }

  /* ---------- product filter (products.html only) ---------- */
  var q = document.getElementById('q');
  var grid = document.getElementById('grid');
  if (q && grid) {
    var cards = [].slice.call(grid.querySelectorAll('.card'));
    var chips = [].slice.call(document.querySelectorAll('.chip'));
    var active = 'all';

    function apply() {
      var v = q.value.trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (c) {
        var cat = c.getAttribute('data-cat') || '';
        var keys = (c.getAttribute('data-k') || '').toLowerCase();
        var hay = (keys + ' ' + c.textContent.toLowerCase());
        var okCat = active === 'all' || cat === active;
        var okTxt = !v || hay.indexOf(v) > -1;
        var on = okCat && okTxt;
        c.style.display = on ? 'flex' : 'none';
        if (on) shown++;
      });
      var nr = document.getElementById('noresult');
      if (nr) nr.style.display = shown ? 'none' : 'block';
      var count = document.getElementById('count');
      if (count) count.textContent = shown + (shown === 1 ? ' product' : ' products');
    }

    chips.forEach(function (b) {
      b.addEventListener('click', function () {
        chips.forEach(function (x) { x.classList.remove('on'); });
        active = b.getAttribute('data-filter') || 'all';
        b.classList.add('on');
        apply();
      });
    });

    q.addEventListener('input', apply);
    q.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); apply(); }
    });

    /* deep link: products.html#eps-rack preselects a category */
    var hash = (location.hash || '').replace('#', '');
    if (hash) {
      var hit = chips.filter(function (b) { return b.getAttribute('data-filter') === hash; })[0];
      if (hit) { chips.forEach(function (x) { x.classList.remove('on'); }); active = hash; hit.classList.add('on'); }
    }
    apply();
  }

  /* ---------- inquiry: build a mailto with pre-filled body ---------- */
  var MAIL = 'sales@yubeirack.com';

  window.inquirePart = function (part) {
    var subject = 'Inquiry: ' + part;
    var body = 'Hello,\n\nI would like a quotation for:\n' + part +
      '\n\nVehicle make / model / year:\nOE number (if different):\nPreferred grade (New / Remanufactured / Rebuild):\nQuantity:\nDestination country / port:\n\nPlease confirm fitment, availability, lead time and price.\n\nThank you.\nName:\nCompany:\nEmail:\n';
    location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  };

  var form = document.getElementById('leadForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var g = function (id) {
        var el = document.getElementById(id);
        return el ? el.value.trim() : '';
      };
      var oe = g('f_oe');
      var subject = 'Quote request - ' + (oe || 'steering part');
      var lines = [
        'Hello,',
        '',
        'Please quote the following steering part:',
        '',
        'OE number: ' + (oe || '-'),
        'Vehicle / VIN: ' + (g('f_vehicle') || '-'),
        'Preferred grade: ' + (g('f_grade') || '-'),
        'Quantity: ' + (g('f_qty') || '-'),
        'Destination: ' + (g('f_dest') || '-'),
        'Notes: ' + (g('f_note') || '-'),
        '',
        'Name: ' + (g('f_name') || '-'),
        'Company: ' + (g('f_company') || '-'),
        'Email: ' + (g('f_mail') || '-'),
        ''
      ];
      location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      return false;
    });
  }

  /* ---------- footer year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
