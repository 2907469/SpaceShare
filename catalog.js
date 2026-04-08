// js/catalog.js — рендер и фильтрация каталога

let currentType = 'all';
let currentSort = 'price-asc';
let searchQuery = {};

function renderCatalog() {
  const grid = document.getElementById('catalogGrid');
  const empty = document.getElementById('catalogEmpty');
  if (!grid) return;

  let items = SPACES.filter(s => {
    if (currentType !== 'all' && s.type !== currentType) return false;
    if (searchQuery.guests && !isInRange(searchQuery.guests, 1, s.capacity)) return false;
    return true;
  });

  // Sort
  items = [...items].sort((a, b) => {
    if (currentSort === 'price-asc')  return a.pricePerDay - b.pricePerDay;
    if (currentSort === 'price-desc') return b.pricePerDay - a.pricePerDay;
    if (currentSort === 'capacity')   return b.capacity - a.capacity;
    return 0;
  });

  if (items.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  grid.innerHTML = items.map((s, i) => `
    <article class="s-card" style="animation-delay:${i * 0.07}s" role="article">
      <div class="s-card__img" style="background-color:${s.color}; background-image: url('data:image/svg+xml,${encodeURIComponent(buildBg(s.type))}')" aria-hidden="true">
        <span class="s-card__tag">${typeLabel(s.type)}</span>
        ${s.badge ? `<span class="s-card__badge">${s.badge}</span>` : ''}
      </div>
      <div class="s-card__body">
        <h2 class="s-card__name">${s.name}</h2>
        <p class="s-card__addr">📍 ${s.address}</p>
        <div class="s-card__meta">
          <span>👥 до ${s.capacity} чел.</span>
          <span>⭐ ${s.rating}</span>
        </div>
        <p class="s-card__price">${s.pricePerDay} BYN <small>/ сутки</small></p>
      </div>
      <div class="s-card__footer">
        <a href="booking.html?id=${s.id}" class="btn btn--primary" aria-label="Забронировать ${s.name}">Забронировать</a>
      </div>
    </article>
  `).join('');
}

function typeLabel(type) {
  const map = { loft: 'Лофт', conference: 'Конференц-зал', studio: 'Студия', outdoor: 'Открытое' };
  return map[type] || type;
}

function buildBg(type) {
  // Simple SVG pattern per type
  const patterns = {
    loft:       `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><rect width='60' height='60' fill='none'/><line x1='0' y1='30' x2='60' y2='30' stroke='rgba(255,255,255,0.05)' stroke-width='1'/><line x1='30' y1='0' x2='30' y2='60' stroke='rgba(255,255,255,0.05)' stroke-width='1'/></svg>`,
    conference: `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><rect width='40' height='40' fill='none'/><rect x='10' y='10' width='20' height='20' fill='none' stroke='rgba(255,255,255,0.06)' stroke-width='1'/></svg>`,
    studio:     `<svg xmlns='http://www.w3.org/2000/svg' width='50' height='50'><circle cx='25' cy='25' r='20' fill='none' stroke='rgba(255,255,255,0.05)' stroke-width='1'/></svg>`,
    outdoor:    `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><polygon points='30,5 55,50 5,50' fill='none' stroke='rgba(255,255,255,0.05)' stroke-width='1'/></svg>`,
  };
  return patterns[type] || patterns.loft;
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentType = btn.dataset.type;
    renderCatalog();
  });
});

// Sort
const sortSelect = document.getElementById('sortSelect');
if (sortSelect) {
  sortSelect.addEventListener('change', () => {
    currentSort = sortSelect.value;
    renderCatalog();
  });
}

// Search form
const searchForm = document.getElementById('searchForm');
if (searchForm) {
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const city   = document.getElementById('city');
    const date   = document.getElementById('date');
    const guests = document.getElementById('guests');

    let valid = true;

    clearFieldError(city, document.getElementById('cityError'));
    clearFieldError(date, document.getElementById('dateError'));
    clearFieldError(guests, document.getElementById('guestsError'));

    if (!isNotEmpty(city.value)) {
      showFieldError(city, document.getElementById('cityError'), 'Укажите город');
      valid = false;
    }
    if (!isDateNotPast(date.value)) {
      showFieldError(date, document.getElementById('dateError'), 'Выберите дату не ранее сегодня');
      valid = false;
    }
    if (guests.value && !isInRange(guests.value, 1, 500)) {
      showFieldError(guests, document.getElementById('guestsError'), 'Введите число от 1 до 500');
      valid = false;
    }

    if (valid) {
      searchQuery = { guests: guests.value ? Number(guests.value) : null };
      renderCatalog();
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    }
  });
}

// Initial render
renderCatalog();
