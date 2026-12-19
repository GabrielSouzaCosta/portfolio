/* The contact form. Without an endpoint it says so and keeps what was written.
   To turn it on, set contactEndpoint to an HTTPS endpoint that takes POST JSON { name, email, message },
   validates it on the server and only answers OK once the message has really arrived. */
(() => {
  'use strict';
  const config = { contactEndpoint: '' };
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = form.querySelector('.form-status');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (!config.contactEndpoint) {
      status.textContent = 'O formulário ainda não está recebendo mensagens. Este canal estará disponível em breve.';
      return;
    }
    const button = form.querySelector('button[type="submit"]'), label = button.querySelector('span');
    button.disabled = true; label.textContent = 'Enviando…'; status.textContent = '';
    try {
      const response = await fetch(config.contactEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))), signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error('Message endpoint rejected request');
      status.textContent = 'Mensagem enviada. Obrigado pelo contato!'; form.reset(); form.dispatchEvent(new CustomEvent('contact:sent'));
    } catch { status.textContent = 'Não foi possível enviar. Seus campos foram preservados; tente novamente.'; }
    finally { button.disabled = false; label.textContent = 'Enviar mensagem'; }
  });
})();
