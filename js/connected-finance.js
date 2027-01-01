const dashboardScreens = {
  "lifecycle": {
    "alt": "Invoice lifecycle screenshot with sample data",
    "title": "Invoice lifecycle",
    "phase": "AR",
    "caption": "Trace each invoice from sales through delivery, returns, settlement and bank credit.",
    "src": "images/connected-finance/lifecycle.webp"
  },
  "pod": {
    "alt": "POD Tracker screenshot with sample data",
    "title": "POD Tracker",
    "phase": "AR",
    "caption": "Find missing delivery proofs and review the invoices waiting on them.",
    "src": "images/connected-finance/pod.webp"
  },
  "grn": {
    "alt": "GRN Tracker screenshot with sample data",
    "title": "GRN Tracker",
    "phase": "AR",
    "caption": "Identify missing goods receipts and quantify shortfalls by partner.",
    "src": "images/connected-finance/grn.webp"
  },
  "debit": {
    "alt": "Debit Notes screenshot with sample data",
    "title": "Debit Notes",
    "phase": "AR",
    "caption": "Break down published deductions by partner and reason.",
    "src": "images/connected-finance/debit.webp"
  },
  "dn-edit": {
    "alt": "DN Warehouse Editor screenshot with sample data",
    "title": "DN Warehouse Editor",
    "phase": "AR",
    "caption": "Verify actual quantities by SKU, record the responsible party and send the DN to Finance.",
    "src": "images/connected-finance/dn-edit.webp"
  },
  "dn-view": {
    "alt": "DN Management Viewer screenshot with sample data",
    "title": "DN Management Viewer",
    "phase": "AR",
    "caption": "Review PRN and RTV progress, reasons and team activity in one place.",
    "src": "images/connected-finance/dn-view.webp"
  },
  "payments": {
    "alt": "Payments & bank match screenshot with sample data",
    "title": "Payments & bank match",
    "phase": "AR",
    "caption": "Follow settlement allocations and trace credits back to invoices.",
    "src": "images/connected-finance/payments.webp"
  },
  "intake": {
    "alt": "Warehouse invoice intake screenshot with sample data",
    "title": "Warehouse invoice intake",
    "phase": "AP",
    "caption": "Choose the vendor and billing location, then upload or scan the supplier invoice.",
    "src": "images/connected-finance/intake.webp"
  },
  "review": {
    "alt": "AI extraction review screenshot with sample data",
    "title": "AI extraction review",
    "phase": "AP",
    "caption": "Check AI-read invoice and tax fields against the original document before handing off to Finance.",
    "src": "images/connected-finance/review.webp"
  },
  "register": {
    "alt": "AP Purchase Register screenshot with sample data",
    "title": "AP Purchase Register",
    "phase": "AP",
    "caption": "Compare supplier invoices with purchase register postings and review outstanding accounting items.",
    "src": "images/connected-finance/register.webp"
  }
};

const rotationMs = 2200;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const tourControllers = new Map();
const dashboardTour = document.getElementById('dashboard-tour');
const heroPreview = document.querySelector('.cb-hero-preview');
const heroImage = heroPreview.querySelector('img');
const heroPhase = heroPreview.querySelector('small');
const visibleSurfaces = new Set();

const visibleTours = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visibleSurfaces.add(entry.target);
    else visibleSurfaces.delete(entry.target);
  }
  for (const [tour, controller] of tourControllers) {
    controller.setVisible(visibleSurfaces.has(tour) ||
      (tour === dashboardTour && visibleSurfaces.has(heroPreview)));
  }
}, { threshold: 0.35 });

for (const tour of document.querySelectorAll('.cb-tour')) {
  const keys = tour.dataset.frames.split(' ');
  const image = tour.querySelector('img');
  const title = tour.querySelector('figcaption b');
  const caption = tour.querySelector('figcaption span');
  const phase = tour.querySelector('[data-phase]');
  const select = tour.querySelector('select');
  const play = tour.querySelector('[data-play]');
  const picks = Array.from(tour.querySelectorAll('[data-pick]'));
  const progress = tour.querySelector('.cb-bar span');
  let playing = !reducedMotion.matches;
  let visible = false;
  let index = 0;
  let timer;
  let progressAnimation;

  function scheduleNext() {
    clearTimeout(timer);
    progressAnimation?.cancel();
    if (!playing || !visible || document.hidden) return;

    const next = (index + 1) % keys.length;
    const preview = new Image();
    preview.src = dashboardScreens[keys[next]].src;
    if (!reducedMotion.matches) {
      progressAnimation = progress.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: rotationMs, fill: 'forwards' },
      );
    }
    timer = setTimeout(() => show(next), rotationMs);
  }

  function show(next) {
    index = next;
    const key = keys[index];
    const screen = dashboardScreens[key];
    image.alt = screen.alt;
    image.src = screen.src;
    title.textContent = screen.title;
    caption.textContent = screen.caption;
    phase.textContent = screen.phase + ' · Sample data';

    if (tour === dashboardTour) {
      heroImage.src = screen.src;
      heroImage.alt = screen.alt;
      heroPhase.textContent = phase.textContent;
    }

    if (select) select.value = key;
    for (const button of picks) {
      if (button.hasAttribute('aria-pressed')) {
        button.setAttribute('aria-pressed', String(button.dataset.pick === key));
      }
    }
    if (visible && !reducedMotion.matches) {
      image.getAnimations().forEach(animation => animation.cancel());
      image.animate([{ opacity: 0.75 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
    }
    scheduleNext();
  }

  function setPlaying(value) {
    playing = value;
    const label = playing ? 'Pause' : 'Play';
    play.textContent = label;
    play.setAttribute('aria-label', label + ' dashboard rotation');
    scheduleNext();
  }

  function pick(key) {
    const next = keys.indexOf(key);
    if (next === -1) return;
    setPlaying(false);
    show(next);
  }

  tourControllers.set(tour, {
    pick,
    setVisible(value) {
      if (visible === value) return;
      visible = value;
      scheduleNext();
    },
  });

  select?.addEventListener('change', () => pick(select.value));
  for (const button of picks) {
    button.addEventListener('click', () => pick(button.dataset.pick));
  }
  play.addEventListener('click', () => setPlaying(!playing));
  document.addEventListener('visibilitychange', scheduleNext);
  reducedMotion.addEventListener('change', event => {
    if (event.matches) setPlaying(false);
  });
  setPlaying(playing);
  tour.querySelector('.cb-controls').hidden = false;
  visibleTours.observe(tour);
}

visibleTours.observe(heroPreview);
const dashboardSelector = dashboardTour.querySelector('select');
const dnActions = document.querySelector('.cb-dn-actions');
for (const button of dnActions.querySelectorAll('[data-jump]')) {
  button.addEventListener('click', () => {
    tourControllers.get(dashboardTour).pick(button.dataset.jump);
    dashboardTour.scrollIntoView({
      block: 'center',
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
    dashboardSelector.focus({ preventScroll: true });
  });
}
dnActions.hidden = false;
