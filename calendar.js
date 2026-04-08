// js/calendar.js — интерактивный календарь доступности

let calendarBusyDates = [];
let selectedCalendarDate = null;

/**
 * Отрисовывает мини-календарь на текущий месяц
 * @param {string[]} busyDates - массив занятых дат 'YYYY-MM-DD'
 */
function renderCalendar(busyDates = []) {
  calendarBusyDates = busyDates;
  const container = document.getElementById('calendar');
  if (!container) return;

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay === 0 ? 6 : firstDay - 1); // Mon-based

  const days = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  let html = days.map(d => `<div class="cal-day cal-day--header" role="columnheader">${d}</div>`).join('');

  // empty cells before 1st
  for (let i = 0; i < startOffset; i++) {
    html += `<div class="cal-day cal-day--empty" aria-hidden="true"></div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const busy = busyDates.includes(dateStr);
    const past = new Date(dateStr) < now;
    const selected = selectedCalendarDate === dateStr;

    let cls = 'cal-day ';
    let ariaLabel = `${day} ${monthName(month)}`;
    if (past)     { cls += 'cal-day--busy'; ariaLabel += ' — прошедшая дата'; }
    else if (busy){ cls += 'cal-day--busy'; ariaLabel += ' — занято'; }
    else if (selected) { cls += 'cal-day--selected'; ariaLabel += ' — выбрано'; }
    else          { cls += 'cal-day--free'; ariaLabel += ' — свободно'; }

    const clickable = !past && !busy ? `data-date="${dateStr}" tabindex="0"` : '';
    html += `<div class="${cls}" ${clickable} role="gridcell" aria-label="${ariaLabel}">${day}</div>`;
  }

  container.innerHTML = html;

  // Click handlers
  container.querySelectorAll('.cal-day--free[data-date]').forEach(el => {
    el.addEventListener('click', () => selectCalendarDate(el.dataset.date));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') selectCalendarDate(el.dataset.date);
    });
  });
}

function selectCalendarDate(dateStr) {
  selectedCalendarDate = dateStr;
  // Sync with booking form dateFrom
  const df = document.getElementById('bDateFrom');
  if (df) {
    df.value = dateStr;
    df.dispatchEvent(new Event('change'));
  }
  renderCalendar(calendarBusyDates);
}

function monthName(m) {
  const names = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  return names[m];
}
