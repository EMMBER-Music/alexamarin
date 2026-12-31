// Home page lead video: plays silently while on screen, with a button for sound.
const lead = document.querySelector('[data-lead]');
const sound = document.querySelector('[data-sound]');
if (lead && sound) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { if (!held) lead.play().catch(() => {}); }
      else lead.pause();
    }, { threshold: 0.4 }).observe(lead);
  }
  // One click or tap on the video itself pauses or plays it.
  let held = false;
  lead.style.cursor = 'pointer';
  lead.addEventListener('click', () => {
    if (lead.paused) { held = false; lead.play().catch(() => {}); }
    else { held = true; lead.pause(); }
  });
  const label = () => { sound.textContent = lead.paused ? 'Play with sound' : lead.muted ? 'Turn sound on' : 'Pause'; };
  sound.addEventListener('click', () => {
    if (lead.paused) { held = false; lead.muted = false; lead.play().catch(() => {}); }
    else if (lead.muted) lead.muted = false;
    else { held = true; lead.pause(); lead.muted = true; }
    sound.setAttribute('aria-pressed', String(!lead.muted));
  });
  // Keyboard: Enter or Space on the video does the same as a click.
  lead.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); lead.click(); }
  });
  ['play', 'pause', 'volumechange'].forEach((name) => lead.addEventListener(name, label));
  label();
}

// Only one video makes noise at a time.
document.addEventListener('play', (event) => {
  document.querySelectorAll('video').forEach((video) => {
    if (video !== event.target && !video.paused) video.pause();
  });
}, true);

// The scrolling strip stops when tapped, clicked or focused with the keyboard.
const ticker = document.querySelector('.ticker');
if (ticker) {
  const toggle = () => {
    const paused = ticker.classList.toggle('is-paused');
    ticker.setAttribute('aria-pressed', String(paused));
  };
  ticker.addEventListener('click', toggle);
  ticker.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(); }
  });
}

// Text slides in from the left the first time it comes into view.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const picked = [...document.querySelectorAll('main h2, main h3, main p, main li, main .sticker, main figcaption, main .tags, main .btn, main .nextprev a')];
  let waiting = picked.filter((el) => !picked.some((other) => other !== el && other.contains(el)));
  waiting.forEach((el) => el.classList.add('slide'));
  const check = () => {
    let shown = 0;
    waiting = waiting.filter((el) => {
      if (el.getBoundingClientRect().top > innerHeight * 0.92) return true;
      el.style.transitionDelay = `${Math.min(shown++, 6) * 60}ms`;
      el.classList.add('is-in');
      // Drop the stagger once it has played, so hover answers straight away.
      setTimeout(() => { el.style.transitionDelay = ''; }, 1100);
      return false;
    });
  };
  ['scroll', 'resize', 'load', 'pageshow'].forEach((name) => addEventListener(name, check, { passive: true }));
  check();
}
