const menu = document.querySelector('.menu-toggle'), nav = document.querySelector('#navigation');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open');
}));
const dialog = document.querySelector('#lightbox'), large = document.querySelector('#large-photo');
const caption = document.querySelector('#photo-caption');
function imagePath(path) {
  if (typeof path !== 'string') return null;
  const clean = path.replace(/^\//, '');
  return /^assets\/[\w/ .%()-]+\.(?:jpe?g|png|webp|avif|gif)$/i.test(clean) && !clean.includes('..') ? clean : null;
}
function setPhoto(el, path) {
  const safe = imagePath(path);
  if (!el || !safe) return false;
  el.classList.add('custom-photo');
  el.style.backgroundImage = 'url("' + encodeURI(safe) + '")';
  return true;
}
function openPhoto(button) {
  large.className = 'photo';
  large.style.backgroundImage = '';
  if (!setPhoto(large, button.dataset.image)) large.classList.add(button.dataset.photo || 'lake');
  const label = button.dataset.caption || button.getAttribute('aria-label').replace(/^View /, '');
  large.setAttribute('aria-label', label); caption.textContent = label;
  dialog.showModal();
}
document.querySelector('#photography').addEventListener('click', e => {
  const button = e.target.closest('button[data-photo], button[data-image]');
  if (button) openPhoto(button);
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
document.querySelector('#year').textContent = new Date().getFullYear();
const make = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
};
async function loadData(path) {
  const response = await fetch(path);
  if (!response.ok) throw Error('Content unavailable');
  return response.json();
}
function applySettings(data) {
  if (typeof data.hero_copy === 'string') document.querySelector('#hero-copy').textContent = data.hero_copy;
  if (typeof data.about_copy === 'string') document.querySelector('#about-copy').textContent = data.about_copy;
  setPhoto(document.querySelector('.left-print .photo'), data.hero_left);
  setPhoto(document.querySelector('.right-print .photo'), data.hero_right);
  setPhoto(document.querySelector('.project[href="#photography"] .photo'), data.photography_cover);
  setPhoto(document.querySelector('.project[href="#film"] .photo'), data.film_cover);
  setPhoto(document.querySelector('.film-print .photo'), data.film_cover);
  const email = typeof data.contact_email === 'string' ? data.contact_email.trim() : '';
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const contact = document.querySelector('#contact-copy');
    const link = make('a', 'contact-email', email); link.href = 'mailto:' + email;
    contact.replaceChildren(document.createTextNode('Get in touch: '), link);
  }
  const covers = [data.hero_left, data.hero_right, data.photography_cover, data.film_cover];
  if (covers.every(p => imagePath(p) && !p.includes('/sample-'))) document.querySelector('#work-preview-note').hidden = true;
}
function renderPhotos(data) {
  const collections = Array.isArray(data.collections) ? data.collections.filter(c => c && Array.isArray(c.photos) && c.photos.some(imagePath)) : [];
  if (!collections.length) return;
  const gallery = document.querySelector('#photo-collections');
  gallery.replaceChildren(); gallery.classList.add('has-collections');
  for (const collection of collections) {
    const section = make('section', 'photo-collection');
    section.append(make('h3', '', collection.title || 'Photography'));
    if (collection.description) section.append(make('p', 'collection-description', collection.description));
    const grid = make('div', 'collection-grid');
    for (const [i, path] of collection.photos.entries()) {
      if (!imagePath(path)) continue;
      const button = make('button', 'photo'); button.type = 'button';
      button.dataset.image = path; button.dataset.caption = (collection.title || 'Photography') + ' — photo ' + (i + 1);
      button.setAttribute('aria-label', 'View ' + button.dataset.caption);
      setPhoto(button, path); grid.append(button);
    }
    section.append(grid); gallery.append(section);
  }
  document.querySelector('#gallery-note').textContent = 'Click any photograph to enlarge.';
}
function videoInfo(raw) {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:') return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    let id;
    if (host === 'youtu.be') id = url.pathname.split('/')[1];
    if (host === 'youtube.com' || host === 'm.youtube.com') id = url.searchParams.get('v') || url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1];
    if (id && /^[\w-]{11}$/.test(id)) return { url: 'https://www.youtube.com/watch?v=' + id, embed: 'https://www.youtube-nocookie.com/embed/' + id };
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/([\w-]+))?\/?$/);
      if (match) {
        const hash = match[2] || url.searchParams.get('h');
        return { url: url.href, embed: 'https://player.vimeo.com/video/' + match[1] + (hash && /^[\w-]+$/.test(hash) ? '?h=' + hash : '') };
      }
    }
    return null;
  } catch { return null; }
}
function renderFilms(data) {
  const projects = Array.isArray(data.projects) ? data.projects.filter(p => p && p.title && videoInfo(p.video_url)) : [];
  if (!projects.length) return;
  const container = document.querySelector('#film-projects');
  const grid = make('div', 'film-project-grid');
  container.replaceChildren(make('h2', '', 'Film projects'), grid);
  for (const project of projects) {
    const info = videoInfo(project.video_url);
    const card = make('article', 'film-project');
    const play = make('button', 'video-link'); play.type = 'button';
    play.setAttribute('aria-label', 'Play ' + project.title);
    const thumb = imagePath(project.thumbnail);
    if (thumb) { const img = make('img'); img.src = thumb; img.alt = ''; img.loading = 'lazy'; play.append(img); }
    else play.classList.add('no-thumb');
    play.append(make('span', '', 'Play video'));
    play.addEventListener('click', () => {
      const frame = make('iframe'); frame.title = project.title;
      frame.src = info.embed; frame.allow = 'fullscreen; picture-in-picture; encrypted-media'; frame.allowFullscreen = true;
      play.replaceWith(frame);
    }, {once:true});
    card.append(play, make('h3', '', project.title));
    if (project.description) card.append(make('p', '', project.description));
    const link = make('a', 'external-link', 'Watch on video platform');
    link.href = info.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; card.append(link);
    grid.append(card);
  }
  container.hidden = false;
}
Promise.allSettled([
  loadData('content/site.json').then(applySettings),
  loadData('content/photography.json').then(renderPhotos),
  loadData('content/films.json').then(renderFilms)
]);
