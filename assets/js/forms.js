/* Bewild — every form on the site is emailed to orders@bewild.life through Web3Forms (web3forms.com).
   The destination address is fixed by the access key: create the key at web3forms.com with
   orders@bewild.life, then paste it below. The key is safe to keep in page code (Web3Forms is
   built for that); it can only send to the address it was made for.
   Until a key is set, forms say they are not connected yet instead of pretending to send. */
(() => {
  const WEB3FORMS_KEY = '';   // ← paste the Web3Forms access key for orders@bewild.life here
  const ENDPOINT = 'https://api.web3forms.com/submit';

  // send(subject, fields) → Promise<boolean>. fields: plain { label: value } pairs, shown as-is in the email.
  async function send(subject, fields) {
    if (!WEB3FORMS_KEY) { console.warn('[forms] WEB3FORMS_KEY is not set in assets/js/forms.js; nothing was sent.'); return false; }
    try {
      const r = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject, from_name: 'Bewild website', 'Page': location.href, ...fields })
      });
      const j = await r.json().catch(() => ({}));
      return r.ok && j.success !== false;
    } catch (e) { return false; }
  }
  window.bewildForms = { send, ready: () => !!WEB3FORMS_KEY };

  const NOT_READY = 'This form is not connected yet. Please write to orders@bewild.life or message us on WhatsApp.';
  const FAILED = 'That did not go through. Please try again, or write to orders@bewild.life.';
  // status line: inside `where` (contact form footer), or straight after the form (newsletter)
  const status = (form, where) => {
    let m = where ? where.querySelector('.form-msg') : (form.nextElementSibling?.classList.contains('form-msg') ? form.nextElementSibling : null);
    if (!m) { m = document.createElement('p'); m.className = 'form-msg'; m.setAttribute('role', 'status'); where ? where.appendChild(m) : form.after(m); }
    return m;
  };
  const busy = (form, on) => form.querySelectorAll('button[type=submit]').forEach(b => { b.disabled = on; });
  const spam = form => form.querySelector('input[name=botcheck]')?.checked;
  const honeypot = form => {   // hidden box only bots tick; Web3Forms also checks it
    if (form.querySelector('input[name=botcheck]')) return;
    form.insertAdjacentHTML('beforeend', '<input type="checkbox" name="botcheck" class="sr-only" tabindex="-1" autocomplete="off" aria-hidden="true">');
  };

  // contact page message form
  const contact = document.querySelector('.contact-form');
  if (contact) {
    honeypot(contact);
    contact.addEventListener('submit', async e => {
      e.preventDefault();
      if (!contact.reportValidity() || spam(contact)) return;
      const v = n => (contact.elements[n]?.value || '').trim();
      const topic = contact.querySelector('input[name="contact[topic]"]:checked')?.value || '';
      const msg = status(contact, contact.querySelector('.cf-foot'));
      if (!window.bewildForms.ready()) { msg.textContent = NOT_READY; msg.classList.add('is-error'); return; }
      busy(contact, true); msg.classList.remove('is-error'); msg.textContent = 'Sending…';
      const ok = await send(`Contact: ${topic || 'message'} from ${v('contact[name]')}`, {
        'Form': 'Contact page', 'About': topic, 'Name': v('contact[name]'), 'Email': v('contact[email]'),
        'Phone': v('contact[phone]'), 'Order number': topic === 'An order' ? v('contact[order]') : '', 'Message': v('contact[body]'),
        replyto: v('contact[email]')
      });
      busy(contact, false);
      if (ok) { contact.reset(); contact.dispatchEvent(new Event('change', { bubbles: true })); msg.textContent = 'Thank you. Your message has reached us, and we will reply by email.'; }
      else { msg.textContent = FAILED; msg.classList.add('is-error'); }
    });
  }

  // footer newsletter sign-up (every page)
  document.querySelectorAll('form[action*="#footer-signup"]').forEach(f => {
    honeypot(f);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (!f.reportValidity() || spam(f)) return;
      const email = (f.elements['contact[email]']?.value || '').trim();
      const msg = status(f);
      if (!window.bewildForms.ready()) { msg.textContent = NOT_READY; msg.classList.add('is-error'); return; }
      busy(f, true); msg.classList.remove('is-error'); msg.textContent = 'Sending…';
      const ok = await send(`Newsletter sign-up: ${email}`, { 'Form': 'Footer newsletter', 'Email': email, replyto: email });
      busy(f, false);
      if (ok) { f.reset(); msg.textContent = 'Thank you. You are on the list.'; }
      else { msg.textContent = FAILED; msg.classList.add('is-error'); }
    });
  });
})();
