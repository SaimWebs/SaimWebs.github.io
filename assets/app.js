document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('page-enter');

  const progress = document.querySelector('.scroll-progress');
  const updateProgress = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = max > 0 ? `${(window.scrollY / max) * 100}%` : '0%';
  };
  window.addEventListener('scroll', updateProgress, {passive:true});
  updateProgress();

  const menuBtn = document.querySelector('[data-menu-btn]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => {
      menu.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', menu.classList.contains('open'));
    });
  }

  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav]').forEach(a => {
    if (a.getAttribute('href') === current) a.classList.add('text-blue-600');
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold:.12});
  document.querySelectorAll('.reveal,.mask-reveal,.demo-reveal,.reveal2').forEach(el => observer.observe(el));

  const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
  const parallaxTick = () => {
    parallaxEls.forEach(el => {
      const speed = parseFloat(el.dataset.parallax || '.08');
      const rect = el.getBoundingClientRect();
      const offset = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * speed;
      el.style.transform = `translate3d(0, ${offset}px, 0)`;
    });
  };
  window.addEventListener('scroll', parallaxTick, {passive:true});
  parallaxTick();

  document.querySelectorAll('[data-sticky-stage]').forEach(section => {
    const cards = [...section.querySelectorAll('.scroll-card')];
    const updateCards = () => {
      const center = window.innerHeight * .48;
      let closest = null, best = Infinity;
      cards.forEach(card => {
        const r = card.getBoundingClientRect();
        const d = Math.abs((r.top + r.height/2) - center);
        if (d < best) {best = d; closest = card;}
      });
      cards.forEach(card => card.classList.toggle('active', card === closest));
    };
    window.addEventListener('scroll', updateCards, {passive:true});
    updateCards();
  });

  // ---------------- Contact choice system ----------------
  const modal = document.querySelector('#contactChoiceModal');
  const choiceForm = document.querySelector('#contactForm');
  const emailBtn = document.querySelector('#sendByEmail');
  const igBtn = document.querySelector('#sendByInstagram');
  const status = document.querySelector('#formStatus');
  let pendingPlan = '';
  let savedInquiry = null;

  const modalOpen = () => {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
    setTimeout(() => modal.querySelector('.contact-modal-card')?.focus(), 50);
  };
  const modalClose = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden','true');
    document.body.classList.remove('modal-open');
  };

  const readContactForm = () => {
    if (!choiceForm) return null;
    const fd = new FormData(choiceForm);
    const get = key => String(fd.get(key) || '').trim();
    const inquiry = {
      name:get('name'), email:get('email'), phone:get('phone'), business:get('business'),
      service:get('service'), budget:get('budget'), details:get('details'), plan:pendingPlan
    };
    if (!inquiry.name || !inquiry.email || !inquiry.business || !inquiry.service || !inquiry.budget || !inquiry.details) return null;
    return inquiry;
  };

  const buildMessage = d => `Hi SaimWebs,\n\nI'd like to discuss a website project.\n\nCLIENT DETAILS\n━━━━━━━━━━━━━━━━━━\nName: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone || 'Not provided'}\nBusiness: ${d.business}\n\nPROJECT\n━━━━━━━━━━━━━━━━━━\nService: ${d.service}\nBudget: ${d.budget}${d.plan ? `\nSelected package: ${d.plan}` : ''}\n\nProject details:\n${d.details}\n\n━━━━━━━━━━━━━━━━━━\nSent through SaimWebs Agency`;
  const buildInstagramText = d => `Hi SaimWebs! I'm ${d.name} from ${d.business}. I need a ${d.service}. Budget: ${d.budget}. Details: ${d.details}${d.phone ? ` Phone: ${d.phone}.` : ''} My email is ${d.email}.`;

  const getInquiry = () => {
    const data = readContactForm();
    if (data) {
      savedInquiry = data;
      return data;
    }
    if (savedInquiry) return savedInquiry;
    if (status) {
      status.textContent = 'Please complete the required fields first.';
      status.className = 'mt-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 text-sm';
    }
    return null;
  };

  document.querySelectorAll('[data-contact-trigger]').forEach(trigger => {
    trigger.addEventListener('click', e => {
      e.preventDefault();
      if (trigger.dataset.directIg === 'true') {
        window.open('https://www.instagram.com/saimwebs/', '_blank', 'noopener,noreferrer');
        return;
      }
      pendingPlan = trigger.dataset.plan || '';
      modalOpen();
    });
  });

  if (choiceForm) {
    choiceForm.addEventListener('submit', e => {
      e.preventDefault();
      const data = readContactForm();
      if (!data) {
        if (status) {
          status.textContent = 'Please complete the required fields first.';
          status.className = 'mt-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 text-sm';
        }
        return;
      }
      savedInquiry = data;
      if (status) {
        status.textContent = 'Choose Email or Instagram to continue.';
        status.className = 'mt-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 text-sm';
      }
      modalOpen();
    });
  }

  emailBtn?.addEventListener('click', () => {
    const d = getInquiry();
    if (!d) return;
    const subject = `New SaimWebs Website Inquiry — ${d.business}`;
    const body = buildMessage(d);
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=chmsaim32@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmail, '_blank', 'noopener,noreferrer');
    modalClose();
  });

  igBtn?.addEventListener('click', async () => {
    const d = getInquiry();
    if (!d) return;
    const text = buildInstagramText(d);
    try { await navigator.clipboard.writeText(text); } catch {}
    window.open('https://www.instagram.com/saimwebs/', '_blank', 'noopener,noreferrer');
    modalClose();
  });

  document.querySelectorAll('[data-contact-close]').forEach(el => el.addEventListener('click', modalClose));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') modalClose(); });

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
});
