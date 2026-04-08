// js/main.js — общие интерактивные элементы

// Burger menu
const burger = document.getElementById('burger');
const nav    = document.querySelector('.nav');
if (burger && nav) {
  burger.addEventListener('click', () => {
    nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', nav.classList.contains('open'));
  });
  // Close on link click
  nav.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => nav.classList.remove('open'));
  });
}

// Newsletter form
const nlForm = document.getElementById('newsletterForm');
if (nlForm) {
  nlForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailEl = document.getElementById('nlEmail');
    const errEl   = document.getElementById('nlEmailError');
    const success = document.getElementById('nlSuccess');

    clearFieldError(emailEl, errEl);

    if (!isValidEmail(emailEl.value)) {
      showFieldError(emailEl, errEl, 'Введите корректный email');
      return;
    }

    // Save to localStorage
    const subs = JSON.parse(localStorage.getItem('spaceshare_subs') || '[]');
    if (!subs.includes(emailEl.value.trim())) {
      subs.push(emailEl.value.trim());
      localStorage.setItem('spaceshare_subs', JSON.stringify(subs));
    }

    emailEl.value = '';
    if (success) success.style.display = 'block';
    setTimeout(() => { if (success) success.style.display = 'none'; }, 4000);
  });
}

// Set today as min date for all date inputs
document.querySelectorAll('input[type="date"]').forEach(el => {
  el.min = new Date().toISOString().slice(0, 10);
});
