// Section entrances.
document.documentElement.classList.add('js');

const rise = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); rise.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('[data-sobe]').forEach((el) => rise.observe(el));

// The home's bar gets the logo once the big name has scrolled away under it.
const nome = document.querySelector('.entrada h1');
if (nome) new IntersectionObserver(([e]) => document.body.classList.toggle('com-logo', !e.isIntersecting), { rootMargin: '-72px 0px 0px' }).observe(nome);

// Email links also copy the address: with no mail app set up, a mailto: click does nothing the visitor can see.
const aviso = document.createElement('p');
aviso.className = 'aviso';
aviso.setAttribute('role', 'status');
document.body.append(aviso);
let some = 0;
document.addEventListener('click', async (e) => {
  const link = e.target.closest('a[href^="mailto:"]');
  if (!link) return;
  const email = new URL(link.href).pathname;
  let texto = email;   // clipboard refused: the address on screen still helps
  try {
    await navigator.clipboard.writeText(email);
    texto = `${document.documentElement.lang === 'en' ? 'Email copied' : 'E-mail copiado'}: ${email}`;
  } catch {}
  aviso.textContent = texto;
  clearTimeout(some);
  some = setTimeout(() => { aviso.textContent = ''; }, 6000);
});
