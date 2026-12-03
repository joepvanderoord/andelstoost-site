/* Bedrijventerrein Andelst-Oost: menu, cookiebanner (Google Consent Mode v2), bedrijven zoeken, formulier */
{
  /* ===== INSTELLINGEN =====
     Vul hier later het Google Analytics-meet-ID in (bijv. 'G-ABC123XYZ').
     Zolang dit leeg is, wordt er geen Google-script geladen. */
  const GA_ID = '';
  const KEY = 'ao_consent_v1';

  /* Menu op telefoon */
  const btn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav');
  if (btn && nav) btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });

  /* ----- Cookies & Consent Mode v2 ----- */
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const save = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} };

  let gaLoaded = false;
  const loadGA = () => {
    if (!GA_ID || gaLoaded) return;
    gaLoaded = true;
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
  };

  const apply = (c) => {
    gtag('consent', 'update', {
      analytics_storage: c.analytics ? 'granted' : 'denied',
      ad_storage: c.marketing ? 'granted' : 'denied',
      ad_user_data: c.marketing ? 'granted' : 'denied',
      ad_personalization: c.marketing ? 'granted' : 'denied'
    });
    if (c.analytics) loadGA();
  };

  const banner = document.getElementById('cookie');
  const opts = document.getElementById('cookie-opts');
  const boxA = document.getElementById('ck-analytics');
  const boxM = document.getElementById('ck-marketing');
  const saveBtn = document.getElementById('ck-save');
  const setBtn = document.getElementById('ck-settings');

  const choose = (analytics, marketing) => {
    const c = { analytics, marketing, date: new Date().toISOString() };
    save(c); apply(c);
    banner.hidden = true;
  };
  const show = (withSettings) => {
    const c = read() || { analytics: false, marketing: false };
    boxA.checked = !!c.analytics; boxM.checked = !!c.marketing;
    opts.hidden = !withSettings; saveBtn.hidden = !withSettings; setBtn.hidden = withSettings;
    banner.hidden = false;
  };

  if (banner) {
    document.getElementById('ck-all').addEventListener('click', () => choose(true, true));
    document.getElementById('ck-none').addEventListener('click', () => choose(false, false));
    setBtn.addEventListener('click', () => show(true));
    saveBtn.addEventListener('click', () => choose(boxA.checked, boxM.checked));
    document.querySelectorAll('[data-cookie-settings]').forEach(b => b.addEventListener('click', () => show(true)));
    const c = read();
    if (c) apply(c); else show(false);
  }

  /* Bedrijven zoeken */
  const q = document.getElementById('zoek');
  if (q) q.addEventListener('input', () => {
    const t = q.value.trim().toLowerCase();
    document.querySelectorAll('.firm').forEach(f => { f.hidden = t && !f.textContent.toLowerCase().includes(t); });
  });

  /* Formulieren (worden op Netlify verwerkt via Netlify Forms) */
  document.querySelectorAll('form[data-netlify]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = document.getElementById(form.name + '-ok');
      const err = document.getElementById(form.name + '-err');
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString() })
        .then(r => { if (!r.ok) throw 0; form.hidden = true; ok.hidden = false; ok.scrollIntoView({ block: 'center' }); })
        .catch(() => { err.hidden = false; });
    });
  });

  /* Incasso-velden alleen tonen (en verplicht maken) als het vinkje aan staat */
  const inc = document.getElementById('a-incasso');
  if (inc) {
    const box = document.getElementById('incasso-velden');
    const sync = () => {
      box.hidden = !inc.checked;
      box.querySelectorAll('input').forEach(i => { i.required = inc.checked; if (!inc.checked) i.value = ''; });
    };
    inc.addEventListener('change', sync); sync();
  }
}
