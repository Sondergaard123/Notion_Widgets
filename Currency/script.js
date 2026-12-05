(function () {
  'use strict';

  // Gratis kursdata uden API-nøgle (opdateres dagligt).
  // Hvis den første adresse ikke svarer, prøves den næste.
  var URLS = [
    'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
    'https://latest.currency-api.pages.dev/v1/currencies/usd.json'
  ];

  // ÆNDR HER, hvis du vil starte med andre valutaer
  var DEFAULT_CODES = ['dkk', 'eur', 'usd'];

  // Valutaer, der foreslås først, når man trykker "Tilføj valuta"
  var SUGGESTIONS = ['gbp', 'sek', 'nok', 'jpy', 'chf', 'pln', 'cad', 'aud', 'cny', 'thb'];

  var MIN_ROWS = 2;
  var MAX_ROWS = 6;
  var STORAGE_KEY = 'valutaomregner-v1';

  var rowsEl = document.getElementById('rows');
  var addBtn = document.getElementById('add');
  var statusEl = document.getElementById('status');

  var rates = null;      // { kode: kurs pr. 1 USD }
  var options = [];      // [{ code, name }]
  var selected = DEFAULT_CODES.slice();
  var usdAmount = null;  // det aktuelle beløb regnet om til USD
  var inputs = [];

  // ---------- Hjælpefunktioner ----------

  var displayNames = null;
  try {
    displayNames = new Intl.DisplayNames(['da'], { type: 'currency', fallback: 'none' });
  } catch (e) {}

  function currencyName(code) {
    if (!displayNames) return code.toUpperCase();
    try {
      return displayNames.of(code.toUpperCase());
    } catch (e) {
      return undefined;
    }
  }

  function parse(text) {
    var s = String(text).replace(/\s/g, '');
    if (!s) return NaN;
    if (s.indexOf(',') !== -1) {
      s = s.replace(/\./g, '').replace(',', '.');
    }
    return parseFloat(s);
  }

  function format(value) {
    if (!isFinite(value)) return '';
    var abs = Math.abs(value);
    var digits = abs >= 1 ? 2 : (abs >= 0.01 ? 4 : 6);
    return new Intl.NumberFormat('da-DK', { maximumFractionDigits: digits }).format(value);
  }

  function loadSaved() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(saved) && saved.length >= MIN_ROWS && saved.length <= MAX_ROWS) {
        selected = saved;
      }
    } catch (e) {}
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selected));
    } catch (e) {}
  }

  // ---------- Hent kurser ----------

  function fetchRates(i) {
    i = i || 0;
    if (i >= URLS.length) return Promise.reject(new Error('Ingen kilder svarede'));
    return fetch(URLS[i])
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .catch(function () {
        return fetchRates(i + 1);
      });
  }

  function buildOptions() {
    var list = [];
    Object.keys(rates).forEach(function (code) {
      if (code.length !== 3 || !(rates[code] > 0)) return;
      var name = currencyName(code);
      if (!name) return;   // springer krypto og ukendte koder over
      list.push({ code: code, name: name });
    });
    list.sort(function (a, b) {
      return a.name.localeCompare(b.name, 'da');
    });
    options = list;
  }

  // ---------- Tegn felterne ----------

  function updateValues(skipIndex) {
    for (var j = 0; j < inputs.length; j++) {
      if (j === skipIndex) continue;
      inputs[j].value = usdAmount === null ? '' : format(usdAmount * rates[selected[j]]);
    }
  }

  function render() {
    rowsEl.innerHTML = '';
    inputs = [];

    selected.forEach(function (code, i) {
      var card = document.createElement('div');
      card.className = 'card';

      var top = document.createElement('div');
      top.className = 'top';

      var select = document.createElement('select');
      select.className = 'cur';
      select.setAttribute('aria-label', 'Valuta');
      options.forEach(function (o) {
        var opt = document.createElement('option');
        opt.value = o.code;
        opt.textContent = o.code.toUpperCase() + ' – ' + o.name;
        if (o.code === code) opt.selected = true;
        select.appendChild(opt);
      });
      top.appendChild(select);

      if (selected.length > MIN_ROWS) {
        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'remove';
        remove.setAttribute('aria-label', 'Fjern valuta');
        remove.textContent = '×';
        remove.addEventListener('click', function () {
          selected.splice(i, 1);
          save();
          render();
        });
        top.appendChild(remove);
      }

      var input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'decimal';
      input.autocomplete = 'off';
      input.className = 'amount';
      input.setAttribute('aria-label', 'Beløb');

      input.addEventListener('focus', function () {
        setTimeout(function () { input.select(); }, 0);
      });

      input.addEventListener('input', function () {
        input.value = input.value.replace(/[^0-9.,\s]/g, '');
        var v = parse(input.value);
        usdAmount = isNaN(v) ? null : v / rates[selected[i]];
        updateValues(i);
      });

      select.addEventListener('change', function () {
        selected[i] = select.value;
        save();
        var v = parse(input.value);
        if (!isNaN(v)) usdAmount = v / rates[selected[i]];
        updateValues(i);
      });

      card.appendChild(top);
      card.appendChild(input);
      rowsEl.appendChild(card);
      inputs.push(input);
    });

    addBtn.disabled = selected.length >= MAX_ROWS;
    updateValues(-1);
  }

  // ---------- Tilføj valuta ----------

  addBtn.addEventListener('click', function () {
    if (selected.length >= MAX_ROWS) return;
    var all = SUGGESTIONS.concat(options.map(function (o) { return o.code; }));
    var next = all.filter(function (c) {
      return rates[c] > 0 && selected.indexOf(c) === -1;
    })[0];
    if (!next) return;
    selected.push(next);
    save();
    render();
  });

  // ---------- Start ----------

  loadSaved();

  fetchRates()
    .then(function (data) {
      rates = data.usd;
      rates.usd = 1;
      buildOptions();

      // behold kun valutaer, vi har en kurs for
      selected = selected.filter(function (c) { return rates[c] > 0; });
      if (selected.length < MIN_ROWS) selected = DEFAULT_CODES.slice();

      usdAmount = 100 / rates[selected[0]];
      render();

      var when = '';
      try {
        when = new Date(data.date).toLocaleDateString('da-DK', {
          day: 'numeric', month: 'long', year: 'numeric'
        });
      } catch (e) {
        when = data.date;
      }
      statusEl.textContent = 'Kurser fra ' + when + ' · opdateres dagligt';
    })
    .catch(function () {
      statusEl.textContent = 'Kunne ikke hente kurser. Prøv at genindlæse siden.';
      statusEl.classList.add('error');
    });
})();
