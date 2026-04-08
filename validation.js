// js/validation.js — утилиты валидации

/**
 * Проверяет, что строка не пустая
 * @param {string} value
 * @returns {boolean}
 */
function isNotEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Проверяет корректность email
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

/**
 * Проверяет корректность телефона (минимум 7 цифр)
 * @param {string} phone
 * @returns {boolean}
 */
function isValidPhone(phone) {
  return /^\+?[\d\s\-()]{7,}$/.test(String(phone).trim());
}

/**
 * Проверяет, что дата не в прошлом
 * @param {string} dateStr — строка вида 'YYYY-MM-DD'
 * @returns {boolean}
 */
function isDateNotPast(dateStr) {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(dateStr);
  return d >= today;
}

/**
 * Проверяет, что dateTo > dateFrom
 * @param {string} dateFrom
 * @param {string} dateTo
 * @returns {boolean}
 */
function isDateRangeValid(dateFrom, dateTo) {
  if (!dateFrom || !dateTo) return false;
  return new Date(dateTo) > new Date(dateFrom);
}

/**
 * Проверяет, что число в диапазоне [min, max]
 * @param {number|string} value
 * @param {number} min
 * @param {number} max
 * @returns {boolean}
 */
function isInRange(value, min, max) {
  const n = Number(value);
  return !isNaN(n) && n >= min && n <= max;
}

/**
 * Рассчитывает стоимость аренды
 * @param {number} pricePerDay
 * @param {string} dateFrom
 * @param {string} dateTo
 * @returns {{ days: number, total: number }}
 */
function calculateCost(pricePerDay, dateFrom, dateTo) {
  if (!pricePerDay || !dateFrom || !dateTo) return { days: 0, total: 0 };
  const from = new Date(dateFrom);
  const to = new Date(dateTo);
  const ms = to - from;
  if (ms <= 0) return { days: 0, total: 0 };
  const days = Math.round(ms / (1000 * 60 * 60 * 24));
  return { days, total: days * pricePerDay };
}

/**
 * Проверяет, занята ли дата
 * @param {string} dateStr
 * @param {string[]} busyDates
 * @returns {boolean}
 */
function isDateBusy(dateStr, busyDates) {
  return Array.isArray(busyDates) && busyDates.includes(dateStr);
}

// Показать ошибку у поля
function showFieldError(inputEl, errorEl, message) {
  if (!inputEl || !errorEl) return;
  inputEl.classList.add('invalid');
  errorEl.textContent = message;
}

// Сбросить ошибку у поля
function clearFieldError(inputEl, errorEl) {
  if (!inputEl || !errorEl) return;
  inputEl.classList.remove('invalid');
  errorEl.textContent = '';
}

// Экспорт для Node.js (Jest)
if (typeof module !== 'undefined') {
  module.exports = {
    isNotEmpty,
    isValidEmail,
    isValidPhone,
    isDateNotPast,
    isDateRangeValid,
    isInRange,
    calculateCost,
    isDateBusy,
  };
}
