const menu = document.querySelector('.menu-toggle'), nav = document.querySelector('#navigation');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open);
});
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open');
}
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('click', e => {
  if (menu.getAttribute('aria-expanded') === 'true' && !menu.contains(e.target) && !nav.contains(e.target)) closeMenu();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu(); menu.focus();
  }
});
window.matchMedia('(max-width:820px)').addEventListener('change', closeMenu);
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
  if (el.getAttribute('role') === 'img' && !safe.includes('/sample-')) el.setAttribute('aria-label', el.closest('.film-print, .project[href="film.html"]') ? 'Snow Can Creative film portfolio image' : 'Snow Can Creative portfolio photograph');
  el.style.backgroundImage = 'url("' + encodeURI(safe) + '")';
  return true;
}
function openPhoto(button) {
  large.className = 'photo';
  large.style.backgroundImage = '';
  large.replaceChildren();
  const path = imagePath(button.dataset.image);
  if (path) {const img = document.createElement('img'); img.src=path; img.alt=''; large.append(img); large.classList.add('full-photo');} else large.classList.add(button.dataset.photo || 'lake');
  const label = button.dataset.caption || button.getAttribute('aria-label').replace(/^View /, '');
  large.setAttribute('aria-label', label); caption.textContent = label;
  dialog.showModal();
}
document.querySelector('#photography')?.addEventListener('click', e => {
  const button = e.target.closest('button[data-photo], button[data-image]');
  if (button) openPhoto(button);
});
dialog?.querySelector('.close')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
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
  setPhoto(document.querySelector('.project[href="photography.html"] .photo'), data.photography_cover);
  setPhoto(document.querySelector('.project[href="film.html"] .photo'), data.film_cover);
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
function collectionEntries(data) {
  const rows = Array.isArray(data.collections) ? data.collections : [];
  const used = new Set();
  return rows.filter(c => c && Array.isArray(c.photos) && c.photos.some(imagePath)).map(c => {
    const name = c.title || 'Photography';
    const base = name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'collection';
    let key = base, n=2;
    while (used.has(key)) key = base + '-' + n++;
    used.add(key);
    return {...c, title:name, key, photos:c.photos.filter(imagePath)};
  });
}
function collectionCard(collection, dedicated) {
  const url = (dedicated ? '' : 'photography.html') + '#collection-' + collection.key;
  const link = make('a', 'collection-card');
  link.href = url;
  const print = make('div', 'collection-cover print');
  const photo = make('img');
  photo.src = imagePath(collection.cover) || imagePath(collection.photos[0]); photo.alt = ''; photo.loading = 'lazy';
  print.append(photo); link.append(print, make('h3', '', collection.title));
  if (collection.description) link.append(make('p', 'collection-description', collection.description));
  link.append(make('p', 'collection-count', collection.photos.length + (collection.photos.length === 1 ? ' photograph' : ' photographs')));
  return link;
}
function renderPhotos(data) {
  const collections = collectionEntries(data);
  const gallery = document.querySelector('#photo-collections');
  const note = document.querySelector('#gallery-note');
  const dedicated = document.body.dataset.page === 'photography';
  if (!collections.length) {
    if (dedicated) {gallery.replaceChildren(make('p', '', 'Photography collections will appear here once added.')); note.textContent='';}
    return;
  }
  function display() {
    gallery.replaceChildren();
    gallery.className = 'gallery-grid has-collections';
    const selected = dedicated ? collections.find(c => location.hash === '#collection-' + c.key) : null;
    if (dedicated) {
      const tabs = document.querySelector('#collection-nav');
      tabs.replaceChildren();
      for (const c of [{title:'All collections',key:null},...collections]) {
        const a=make('a','collection-tab',c.title);
        a.href=c.key ? '#collection-'+c.key : '#all';
        if ((selected?.key || null) === c.key) a.setAttribute('aria-current','page');
        tabs.append(a);
      }
      tabs.hidden=false;
    }
    if (!selected) {
      const grid=make('div','collection-card-grid');
      for (const c of collections) grid.append(collectionCard(c,dedicated));
      gallery.append(grid);
      note.textContent='';
      return;
    }
    const section=make('section','photo-collection');
    section.append(make('h2','collection-heading',selected.title));
    if(selected.description) section.append(make('p','collection-description',selected.description));
    const grid=make('div','collection-grid');
    for (const [i,path] of selected.photos.entries()) {
      const button=make('button','photo gallery-photo');button.type='button';
      button.dataset.image=path;
      button.dataset.caption=selected.title+' — photo '+(i+1);
      button.setAttribute('aria-label','View '+button.dataset.caption);
      const img=make('img');img.src=imagePath(path);img.alt='';img.loading='lazy';button.append(img);
      grid.append(button);
    }
    section.append(grid);gallery.append(section);
    note.textContent='Click any photograph to enlarge.';
  }
  display();
  if(dedicated) window.addEventListener('hashchange',display);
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
  const container = document.querySelector('#film-projects');
  if (!container) return;
  const projects = Array.isArray(data.projects) ? data.projects.filter(p => p && typeof p.title === 'string' && p.title.trim() && videoInfo(p.video_url)) : [];
  const filters = document.querySelector('#film-categories');
  const category = p => typeof p.category === 'string' ? p.category.trim() : '';
  const categories = Array.from(new Map(projects.filter(p => category(p)).map(p => [category(p).toLowerCase(), category(p)])).values());
  if (!projects.length) {
    container.replaceChildren(make('p', '', 'Film projects will appear here once added.'));
    return;
  }
  const grid = make('div', 'film-project-grid');
  container.replaceChildren(grid);
  const entries = [];
  for (const project of projects) {
    const info = videoInfo(project.video_url);
    const card = make('article', 'film-project');
    const play = make('button', 'video-link'); play.type = 'button';
    play.setAttribute('aria-label', 'Play ' + project.title);
    const thumb = imagePath(project.thumbnail);
    if (thumb) {
      const img = make('img'); img.src = thumb; img.alt = ''; img.loading = 'lazy';
      img.addEventListener('error', () => { img.remove(); play.classList.add('no-thumb'); }, {once:true});
      play.append(img);
    } else play.classList.add('no-thumb');
    play.append(make('span', '', 'Play video'));
    play.addEventListener('click', () => {
      const frame = make('iframe'); frame.title = project.title;
      const embed = new URL(info.embed);
      embed.searchParams.set('autoplay', '1');
      if (embed.hostname === 'www.youtube-nocookie.com') embed.searchParams.set('playsinline', '1');
      frame.src = embed.href; frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; frame.allowFullscreen = true;
      play.replaceWith(frame);
    });
    card.append(play, make('h2', 'film-project-title', project.title));
    if (category(project)) card.append(make('p', 'film-category', category(project)));
    if (typeof project.description === 'string' && project.description.trim()) card.append(make('p', '', project.description));
    const link = make('a', 'external-link', 'Watch on video platform');
    link.href = info.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; card.append(link);
    grid.append(card);
    entries.push({card, play, category:category(project).toLowerCase()});
  }
  if (filters && categories.length) {
    const options = [{label:'All projects',key:''}, ...categories.map(c => ({label:c,key:c.toLowerCase()}))];
    const buttons = options.map(option => {
      const b = make('button', 'collection-tab', option.label); b.type = 'button';
      b.setAttribute('aria-pressed', String(!option.key));
      b.addEventListener('click', () => {
        for (const [i, button] of buttons.entries()) button.setAttribute('aria-pressed', String(options[i].key === option.key));
        for (const entry of entries) {
          const visible = !option.key || entry.category === option.key;
          entry.card.hidden = !visible;
          // Stop a video when its card is filtered out, and restore the original play control.
          const frame = entry.card.querySelector('iframe');
          if (!visible && frame) frame.replaceWith(entry.play);
        }
      });
      return b;
    });
    filters.replaceChildren(...buttons); filters.hidden = false;
  }
}
const page = document.body.dataset.page;
if (page === 'film') {
  loadData('content/films.json').then(renderFilms).catch(() => {
    document.querySelector('#film-projects').textContent = 'Unable to load film projects. Please refresh and try again.';
  });
} else {
  Promise.allSettled([
    ...(page === 'photography' ? [] : [loadData('content/site.json').then(applySettings)]),
    loadData('content/photography.json').then(renderPhotos).catch(() => {
      if (page === 'photography') document.querySelector('#photo-collections').textContent = 'Unable to load collections. Please refresh and try again.';
    })
  ]);
}
