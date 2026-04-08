// js/booking.js — логика страницы бронирования

let currentSpace = null;

// Загрузка помещения по ID из URL
function loadSpaceFromURL() {
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get('id'));
  if (id && typeof SPACES !== 'undefined') {
    currentSpace = SPACES.find(s => s.id === id) || null;
  }
  renderSpaceInfo();
}

function renderSpaceInfo() {
  const img   = document.getElementById('spaceImg');
  const type  = document.getElementById('spaceType');
  const name  = document.getElementById('spaceName');
  const addr  = document.getElementById('spaceAddr');
  const cap   = document.getElementById('spaceCapacity');
  const price = document.getElementById('spacePrice');
  const desc  = document.getElementById('spaceDesc');

  if (!currentSpace) {
    if (name) name.textContent = 'Помещение не выбрано. Вернитесь в каталог.';
    renderCalendar([]);
    return;
  }

  if (img)   img.style.cssText = `height:220px;background-color:${currentSpace.color};background-image:url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><line x1="0" y1="30" x2="60" y2="30" stroke="rgba(255,255,255,0.06)" stroke-width="1"/><line x1="30" y1="0" x2="30" y2="60" stroke="rgba(255,255,255,0.06)" stroke-width="1"/></svg>');`;
  if (type)  type.textContent = typeLabel(currentSpace.type);
  if (name)  name.textContent = currentSpace.name;
  if (addr)  addr.textContent = `📍 ${currentSpace.address}`;
  if (cap)   cap.textContent  = `👥 до ${currentSpace.capacity} чел.`;
  if (price) price.textContent= `💰 ${currentSpace.pricePerDay} BYN/сутки`;
  if (desc)  desc.textContent = currentSpace.description;

  renderCalendar(currentSpace.busyDates || []);
  document.title = `${currentSpace.name} — SpaceShare`;
}

function typeLabel(type) {
  const map = { loft: 'Лофт', conference: 'Конференц-зал', studio: 'Студия', outdoor: 'Открытое' };
  return map[type] || type;
}

// Обновить сводку стоимости
function updatePriceSummary() {
  const df = document.getElementById('bDateFrom');
  const dt = document.getElementById('bDateTo');
  if (!df || !dt || !currentSpace) return;

  const { days, total } = calculateCost(currentSpace.pricePerDay, df.value, dt.value);
  document.getElementById('pricePerDay').textContent = days > 0 ? `${currentSpace.pricePerDay} BYN` : '—';
  document.getElementById('priceDays').textContent   = days > 0 ? `${days}` : '—';
  document.getElementById('priceTotal').textContent  = days > 0 ? `${total} BYN` : '—';
}

// Валидация формы бронирования
function validateBookingForm() {
  let valid = true;

  const fields = [
    { id: 'bName',     errId: 'bNameError',     check: v => isNotEmpty(v),                          msg: 'Введите имя и фамилию' },
    { id: 'bEmail',    errId: 'bEmailError',     check: v => isValidEmail(v),                        msg: 'Введите корректный email' },
    { id: 'bPhone',    errId: 'bPhoneError',     check: v => isValidPhone(v),                        msg: 'Введите корректный телефон' },
    { id: 'bDateFrom', errId: 'bDateFromError',  check: v => isDateNotPast(v),                       msg: 'Выберите дату не ранее сегодня' },
    { id: 'bDateTo',   errId: 'bDateToError',    check: v => isDateRangeValid(document.getElementById('bDateFrom')?.value, v), msg: 'Дата выезда должна быть позже даты заезда' },
    { id: 'bGuests',   errId: 'bGuestsError',    check: v => isInRange(v, 1, currentSpace ? currentSpace.capacity : 500), msg: `Введите число от 1 до ${currentSpace ? currentSpace.capacity : 500}` },
  ];

  fields.forEach(({ id, errId, check, msg }) => {
    const el  = document.getElementById(id);
    const err = document.getElementById(errId);
    clearFieldError(el, err);
    if (el && !check(el.value)) {
      showFieldError(el, err, msg);
      valid = false;
    }
  });

  // Checkbox
  const agree    = document.getElementById('bAgree');
  const agreeErr = document.getElementById('bAgreeError');
  clearFieldError(agree, agreeErr);
  if (agree && !agree.checked) {
    showFieldError(agree, agreeErr, 'Необходимо принять условия аренды');
    valid = false;
  }

  // Check busy dates
  if (valid && currentSpace) {
    const df = document.getElementById('bDateFrom').value;
    const dt = document.getElementById('bDateTo').value;
    const busy = currentSpace.busyDates || [];
    const from = new Date(df);
    const to   = new Date(dt);
    for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
      const ds = d.toISOString().slice(0,10);
      if (isDateBusy(ds, busy)) {
        showFieldError(document.getElementById('bDateFrom'), document.getElementById('bDateFromError'), `Дата ${ds} уже занята. Выберите другой период.`);
        valid = false;
        break;
      }
    }
  }

  return valid;
}

// Сохранить бронирование в localStorage
function saveBooking(data) {
  const bookings = JSON.parse(localStorage.getItem('spaceshare_bookings') || '[]');
  bookings.push({ ...data, id: Date.now() });
  localStorage.setItem('spaceshare_bookings', JSON.stringify(bookings));
}

// Показать успех
function showBookingSuccess() {
  const form    = document.getElementById('bookingForm');
  const success = document.getElementById('bookingSuccess');
  const summary = document.getElementById('bookingSummaryText');

  const name   = document.getElementById('bName')?.value;
  const df     = document.getElementById('bDateFrom')?.value;
  const dt     = document.getElementById('bDateTo')?.value;
  const spaceName = currentSpace ? currentSpace.name : 'выбранного помещения';
  const { days, total } = currentSpace
    ? calculateCost(currentSpace.pricePerDay, df, dt)
    : { days: 0, total: 0 };

  if (summary) {
    summary.textContent = `${name}, ваше бронирование «${spaceName}» с ${df} по ${dt} (${days} дн.) на сумму ${total} BYN принято!`;
  }

  // Hide form fields, show success block
  form.querySelectorAll('fieldset, .price-summary, .field--checkbox, .btn--full').forEach(el => el.style.display = 'none');
  if (success) success.style.display = 'flex';
}

function resetBooking() {
  location.reload();
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  loadSpaceFromURL();

  // Price update on date change
  ['bDateFrom','bDateTo'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', updatePriceSummary);
  });

  // Form submit
  const form = document.getElementById('bookingForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateBookingForm()) return;

      const data = {
        spaceId:   currentSpace?.id,
        spaceName: currentSpace?.name,
        name:      document.getElementById('bName').value,
        email:     document.getElementById('bEmail').value,
        phone:     document.getElementById('bPhone').value,
        dateFrom:  document.getElementById('bDateFrom').value,
        dateTo:    document.getElementById('bDateTo').value,
        guests:    document.getElementById('bGuests').value,
        event:     document.getElementById('bEvent').value,
        comment:   document.getElementById('bComment').value,
        total:     document.getElementById('priceTotal').textContent,
      };

      saveBooking(data);
      showBookingSuccess();
    });
  }
});
