// tests/validation.test.js — Unit-тесты для SpaceShare

const {
  isNotEmpty,
  isValidEmail,
  isValidPhone,
  isDateNotPast,
  isDateRangeValid,
  isInRange,
  calculateCost,
  isDateBusy,
} = require('../js/validation');

// ─── isNotEmpty ───────────────────────────────────────────────────────────────
describe('isNotEmpty', () => {
  test('возвращает true для непустой строки', () => {
    expect(isNotEmpty('Иван')).toBe(true);
  });
  test('возвращает false для пустой строки', () => {
    expect(isNotEmpty('')).toBe(false);
  });
  test('возвращает false для строки из пробелов', () => {
    expect(isNotEmpty('   ')).toBe(false);
  });
  test('возвращает false для не-строки', () => {
    expect(isNotEmpty(null)).toBe(false);
    expect(isNotEmpty(undefined)).toBe(false);
  });
});

// ─── isValidEmail ─────────────────────────────────────────────────────────────
describe('isValidEmail', () => {
  test('корректный email возвращает true', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
    expect(isValidEmail('ivan.ivanov@mail.ru')).toBe(true);
  });
  test('email без @ возвращает false', () => {
    expect(isValidEmail('userexample.com')).toBe(false);
  });
  test('email без домена возвращает false', () => {
    expect(isValidEmail('user@')).toBe(false);
  });
  test('пустая строка возвращает false', () => {
    expect(isValidEmail('')).toBe(false);
  });
});

// ─── isValidPhone ─────────────────────────────────────────────────────────────
describe('isValidPhone', () => {
  test('корректный телефон возвращает true', () => {
    expect(isValidPhone('+375 29 000-00-00')).toBe(true);
    expect(isValidPhone('+7 (999) 123-45-67')).toBe(true);
    expect(isValidPhone('1234567')).toBe(true);
  });
  test('слишком короткий телефон возвращает false', () => {
    expect(isValidPhone('123')).toBe(false);
  });
  test('буквы в номере возвращают false', () => {
    expect(isValidPhone('abc-def')).toBe(false);
  });
});

// ─── isDateNotPast ────────────────────────────────────────────────────────────
describe('isDateNotPast', () => {
  test('сегодняшняя дата не является прошлой', () => {
    const today = new Date().toISOString().slice(0, 10);
    expect(isDateNotPast(today)).toBe(true);
  });
  test('вчерашняя дата является прошлой', () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    expect(isDateNotPast(yesterday)).toBe(false);
  });
  test('будущая дата не является прошлой', () => {
    expect(isDateNotPast('2030-01-01')).toBe(true);
  });
  test('пустая строка возвращает false', () => {
    expect(isDateNotPast('')).toBe(false);
  });
});

// ─── isDateRangeValid ─────────────────────────────────────────────────────────
describe('isDateRangeValid', () => {
  test('dateTo позже dateFrom — валидно', () => {
    expect(isDateRangeValid('2026-05-01', '2026-05-05')).toBe(true);
  });
  test('dateTo равен dateFrom — невалидно', () => {
    expect(isDateRangeValid('2026-05-01', '2026-05-01')).toBe(false);
  });
  test('dateTo раньше dateFrom — невалидно', () => {
    expect(isDateRangeValid('2026-05-10', '2026-05-01')).toBe(false);
  });
  test('пустые значения — невалидно', () => {
    expect(isDateRangeValid('', '2026-05-01')).toBe(false);
    expect(isDateRangeValid('2026-05-01', '')).toBe(false);
  });
});

// ─── isInRange ────────────────────────────────────────────────────────────────
describe('isInRange', () => {
  test('значение в диапазоне возвращает true', () => {
    expect(isInRange(5, 1, 10)).toBe(true);
    expect(isInRange(1, 1, 10)).toBe(true);
    expect(isInRange(10, 1, 10)).toBe(true);
  });
  test('значение вне диапазона возвращает false', () => {
    expect(isInRange(0, 1, 10)).toBe(false);
    expect(isInRange(11, 1, 10)).toBe(false);
  });
  test('строка-число обрабатывается корректно', () => {
    expect(isInRange('5', 1, 10)).toBe(true);
    expect(isInRange('abc', 1, 10)).toBe(false);
  });
});

// ─── calculateCost ────────────────────────────────────────────────────────────
describe('calculateCost', () => {
  test('корректно считает стоимость за 3 дня', () => {
    const result = calculateCost(350, '2026-05-01', '2026-05-04');
    expect(result.days).toBe(3);
    expect(result.total).toBe(1050);
  });
  test('возвращает 0 при некорректном диапазоне дат', () => {
    const result = calculateCost(350, '2026-05-05', '2026-05-01');
    expect(result.days).toBe(0);
    expect(result.total).toBe(0);
  });
  test('возвращает 0 при пустых датах', () => {
    const result = calculateCost(350, '', '');
    expect(result.days).toBe(0);
    expect(result.total).toBe(0);
  });
  test('корректно считает за 1 день', () => {
    const result = calculateCost(120, '2026-06-10', '2026-06-11');
    expect(result.days).toBe(1);
    expect(result.total).toBe(120);
  });
  test('возвращает 0 при нулевой цене', () => {
    const result = calculateCost(0, '2026-05-01', '2026-05-04');
    expect(result.total).toBe(0);
  });
});

// ─── isDateBusy ───────────────────────────────────────────────────────────────
describe('isDateBusy', () => {
  const busy = ['2026-04-03', '2026-04-04', '2026-04-10'];

  test('занятая дата возвращает true', () => {
    expect(isDateBusy('2026-04-03', busy)).toBe(true);
  });
  test('свободная дата возвращает false', () => {
    expect(isDateBusy('2026-04-05', busy)).toBe(false);
  });
  test('пустой массив занятых дат — false', () => {
    expect(isDateBusy('2026-04-03', [])).toBe(false);
  });
  test('не-массив возвращает false', () => {
    expect(isDateBusy('2026-04-03', null)).toBe(false);
  });
});
