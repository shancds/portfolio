const nav = document.querySelector('.nav');
const menuBtn = document.querySelector('.menu-btn');

const setMenu = (open) => {
  nav.classList.toggle('open', open);
  document.documentElement.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? '\u2715' : '\u2630';
};
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.querySelectorAll('.links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
// Close on a tap outside the menu, the Escape key, or when the screen gets wide
nav.addEventListener('click', (e) => { if (e.target === nav) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
window.matchMedia('(min-width: 761px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 10);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Fade sections in as they appear
const revealer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    revealer.unobserve(entry.target);
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach((el) => revealer.observe(el));

// Highlight the current section in the menu
const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    document.querySelectorAll('.links a:not(.btn)').forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section').forEach((s) => spy.observe(s));

const glow = document.querySelector('.cursor-glow');
window.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  glow.style.opacity = 1;
  glow.style.transform = `translate(${e.clientX - 250}px, ${e.clientY - 250}px)`;
});

document.getElementById('year').textContent = new Date().getFullYear();

// Contact form: posts to data-endpoint if set, otherwise opens the visitor's email app
const form = document.querySelector('.contact-form');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const status = form.querySelector('.form-status');
  const button = form.querySelector('button');
  const data = new FormData(form);
  const { endpoint, email } = form.dataset;

  if (!endpoint) {
    const subject = `Portfolio message from ${data.get('name')}`;
    const body = `${data.get('message')}\n\n${data.get('name')}\n${data.get('email')}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = `Your email app should open. If it does not, write to ${email}.`;
    return;
  }

  button.disabled = true;
  status.textContent = 'Sending...';
  try {
    const response = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(response.status);
    form.reset();
    status.textContent = 'Thank you. Your message was sent.';
  } catch {
    status.textContent = `The message was not sent. Please write to ${email}.`;
  } finally {
    button.disabled = false;
  }
});

// Typing effect: type a title, pause, remove it, then type the next one
const typing = document.querySelector('.typing');
const typed = typing.querySelector('.typed');
const roles = typing.dataset.roles.split('|');
let role = 0;
let length = roles[0].length;
let removing = true;

const type = () => {
  length += removing ? -1 : 1;
  typed.textContent = roles[role].slice(0, length);

  let delay = removing ? 40 : 80;
  if (length === roles[role].length) {
    removing = true;
    delay = 1600;
  } else if (length === 0) {
    removing = false;
    role = (role + 1) % roles.length;
    delay = 300;
  }
  setTimeout(type, delay);
};
setTimeout(type, 1600);
