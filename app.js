/* Biblioteca Digital — app estático, sem build tools.
   Dados: metadados em localStorage, arquivos (PDF/EPUB) em IndexedDB. */

'use strict';

var STORAGE_KEY = 'biblioteca-digital-books-v1';
var DB_NAME = 'biblioteca-digital-files';
var DB_STORE = 'files';

var STATUS_LABELS = { want: 'Quero ler', reading: 'Lendo', finished: 'Lido' };
var COVER_COLORS = ['#8b5e3c', '#5b7a5a', '#7a5a8b', '#a34a3a', '#3a6b7a', '#96690f', '#4a5a8b', '#6b4a5a'];

/* ---------- Dados iniciais ---------- */

var SEED_BOOKS = [
  // Clarice Lispector
  { title: 'A Hora da Estrela', author: 'Clarice Lispector', year: 1977, totalPages: 96, coverId: 650866 },
  { title: 'A paixão segundo G.H.', author: 'Clarice Lispector', year: 1964, totalPages: 213, coverId: 4141933 },
  { title: 'Água viva', author: 'Clarice Lispector', year: 1973, totalPages: 101, coverId: 7433819 },
  { title: 'Laços de família', author: 'Clarice Lispector', year: 1960, totalPages: 156, coverId: 4493253 },
  { title: 'Um sopro de vida', author: 'Clarice Lispector', year: 1974, totalPages: 180, coverId: 12680231 },
  { title: 'Legião Estrangeira', author: 'Clarice Lispector', year: 1964, totalPages: 208, coverId: 598136 },
  { title: 'Felicidade clandestina', author: 'Clarice Lispector', year: 1971, totalPages: 164, coverId: 8604579 },
  { title: 'Uma Aprendizagem ou O Livro dos Prazeres', author: 'Clarice Lispector', year: 1969, totalPages: 91, coverId: 8005536 },
  { title: 'A Descoberta do Mundo', author: 'Clarice Lispector', year: 1984, totalPages: 781, coverId: 12369501 },
  { title: 'Perto do Coração Selvagem', author: 'Clarice Lispector', year: 1944, totalPages: 198, coverId: 13786858 },
  { title: 'An apprenticeship, or, The book of delights', author: 'Clarice Lispector', year: 1973, totalPages: 151, coverId: 7958146 },
  { title: 'Laços de família', author: 'Clarice Lispector', year: 1960, totalPages: 156, coverId: 4493253 },
  // Assis Brasil
  { title: 'Clarice Lispector', author: 'Assis Brasil', year: 1969, totalPages: 148, coverId: null },
  // C. S. Lewis
  { title: 'As Crônicas de Nárnia - Volume Único', author: 'C. S. Lewis', year: 2005, totalPages: null, coverId: 12749826 },
  { title: 'Cristianismo Puro e Simples', author: 'C. S. Lewis', year: 1952, totalPages: 191, coverId: 6538891 },
  { title: 'O Problema do Sofrimento', author: 'C. S. Lewis', year: 1940, totalPages: 148, coverId: 6554012 },
  { title: 'Os Quatro Amores', author: 'C. S. Lewis', year: 1960, totalPages: 160, coverId: 9321672 },
  { title: 'O Grande Abismo', author: 'C. S. Lewis', year: 1945, totalPages: 128, coverId: 6984074 },
  { title: 'Surpreendido pela Alegria', author: 'C. S. Lewis', year: 1955, totalPages: 238, coverId: 9184545 },
  { title: 'A Abolição do Homem', author: 'C. S. Lewis', year: 1943, totalPages: 121, coverId: 6379595 },
  { title: 'Cartas de um Diabo a seu Aprendiz', author: 'C. S. Lewis', year: 1942, totalPages: 160, coverId: 9779 },
  // Franz Kafka
  { title: 'A Metamorfose', author: 'Franz Kafka', year: 2017, totalPages: 104, coverId: 13219431 },
  { title: 'Um Artista da Fome', author: 'Franz Kafka', year: 1998, totalPages: 121, coverId: 15249984 },
  { title: 'O Processo', author: 'Franz Kafka', year: 2000, totalPages: 253, coverId: 15111337 },
  { title: 'Carta ao Pai', author: 'Franz Kafka', year: 2024, totalPages: 152, coverId: 15183085 },
  { title: 'O Castelo', author: 'Franz Kafka', year: 1926, totalPages: 384, coverId: 12605605 },
  { title: 'Na Colônia Penal', author: 'Franz Kafka', year: 1998, totalPages: 88, coverId: 15249974 },
  { title: 'Os Melhores Contos', author: 'Franz Kafka', year: 1961, totalPages: 201, coverId: null },
  // Hermann Hesse
  { title: 'Sidarta', author: 'Hermann Hesse', year: 1922, totalPages: null, coverId: 14517651 },
  // Sun Tzu
  { title: 'A Arte da Guerra', author: 'Sun Tzu', year: 2022, totalPages: 102, coverId: 15111161 },
  // Mario Sergio Cortella
  { title: 'Ética e Vergonha na Cara', author: 'Mario Sergio Cortella', year: 2014, totalPages: 112, coverId: 10315768 },
  // Clóvis de Barros Filho
  { title: 'A Vida que Vale a Pena Ser Vivida', author: 'Clóvis de Barros Filho e Arthur Meucci', year: 2010, totalPages: 208, coverId: null },
  { title: 'Somos Todos Canalhas', author: 'Clóvis de Barros Filho', year: null, totalPages: null, coverId: null },
  // Antoine de Saint-Exupéry
  { title: 'O Pequeno Príncipe', author: 'Antoine de Saint-Exupéry', year: 1943, totalPages: 96, coverId: 15231561 }
];

var books = [];
var currentDetailId = null;
var detailDraft = null; // edição em andamento no modal de detalhes
var favOnly = false;

/* ---------- Utilidades ---------- */

function uid() {
  return 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function coverUrl(coverId) {
  return coverId ? 'https://covers.openlibrary.org/b/id/' + coverId + '-M.jpg' : null;
}

function initials(name) {
  var parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
  var first = parts[0] ? parts[0][0] : '?';
  var last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

function coverColor(str) {
  var h = 0;
  for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return COVER_COLORS[h % COVER_COLORS.length];
}

function progressPct(book) {
  if (!book.totalPages || book.totalPages <= 0) return 0;
  return Math.min(100, Math.round((book.currentPage / book.totalPages) * 100));
}

function starsText(rating) {
  if (rating == null) return '';
  var out = '';
  for (var i = 1; i <= 5; i++) {
    if (rating >= i) out += '★';
    else if (rating >= i - 0.5) out += '⯨';
    else out += '☆';
  }
  return out;
}

/* ---------- Persistência: localStorage ---------- */

function loadBooks() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) { /* dados corrompidos: recria a partir da semente */ }
  var seeded = SEED_BOOKS.map(function (b, i) {
    return {
      id: 'seed-' + (i + 1),
      title: b.title,
      author: b.author,
      year: b.year,
      totalPages: b.totalPages,
      coverId: b.coverId,
      status: 'want',
      currentPage: 0,
      rating: null,
      favorite: false,
      notes: '',
      hasFile: false,
      fileName: null,
      fileMime: null,
      updatedAt: Date.now()
    };
  });
  saveBooks(seeded);
  return seeded;
}

function saveBooks(list) {
  books = list;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(books)); } catch (e) {}
}

function updateBook(id, patch) {
  books = books.map(function (b) {
    if (b.id !== id) return b;
    var next = Object.assign({}, b, patch, { updatedAt: Date.now() });
    return next;
  });
  saveBooks(books);
}

function findBook(id) {
  for (var i = 0; i < books.length; i++) if (books[i].id === id) return books[i];
  return null;
}

/* ---------- Persistência: IndexedDB (arquivos) ---------- */

function openDb() {
  return new Promise(function (resolve, reject) {
    var req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = function () {
      if (!req.result.objectStoreNames.contains(DB_STORE)) {
        req.result.createObjectStore(DB_STORE, { keyPath: 'bookId' });
      }
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error); };
  });
}

function idbTx(mode, fn) {
  return openDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(DB_STORE, mode);
      var store = tx.objectStore(DB_STORE);
      var result = fn(store);
      tx.oncomplete = function () { resolve(result); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}

function saveFile(bookId, file) {
  return idbTx('readwrite', function (store) {
    store.put({ bookId: bookId, blob: file, name: file.name, mime: file.type || 'application/octet-stream' });
  });
}

function getFile(bookId) {
  return idbTx('readonly', function (store) {
    return new Promise(function (resolve, reject) {
      var req = store.get(bookId);
      req.onsuccess = function () { resolve(req.result || null); };
      req.onerror = function () { reject(req.error); };
    });
  });
}

function deleteFile(bookId) {
  return idbTx('readwrite', function (store) { store.delete(bookId); });
}

/* ---------- Capa ---------- */

function coverHtml(book, withImg) {
  var url = coverUrl(book.coverId);
  if (url && withImg !== false) {
    return '<div class="cover"><img src="' + escapeHtml(url) + '" alt="Capa de ' +
      escapeHtml(book.title) + '" loading="lazy" onerror="this.style.display=\'none\';' +
      'var t=this.parentNode.querySelector(\'.typo-cover\');if(t)t.style.display=\'flex\'">' +
      typoCoverHtml(book.title, book.author, true) + '</div>';
  }
  return typoCoverHtml(book.title, book.author, false);
}

function typoCoverHtml(title, author, hidden) {
  return '<div class="typo-cover" style="background:' + coverColor(title) +
    (hidden ? ';display:none' : '') + '">' +
    '<span class="typo-initials">' + escapeHtml(initials(author)) + '</span>' +
    '<span class="typo-title">' + escapeHtml(title) + '</span>' +
    '<span class="typo-author">' + escapeHtml(author || '') + '</span>' +
    '</div>';
}

/* ---------- Renderização ---------- */

function filteredBooks() {
  var q = (document.getElementById('search-input').value || '').trim().toLowerCase();
  var status = document.getElementById('filter-status').value;
  var sort = document.getElementById('sort-select').value;

  var list = books.filter(function (b) {
    if (status !== 'all' && b.status !== status) return false;
    if (favOnly && !b.favorite) return false;
    if (q) {
      var hay = (b.title + ' ' + (b.author || '')).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });

  list.sort(function (a, b) {
    if (sort === 'title') return a.title.localeCompare(b.title, 'pt-BR');
    if (sort === 'author') return (a.author || '').localeCompare(b.author || '', 'pt-BR');
    if (sort === 'progress') return progressPct(b) - progressPct(a);
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  });
  return list;
}

function bookCardHtml(book) {
  var pct = progressPct(book);
  var rating = book.rating != null
    ? '<span class="stars" title="Nota ' + book.rating + ' de 5">' + starsText(book.rating) + '</span>'
    : '';
  var fav = book.favorite ? '<span class="fav" title="Favorito">♥ Favorito</span>' : '';
  var progress = (book.status === 'reading' && book.totalPages)
    ? '<div class="progress"><div style="width:' + pct + '%"></div></div>' +
      '<span class="progress-label">' + pct + '% · pág. ' + book.currentPage + ' de ' + book.totalPages + '</span>'
    : '';
  return '<article class="book-card" data-id="' + escapeHtml(book.id) + '" tabindex="0">' +
    coverHtml(book) +
    '<div class="book-info">' +
      '<span class="badge ' + book.status + '">' + STATUS_LABELS[book.status] + '</span>' +
      '<span class="book-title">' + escapeHtml(book.title) + '</span>' +
      '<span class="book-author">' + escapeHtml(book.author || 'Autor desconhecido') + '</span>' +
      (book.year ? '<span class="book-year">' + book.year + '</span>' : '') +
      rating + fav + progress +
    '</div></article>';
}

function render() {
  // Lendo agora
  var reading = books.filter(function (b) { return b.status === 'reading'; });
  var rnSection = document.getElementById('reading-now');
  var rnList = document.getElementById('reading-now-list');
  if (reading.length) {
    rnSection.hidden = false;
    rnList.innerHTML = reading.map(function (b) {
      var pct = progressPct(b);
      return '<div class="reading-item" data-id="' + escapeHtml(b.id) + '">' +
        coverHtml(b) +
        '<div class="reading-info">' +
          '<div class="reading-title">' + escapeHtml(b.title) + '</div>' +
          '<div class="reading-meta">' + escapeHtml(b.author || '') + (b.year ? ' · ' + b.year : '') + '</div>' +
          '<div class="progress"><div style="width:' + pct + '%"></div></div>' +
          '<div class="page-edit"><label>Parei na página ' +
            '<input type="number" min="0" max="' + (b.totalPages || 99999) + '" value="' + b.currentPage + '" data-page-input="' + escapeHtml(b.id) + '">' +
            (b.totalPages ? ' de ' + b.totalPages : '') + '</label>' +
            '<span>(' + pct + '%)</span></div>' +
        '</div></div>';
    }).join('');
  } else {
    rnSection.hidden = true;
    rnList.innerHTML = '';
  }

  // Estante
  var list = filteredBooks();
  var shelf = document.getElementById('shelf');
  shelf.innerHTML = list.map(bookCardHtml).join('');
  document.getElementById('empty-state').hidden = list.length > 0;

  // Estatísticas
  var total = books.length;
  var finished = books.filter(function (b) { return b.status === 'finished'; }).length;
  var readingCount = reading.length;
  document.getElementById('stats').textContent =
    total + (total === 1 ? ' livro' : ' livros') + ' na estante · ' +
    readingCount + ' lendo · ' + finished + ' ' + (finished === 1 ? 'lido' : 'lidos');
}

/* ---------- Modal genérico ---------- */

function openModal(id) { document.getElementById(id).hidden = false; }
function closeModal(id) { document.getElementById(id).hidden = true; }

document.addEventListener('click', function (e) {
  var closer = e.target.closest('[data-close]');
  if (closer) closeModal(closer.getAttribute('data-close'));
  if (e.target.classList && e.target.classList.contains('modal')) e.target.hidden = true;
});

/* ---------- Adicionar livro ---------- */

function switchTab(tabId) {
  document.querySelectorAll('.tab').forEach(function (t) {
    t.classList.toggle('active', t.getAttribute('data-tab') === tabId);
  });
  document.querySelectorAll('.tab-panel').forEach(function (p) {
    p.hidden = p.id !== tabId;
  });
}

document.querySelectorAll('.tab').forEach(function (t) {
  t.addEventListener('click', function () { switchTab(t.getAttribute('data-tab')); });
});

function addBook(data) {
  var book = Object.assign({
    id: uid(),
    status: 'want',
    currentPage: 0,
    rating: null,
    favorite: false,
    notes: '',
    hasFile: false,
    fileName: null,
    fileMime: null,
    updatedAt: Date.now()
  }, data);
  books = [book].concat(books);
  saveBooks(books);
  render();
  return book;
}

function searchCatalog(query) {
  var statusEl = document.getElementById('catalog-status');
  var resultsEl = document.getElementById('catalog-results');
  if (!query) { statusEl.textContent = 'Digite um título ou autor para buscar.'; return; }
  statusEl.textContent = 'Buscando no catálogo...';
  resultsEl.innerHTML = '';
  fetch('https://openlibrary.org/search.json?q=' + encodeURIComponent(query) + '&limit=12')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var docs = (data.docs || []).filter(function (d) { return d.title; });
      if (!docs.length) { statusEl.textContent = 'Nenhum resultado encontrado.'; return; }
      statusEl.textContent = docs.length + ' resultado(s). Toque em "Adicionar" para incluir na estante.';
      resultsEl.innerHTML = docs.map(function (d, i) {
        var cover = d.cover_i ? coverUrl(d.cover_i) : null;
        var meta = [d.author_name ? d.author_name.join(', ') : null, d.first_publish_year || null,
          d.number_of_pages_median ? d.number_of_pages_median + ' pág.' : null].filter(Boolean).join(' · ');
        return '<li class="catalog-item" data-idx="' + i + '">' +
          (cover
            ? '<div class="cover"><img src="' + escapeHtml(cover) + '" alt="" loading="lazy" onerror="this.remove()"></div>'
            : '<div class="cover">' + typoCoverHtml(d.title, (d.author_name || [''])[0], false) + '</div>') +
          '<div class="catalog-info"><div class="catalog-title">' + escapeHtml(d.title) + '</div>' +
          '<div class="catalog-meta">' + escapeHtml(meta) + '</div></div>' +
          '<button class="btn btn-primary" data-add-catalog="' + i + '">Adicionar</button></li>';
      }).join('');
      resultsEl.querySelectorAll('[data-add-catalog]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var d = docs[Number(btn.getAttribute('data-add-catalog'))];
          addBook({
            title: d.title,
            author: d.author_name ? d.author_name.join(', ') : '',
            year: d.first_publish_year || null,
            totalPages: d.number_of_pages_median || null,
            coverId: d.cover_i || null
          });
          statusEl.textContent = '“' + d.title + '” foi adicionado à estante.';
        });
      });
    })
    .catch(function () { statusEl.textContent = 'Não foi possível buscar. Verifique sua conexão e tente de novo.'; });
}

document.getElementById('catalog-search-btn').addEventListener('click', function () {
  searchCatalog(document.getElementById('catalog-query').value.trim());
});
document.getElementById('catalog-query').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') { e.preventDefault(); searchCatalog(e.target.value.trim()); }
});

document.getElementById('manual-form').addEventListener('submit', function (e) {
  e.preventDefault();
  var title = document.getElementById('manual-title').value.trim();
  if (!title) return;
  addBook({
    title: title,
    author: document.getElementById('manual-author').value.trim(),
    year: Number(document.getElementById('manual-year').value) || null,
    totalPages: Number(document.getElementById('manual-pages').value) || null,
    coverId: null
  });
  e.target.reset();
  closeModal('add-modal');
});

document.getElementById('upload-file').addEventListener('change', function (e) {
  var file = e.target.files[0];
  if (!file) return;
  var titleInput = document.getElementById('upload-title');
  if (!titleInput.value) {
    titleInput.value = file.name.replace(/\.(pdf|epub)$/i, '').replace(/[_-]+/g, ' ').trim();
  }
});

document.getElementById('upload-form').addEventListener('submit', function (e) {
  e.preventDefault();
  var file = document.getElementById('upload-file').files[0];
  var title = document.getElementById('upload-title').value.trim();
  if (!file || !title) return;
  var book = addBook({
    title: title,
    author: document.getElementById('upload-author').value.trim(),
    year: Number(document.getElementById('upload-year').value) || null,
    totalPages: Number(document.getElementById('upload-pages').value) || null,
    coverId: null,
    hasFile: true,
    fileName: file.name,
    fileMime: file.type || (file.name.toLowerCase().endsWith('.epub') ? 'application/epub+zip' : 'application/pdf')
  });
  saveFile(book.id, file).catch(function () {
    alert('O livro foi adicionado, mas o arquivo não pôde ser guardado neste navegador.');
  });
  e.target.reset();
  closeModal('add-modal');
});

/* ---------- Detalhes do livro ---------- */

function openDetail(id) {
  var book = findBook(id);
  if (!book) return;
  currentDetailId = id;
  detailDraft = Object.assign({}, book);
  renderDetail();
  document.getElementById('detail-heading').textContent = book.title;
  openModal('detail-modal');
}

function starPickerHtml(rating) {
  var out = '<div class="star-picker" role="group" aria-label="Nota">';
  for (var i = 1; i <= 10; i++) {
    var v = i * 0.5;
    var on = rating != null && rating >= v;
    var symbol = (i % 2 === 1) ? '⯨' : '★';
    out += '<button type="button" data-star="' + v + '" class="' + (on ? 'on' : '') + '" title="' + v + ' estrelas">' + symbol + '</button>';
  }
  out += '</div>';
  return out;
}

function renderDetail() {
  var b = detailDraft;
  var body = document.getElementById('detail-body');
  body.innerHTML =
    '<div class="detail-cover">' + coverHtml(b) + '</div>' +
    '<div class="detail-meta">' +
      '<div class="book-author">' + escapeHtml(b.author || 'Autor desconhecido') + '</div>' +
      '<div class="book-year">' + [b.year || null, b.totalPages ? b.totalPages + ' páginas' : null].filter(Boolean).join(' · ') + '</div>' +
    '</div>' +
    '<div class="status-row">' +
      ['want', 'reading', 'finished'].map(function (s) {
        return '<button class="status-btn' + (b.status === s ? ' active' : '') + '" data-status="' + s + '">' + STATUS_LABELS[s] + '</button>';
      }).join('') +
    '</div>' +
    '<div class="form">' +
      '<label>Nota' + starPickerHtml(b.rating) + '</label>' +
      (b.totalPages
        ? '<label>Página atual <input type="number" id="detail-page" min="0" max="' + b.totalPages + '" value="' + b.currentPage + '"></label>' +
          '<div class="progress"><div style="width:' + progressPct(b) + '%"></div></div>' +
          '<span class="progress-label">Página ' + b.currentPage + ' de ' + b.totalPages + ' · ' + progressPct(b) + '%</span>'
        : '') +
      '<label>Anotações <textarea id="detail-notes" rows="3" placeholder="O que você achou do livro?">' + escapeHtml(b.notes || '') + '</textarea></label>' +
      '<label>Título <input type="text" id="detail-title" value="' + escapeHtml(b.title) + '"></label>' +
      '<label>Autor <input type="text" id="detail-author" value="' + escapeHtml(b.author || '') + '"></label>' +
      '<div class="form-row">' +
        '<label>Ano <input type="number" id="detail-year" min="0" max="2100" value="' + (b.year || '') + '"></label>' +
        '<label>Total de páginas <input type="number" id="detail-pages" min="1" max="100000" value="' + (b.totalPages || '') + '"></label>' +
      '</div>' +
    '</div>' +
    '<div class="file-box" id="detail-file-box"></div>' +
    '<div class="detail-actions">' +
      '<button class="btn" id="detail-fav">' + (b.favorite ? '♥ Remover dos favoritos' : '♡ Favoritar') + '</button>' +
      '<button class="btn btn-primary" id="detail-save">Salvar</button>' +
      '<button class="btn btn-danger" id="detail-delete">Excluir livro</button>' +
    '</div>';

  body.querySelectorAll('[data-status]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      detailDraft.status = btn.getAttribute('data-status');
      if (detailDraft.status === 'finished' && detailDraft.totalPages) detailDraft.currentPage = detailDraft.totalPages;
      renderDetail();
    });
  });
  body.querySelectorAll('[data-star]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = Number(btn.getAttribute('data-star'));
      detailDraft.rating = (detailDraft.rating === v) ? null : v;
      renderDetail();
    });
  });
  document.getElementById('detail-fav').addEventListener('click', function () {
    detailDraft.favorite = !detailDraft.favorite;
    renderDetail();
  });
  document.getElementById('detail-save').addEventListener('click', function () {
    var pageInput = document.getElementById('detail-page');
    var patch = {
      title: document.getElementById('detail-title').value.trim() || detailDraft.title,
      author: document.getElementById('detail-author').value.trim(),
      year: Number(document.getElementById('detail-year').value) || null,
      totalPages: Number(document.getElementById('detail-pages').value) || null,
      notes: document.getElementById('detail-notes').value,
      status: detailDraft.status,
      rating: detailDraft.rating,
      favorite: detailDraft.favorite
    };
    if (pageInput) patch.currentPage = Math.max(0, Math.min(Number(pageInput.value) || 0, patch.totalPages || 999999));
    updateBook(currentDetailId, patch);
    closeModal('detail-modal');
    render();
  });
  document.getElementById('detail-delete').addEventListener('click', function () {
    if (!confirm('Excluir "' + detailDraft.title + '" da estante?')) return;
    deleteFile(currentDetailId).catch(function () {});
    books = books.filter(function (x) { return x.id !== currentDetailId; });
    saveBooks(books);
    closeModal('detail-modal');
    render();
  });
  renderDetailFileBox();
}

function renderDetailFileBox() {
  var box = document.getElementById('detail-file-box');
  if (!box) return;
  var b = detailDraft;
  var html = '<strong>Arquivo</strong>';
  if (b.hasFile && b.fileName) {
    html += '<span>' + escapeHtml(b.fileName) + '</span>' +
      '<div class="detail-actions">' +
      '<button class="btn btn-primary" id="file-open">Abrir no leitor</button>' +
      '<button class="btn" id="file-download">Baixar</button>' +
      '<button class="btn btn-danger" id="file-remove">Remover arquivo</button>' +
      '</div>';
  } else {
    html += '<span>Nenhum arquivo anexado.</span>' +
      '<label>Anexar PDF ou EPUB <input type="file" id="detail-file-input" accept=".pdf,.epub,application/pdf,application/epub+zip"></label>';
  }
  box.innerHTML = html;

  var openBtn = document.getElementById('file-open');
  if (openBtn) openBtn.addEventListener('click', function () { openViewer(currentDetailId); });
  var dlBtn = document.getElementById('file-download');
  if (dlBtn) dlBtn.addEventListener('click', function () { downloadFile(currentDetailId); });
  var rmBtn = document.getElementById('file-remove');
  if (rmBtn) rmBtn.addEventListener('click', function () {
    if (!confirm('Remover o arquivo deste livro?')) return;
    deleteFile(currentDetailId).then(function () {
      updateBook(currentDetailId, { hasFile: false, fileName: null, fileMime: null });
      detailDraft.hasFile = false; detailDraft.fileName = null; detailDraft.fileMime = null;
      renderDetailFileBox();
      render();
    });
  });
  var input = document.getElementById('detail-file-input');
  if (input) input.addEventListener('change', function () {
    var file = input.files[0];
    if (!file) return;
    saveFile(currentDetailId, file).then(function () {
      var mime = file.type || (file.name.toLowerCase().endsWith('.epub') ? 'application/epub+zip' : 'application/pdf');
      updateBook(currentDetailId, { hasFile: true, fileName: file.name, fileMime: mime });
      detailDraft.hasFile = true; detailDraft.fileName = file.name; detailDraft.fileMime = mime;
      renderDetailFileBox();
      render();
    }).catch(function () { alert('Não foi possível guardar o arquivo neste navegador.'); });
  });
}

function downloadFile(bookId) {
  getFile(bookId).then(function (rec) {
    if (!rec) { alert('Arquivo não encontrado.'); return; }
    var url = URL.createObjectURL(rec.blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = rec.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  });
}

/* ---------- Leitor de arquivo ---------- */

function openViewer(bookId) {
  var book = findBook(bookId);
  if (!book) return;
  document.getElementById('viewer-title').textContent = book.title;
  var body = document.getElementById('viewer-body');
  getFile(bookId).then(function (rec) {
    if (!rec) { body.innerHTML = '<p class="hint">Arquivo não encontrado neste navegador.</p>'; return; }
    var url = URL.createObjectURL(rec.blob);
    var isPdf = (rec.mime && rec.mime.indexOf('pdf') !== -1) || /\.pdf$/i.test(rec.name);
    if (isPdf) {
      body.innerHTML = '<iframe class="viewer-frame" src="' + url + '" title="Leitor de PDF"></iframe>' +
        '<p class="hint">Dica: ao fechar, atualize a página atual no detalhe do livro para continuar de onde parou.</p>';
    } else {
      body.innerHTML = '<p>Este formato (EPUB) não abre dentro do app. Baixe o arquivo para ler no seu leitor favorito.</p>' +
        '<button class="btn btn-primary" id="viewer-download">Baixar ' + escapeHtml(rec.name) + '</button>';
      document.getElementById('viewer-download').addEventListener('click', function () { downloadFile(bookId); });
    }
  }).catch(function () {
    body.innerHTML = '<p class="hint">Não foi possível abrir o arquivo.</p>';
  });
  openModal('viewer-modal');
}

/* ---------- Eventos da estante ---------- */

document.getElementById('shelf').addEventListener('click', function (e) {
  var card = e.target.closest('.book-card');
  if (card) openDetail(card.getAttribute('data-id'));
});
document.getElementById('shelf').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') {
    var card = e.target.closest('.book-card');
    if (card) openDetail(card.getAttribute('data-id'));
  }
});
document.getElementById('reading-now-list').addEventListener('click', function (e) {
  var item = e.target.closest('.reading-item');
  if (!item || e.target.matches('input')) return;
  openDetail(item.getAttribute('data-id'));
});
document.getElementById('reading-now-list').addEventListener('change', function (e) {
  var input = e.target.closest('[data-page-input]');
  if (!input) return;
  var book = findBook(input.getAttribute('data-page-input'));
  if (!book) return;
  var v = Math.max(0, Number(input.value) || 0);
  if (book.totalPages) v = Math.min(v, book.totalPages);
  updateBook(book.id, { currentPage: v });
  render();
});

document.getElementById('search-input').addEventListener('input', render);
document.getElementById('filter-status').addEventListener('change', render);
document.getElementById('sort-select').addEventListener('change', render);
document.getElementById('filter-fav').addEventListener('click', function (e) {
  favOnly = !favOnly;
  e.currentTarget.setAttribute('aria-pressed', String(favOnly));
  render();
});
document.getElementById('add-book-btn').addEventListener('click', function () {
  switchTab('tab-search');
  openModal('add-modal');
});

/* ---------- Inicialização ---------- */

books = loadBooks();
render();
