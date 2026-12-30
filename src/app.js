import { categories, projects, featured, showreel, portrait } from './catalog.js';

const main = document.querySelector('#main');
const dialog = document.querySelector('#reel-dialog');
const video = document.querySelector('#reel-video');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
const arrow = '<span aria-hidden="true">↗</span>';
const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5 19 12 8 18.5z" fill="currentColor"/></svg>';
const categoryName = (id) => categories.find((item) => item.id === id)?.label || id;
const firstFeatured = projects.find((project) => project.slug === featured[0].slug);
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const number = (index) => String(index + 1).padStart(2, '0');
const label = (index, text) => '<div class="section-label"><span>' + index + '</span><i></i>' + text + '</div>';

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  nav.classList.remove('is-open');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
});
nav.addEventListener('click', (event) => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
document.addEventListener('error', (event) => {
  const image = event.target;
  if (image instanceof HTMLImageElement && !image.dataset.fallback) {
    image.dataset.fallback = 'true';
    image.src = '/assets/branding/artwork-unavailable.svg';
    image.alt = 'Artwork unavailable';
  }
}, true);

function openVideo(src, title) {
  document.querySelector('#reel-title').textContent = title;
  document.querySelector('.dialog-foot > span').textContent = title.includes('Showreel') ? 'Showreel' : 'Project animation';
  document.querySelector('.video-error').hidden = true;
  video.src = src;
  dialog.showModal();
  document.body.classList.add('dialog-open');
  video.play().catch(() => {});
}
function closeVideo() { dialog.close(); }
document.querySelector('[data-close-reel]').addEventListener('click', closeVideo);
dialog.addEventListener('click', (event) => { if (event.target === dialog) closeVideo(); });
dialog.addEventListener('close', () => {
  video.pause();
  video.removeAttribute('src');
  video.load();
  document.body.classList.remove('dialog-open');
});
video.addEventListener('error', () => {
  if (dialog.open) document.querySelector('.video-error').hidden = false;
});
document.querySelector('[data-fullscreen]').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (video.requestFullscreen) await video.requestFullscreen();
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
  } catch { /* The browser may decline fullscreen. */ }
});
document.addEventListener('click', (event) => {
  const reelButton = event.target.closest('[data-play]');
  if (!reelButton) return;
  const id = reelButton.dataset.play;
  if (id === 'showreel') openVideo(showreel, 'Robert Kamau / Showreel');
  else {
    const project = projects.find((item) => item.slug === id);
    if (project?.video) openVideo(project.video, project.title);
  }
});

function projectCard(project, index) {
  const meta = [categoryName(project.category), project.year].filter(Boolean).join(' / ');
  return '<a class="project-card" href="/work/' + project.slug + '">' +
    '<div class="project-image ' + (project.fit === 'contain' ? 'image-contain' : '') + '">' +
      '<img src="' + project.cover + '" alt="' + escapeHTML(project.title) + ' render" loading="lazy" decoding="async">' +
      '<span class="project-number">' + number(index) + ' / ' + String(projects.length).padStart(2, '0') + '</span>' +
      '<span class="project-open" aria-hidden="true">↗</span>' +
    '</div><div class="project-caption"><div><span class="project-category">' + escapeHTML(meta) + '</span>' +
    '<h3>' + escapeHTML(project.title) + '</h3></div><span class="caption-arrow" aria-hidden="true">↗</span></div></a>';
}

function home() {
  main.innerHTML = `
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-art" aria-hidden="true">
        <div class="art-frame"><span></span><span></span><span></span><span></span></div>
        <img id="hero-image" src="${featured[0].image}" alt="" fetchpriority="high">
      </div>
      <div class="hero-copy">
        <div class="hero-kicker"><i></i> Independent creative / Kenya</div>
        <h1 id="hero-title">Bringing<br>Imagination<br><em>to Life.</em></h1>
        <p>3D Animator, Visual Artist &amp; Creative Director crafting compelling visual experiences through animation, storytelling and creative direction.</p>
        <div class="hero-actions">
          <button class="primary-button" type="button" data-play="showreel">${play} Watch showreel</button>
          <a class="text-link" href="#work">Explore my work <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <div class="hero-bottom">
        <a class="scroll-cue" href="#work"><span class="scroll-line"></span> Scroll to explore</a>
        <div class="featured-control">
          <a id="featured-link" href="/work/${featured[0].slug}"><small>Featured work</small><strong id="featured-title">${escapeHTML(firstFeatured.title)}</strong></a>
          <div class="slide-controls">
            <span id="slide-count" aria-live="polite">01 / 03</span>
            <button type="button" data-slide="-1" aria-label="Previous featured work">←</button>
            <button type="button" data-slide="1" aria-label="Next featured work">→</button>
          </div>
        </div>
      </div>
    </section>
    <section id="work" class="section work-section">
      <div class="section-heading">
        <div>${label('01', 'Portfolio')}<h2>Selected <em>Work</em></h2></div>
        <p>A collection of product animation, character work and 3D visual art.</p>
      </div>
      <div class="filter-bar" role="group" aria-label="Filter projects"></div>
      <div class="project-grid" aria-live="polite"></div>
    </section>
    <section id="showreel" class="section reel-section">
      <div class="section-heading">
        <div>${label('02', 'Motion')}<h2>The <em>Showreel</em></h2></div>
        <p>A look through Robert’s animation and visual work.</p>
      </div>
      <button class="reel-poster" type="button" data-play="showreel" aria-label="Play Robert Kamau’s showreel">
        <img src="/assets/projects/product-animation/energy-drink/cover.jpg" alt="" loading="lazy" decoding="async">
        <span class="poster-play">${play}</span><span class="poster-caption">Play showreel ↗</span>
      </button>
    </section>
    <section id="about" class="section about-section">
      <div class="about-portrait" ${portrait ? '' : 'aria-label="Portrait placeholder"'}>
        ${portrait ? '<img src="' + portrait + '" alt="Robert Kamau" loading="lazy">' : `
        <div class="portrait-graphic" aria-hidden="true">
          <svg viewBox="0 0 300 300" fill="none" stroke="currentColor" stroke-width="0.8">
            <circle cx="150" cy="150" r="105"/><ellipse cx="150" cy="150" rx="76" ry="105"/>
            <ellipse cx="150" cy="150" rx="39" ry="105"/><ellipse cx="150" cy="150" rx="105" ry="70"/>
            <ellipse cx="150" cy="150" rx="105" ry="34"/><path d="M45 150h210M150 45v210"/>
          </svg>
        </div>
        <span>Portrait to be added</span>`}
      </div>
      <div class="about-copy">${label('03', 'About Robert')}<h2>Meet <em>Robert.</em></h2>
        <p>I’m Robert Kamau, a Kenya-based 3D Animator, Visual Artist and Creative Director with close to three years of experience exploring the art of bringing ideas to life through animation.</p>
        <p>My fascination with animation began in childhood, watching animated worlds and characters come to life. What started as admiration gradually developed into a passion for understanding how these worlds were created and, eventually, creating them myself.</p>
        <p>Working primarily with Blender, I explore the intersection of visual artistry, storytelling and technical craftsmanship, with a particular interest in 3D product commercials and character animation.</p>
        <p>I enjoy taking ideas from their earliest stages, developing their visual identity and transforming them into finished animated experiences. Whether creating a compelling product visual or bringing a character to life, my approach is rooted in curiosity, creativity and a deep appreciation for the craft.</p>
        <p>Based in Kenya and open to working with clients and creative teams worldwide.</p>
      </div>
    </section>
    <section id="services" class="section services-section">
      <div class="section-heading"><div>${label('04', 'What I do')}<h2>Creative <em>Services</em></h2></div></div>
      <div class="services-list">${[
        ['3D Product Animation', 'Cinematic product animations designed to showcase products through compelling visual storytelling, lighting, materials, camera movement and sophisticated presentation.', '/assets/projects/product-animation/headphones/cover.jpg'],
        ['Character Animation', 'Bringing characters to life through expressive movement, personality, storytelling and performance.', '/assets/projects/character-animation/sammy/cover.jpg'],
        ['Creative Direction', 'Developing visual concepts, defining creative direction and guiding projects from initial ideas to final execution.', '/assets/projects/visual-art/cabin/cover.jpg'],
        ['3D Visual Art', 'Creating visually compelling 3D environments, compositions, renders and artistic experiences.', '/assets/projects/visual-art/fabric/cover.jpg']
      ].map(([title, description, image], i) => '<article class="service-row"><span class="service-number">' + number(i) + '</span><h3>' + title + '</h3><p>' + description + '</p><img class="service-thumb" src="' + image + '" alt="" loading="lazy"><a href="#contact" aria-label="Enquire about ' + title + '">↗</a></article>').join('')}</div>
    </section>
    <section id="process" class="section process-section">
      ${label('05', 'How I work')}<h2>Creative <em>Process</em></h2>
      <div class="process-grid">${[
        ['Discover', 'Understanding the idea, objectives, audience and creative requirements.'],
        ['Conceptualise', 'Developing the visual direction, references, concepts and creative approach.'],
        ['Create', 'Building the assets, characters, environments, materials and visual elements in Blender.'],
        ['Animate', 'Developing movement, timing, camera work, lighting and storytelling.'],
        ['Refine', 'Polishing the details, rendering and refining the final presentation.'],
        ['Deliver', 'Preparing and delivering the completed visual experience.']
      ].map(([title, description], i) => '<article><span>' + number(i) + '</span><h3>' + title + '</h3><p>' + description + '</p></article>').join('')}</div>
    </section>
    <section id="philosophy" class="section philosophy-section">
      ${label('06', 'Creative philosophy')}
      <div class="philosophy-layout"><h2>The art of bringing <em>ideas to life.</em></h2>
      <div class="philosophy-copy">
        <p>I believe that extraordinary things often begin with the simplest of forms.</p>
        <p>A character begins as a primitive shape. An idea begins as a thought. What might initially seem ordinary or insignificant can, through imagination, patience and craftsmanship, become something truly remarkable.</p>
        <p>This is what draws me to 3D animation. I find immense satisfaction in the process of transforming simple shapes into expressive characters, breathing life into digital creations and turning abstract ideas into compelling visual experiences.</p>
        <p>For me, animation is more than the technical process of creating movement. It is an art of storytelling, creative exploration and transformation.</p>
        <p>My goal is to combine artistic vision, technical skill and thoughtful creative direction to create visuals that captivate, communicate and leave a lasting impression.</p>
        <p class="philosophy-end">Because sometimes, all it takes is a simple shape and the vision to see what it could become.</p>
      </div></div>
    </section>
    <section id="contact" class="section contact-section">
      <div class="contact-intro">${label('07', 'Get in touch')}<h2>Have an idea?<br><em>Let’s bring it to life.</em></h2>
      <p>Whether you have a fully developed concept or just the beginning of an idea, I’d love to explore what we can create together.</p>
      <a class="email-link" href="mailto:blender.lets@gmail.com">blender.lets@gmail.com ↗</a>
      <div class="contact-socials"><a href="https://www.instagram.com/just_rob.a/" target="_blank" rel="noreferrer">Instagram ↗</a><a href="https://www.linkedin.com/in/rob-kamau/" target="_blank" rel="noreferrer">LinkedIn ↗</a></div></div>
      <form id="contact-form" class="contact-form">
        <div class="form-pair"><label>Full name<input name="name" autocomplete="name" required maxlength="120"></label><label>Email address<input name="email" type="email" autocomplete="email" required maxlength="254"></label></div>
        <div class="form-pair"><label>Company / organisation <small>Optional</small><input name="company" autocomplete="organization" maxlength="160"></label>
        <label>Project type<select name="type" required><option value="">Select a type</option><option>3D Product Animation</option><option>Character Animation</option><option>Creative Direction</option><option>3D Visual Art</option><option>Other</option></select></label></div>
        <label>Estimated project budget <small>Optional</small><input name="budget" maxlength="100" placeholder="Your budget or range"></label>
        <label>Project description<textarea name="description" rows="5" required maxlength="5000" placeholder="Tell me about your idea"></textarea></label>
        <button class="primary-button" type="submit" id="submit-contact">Prepare email <span aria-hidden="true">↗</span></button>
        <p id="form-status" class="form-status" role="status">Your email app will open with your enquiry ready to send.</p>
      </form>
    </section>`;
  setupFeatured();
  setupFilters();
  setupContact();
  setupReveals();
}

function setupFeatured() {
  let current = 0;
  document.querySelectorAll('[data-slide]').forEach((button) => button.addEventListener('click', () => {
    current = (current + Number(button.dataset.slide) + featured.length) % featured.length;
    const slide = featured[current];
    const project = projects.find((item) => item.slug === slide.slug);
    const image = document.querySelector('#hero-image');
    image.src = slide.image;
    image.classList.toggle('landscape', slide.layout === 'landscape');
    image.classList.remove('image-enter');
    void image.offsetWidth;
    image.classList.add('image-enter');
    document.querySelector('#featured-title').textContent = project.title;
    document.querySelector('#featured-link').href = '/work/' + slide.slug;
    document.querySelector('#slide-count').textContent = number(current) + ' / ' + String(featured.length).padStart(2, '0');
  }));
}

function setupFilters() {
  const bar = document.querySelector('.filter-bar');
  const grid = document.querySelector('.project-grid');
  bar.innerHTML = categories.map((category, index) => '<button type="button" data-filter="' + category.id + '" aria-pressed="' + (index === 0) + '">' + category.label + '</button>').join('');
  function render(filter) {
    const list = filter === 'all' ? projects : projects.filter((project) => project.category === filter);
    grid.innerHTML = list.map((project) => projectCard(project, projects.indexOf(project))).join('');
    bar.querySelectorAll('button').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
    setupReveals();
  }
  bar.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (button) render(button.dataset.filter);
  });
  render('all');
}

async function setupContact() {
  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');
  const submit = document.querySelector('#submit-contact');
  let connected = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!connected) {
      const subject = 'Project enquiry: ' + data.type;
      const body = ['Name: ' + data.name, 'Email: ' + data.email, 'Organisation: ' + (data.company || '—'), 'Project type: ' + data.type, 'Budget: ' + (data.budget || '—'), '', data.description].join('\n');
      window.location.href = 'mailto:blender.lets@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      status.textContent = 'Email draft prepared. Please send it from your email app.';
      return;
    }
    submit.disabled = true;
    status.textContent = 'Sending your enquiry…';
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!response.ok) throw new Error('Unable to send');
      form.reset();
      status.textContent = 'Your enquiry has been sent. Thank you for getting in touch.';
    } catch {
      status.textContent = 'Your enquiry could not be sent. Please try again or email blender.lets@gmail.com directly.';
    } finally { submit.disabled = false; }
  });
  try {
    const response = await fetch('/api/config');
    if (response.ok) connected = (await response.json()).contactEnabled === true;
  } catch { /* Static hosting can use the email draft flow. */ }
  if (connected) {
    submit.innerHTML = 'Send enquiry <span aria-hidden="true">↗</span>';
    status.textContent = 'Your enquiry will be sent directly to Robert.';
  }
}

function caseStudy(project) {
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];
  document.title = project.title + ' — Robert Kamau';
  document.querySelector('meta[name="description"]').content = project.description;
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:description"]').content = project.description;
  document.querySelector('meta[property="og:image"]').content = project.cover;
  const metadata = [categoryName(project.category), project.year, project.type].filter(Boolean);
  const details = [['Project concept', project.concept], ['Creative direction', project.direction], ['Production process', project.process], ['Technical execution', project.technical], ['Final outcome', project.outcome]].filter(([, value]) => value);
  main.innerHTML = `<article class="case-page">
    <div class="case-intro"><a class="back-link" href="/#work">← Back to selected work</a>
    ${label(number(index), 'Project')}<h1>${escapeHTML(project.title)}</h1>
    <div class="case-meta">${metadata.map((item) => '<span>' + escapeHTML(item) + '</span>').join('')}</div>
    <p>${escapeHTML(project.description)}</p></div>
    <div class="case-hero ${project.fit === 'contain' ? 'image-contain' : ''}"><img src="${project.cover}" alt="${escapeHTML(project.title)} render"></div>
    ${project.video ? '<div class="case-play"><button class="primary-button" data-play="' + project.slug + '">' + play + ' Play animation</button></div>' : ''}
    ${details.length ? '<div class="case-details">' + details.map(([title, value]) => '<section><h2>' + title + '</h2><p>' + escapeHTML(value) + '</p></section>').join('') + '</div>' : ''}
    ${project.images?.length ? '<section class="case-gallery">' + label(' / ', 'Additional renders') + '<div>' + project.images.map((src, i) => '<img loading="lazy" src="' + src + '" alt="' + escapeHTML(project.title) + ' additional render ' + (i + 1) + '">').join('') + '</div></section>' : ''}
    <div class="next-project"><span>Next project</span><a href="/work/${next.slug}">${escapeHTML(next.title)} <span aria-hidden="true">↗</span></a></div>
  </article>`;
}

let observer;
function setupReveals() {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!observer) observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.project-card:not(.reveal-ready), .service-row:not(.reveal-ready), .process-grid article:not(.reveal-ready)').forEach((element) => {
    element.classList.add('reveal-ready');
    observer.observe(element);
  });
}

const path = decodeURIComponent(location.pathname).replace(/\/$/, '') || '/';
if (path === '/') {
  home();
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
} else if (path.startsWith('/work/') && projects.some((project) => project.slug === path.slice(6))) {
  caseStudy(projects.find((project) => project.slug === path.slice(6)));
} else {
  document.title = 'Page not found — Robert Kamau';
  main.innerHTML = '<section class="not-found">' + label('404', 'Page not found') + '<h1>Page <em>not found.</em></h1><p>The page you’re looking for is unavailable.</p><a class="primary-button" href="/">Return home ↗</a></section>';
}
