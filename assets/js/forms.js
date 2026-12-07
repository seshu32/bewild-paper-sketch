/* Bewild — forms in the design preview.
   This site is for reviewing design, so no form sends anything anywhere: not to an email service and
   not to the live Shopify store. Each form still checks what was typed and then shows its normal
   success state, with a short "Preview only: nothing was sent." note so reviewers are not misled.
   When the site goes live, replace send() with a real sender (to be decided with the BI team). */
(() => {
  const PREVIEW_NOTE = 'Preview only: nothing was sent.';

  // send(subject, fields) → Promise<true>. Sends nothing; the short pause lets reviewers see the "Sending…" state.
  const send = () => new Promise(r => setTimeout(() => r(true), 500));
  window.bewildForms = { send, PREVIEW_NOTE };

  // status line: inside `where` (contact form footer), or straight after the form (newsletter)
  const status = (form, where) => {
    let m = where ? where.querySelector('.form-msg') : (form.nextElementSibling?.classList.contains('form-msg') ? form.nextElementSibling : null);
    if (!m) { m = document.createElement('p'); m.className = 'form-msg'; m.setAttribute('role', 'status'); where ? where.appendChild(m) : form.after(m); }
    return m;
  };
  const done = (msg, text) => { msg.innerHTML = ''; msg.append(text, Object.assign(document.createElement('span'), { className: 'preview-note', textContent: PREVIEW_NOTE })); };
  const busy = (form, on) => form.querySelectorAll('button[type=submit]').forEach(b => { b.disabled = on; });

  // contact page message form
  const contact = document.querySelector('.contact-form');
  if (contact) {
    contact.addEventListener('submit', async e => {
      e.preventDefault();
      if (!contact.reportValidity()) return;
      const msg = status(contact, contact.querySelector('.cf-foot'));
      busy(contact, true); msg.textContent = 'Sending…';
      await send();
      busy(contact, false);
      contact.reset(); contact.dispatchEvent(new Event('change', { bubbles: true }));
      done(msg, 'Thank you. Your message has reached us, and we will reply by email.');
    });
  }

  // footer newsletter sign-up (every page)
  document.querySelectorAll('form[action*="#footer-signup"]').forEach(f => {
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const msg = status(f);
      busy(f, true); msg.textContent = 'Sending…';
      await send();
      busy(f, false);
      f.reset();
      done(msg, 'Thank you. You are on the list.');
    });
  });
})();
