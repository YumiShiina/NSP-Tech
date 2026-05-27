/* =====================================================
   Team On Air バトラジ - 共通スクリプト
   ===================================================== */

const DATA = {};

async function loadData() {
  if (DATA._loaded) return DATA;
  const [episodes, members, events] = await Promise.all([
    fetch('data/episodes.json').then(r => r.json()),
    fetch('data/members.json').then(r => r.json()),
    fetch('data/events.json').then(r => r.json())
  ]);
  DATA.episodes = episodes;
  DATA.members = members;
  DATA.events = events;
  DATA._loaded = true;
  return DATA;
}

function getMember(id) {
  return (DATA.members || []).find(m => m.id === id);
}

function getEpisode(id) {
  return (DATA.episodes || []).find(e => e.id === id);
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
}

function initials(name) {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] || '') + (parts[1]?.[0] || '');
}

/* ---------- DOM helpers ---------- */
function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v != null) node.setAttribute(k, v);
  }
  for (const c of [].concat(children)) {
    if (c == null) continue;
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

/* ---------- アバター ---------- */
function avatarNode(member, size) {
  const a = el('span', {
    class: 'avatar',
    style: `background:${member?.color || '#FF9382'}` + (size ? `;width:${size}px;height:${size}px;font-size:${Math.round(size*0.36)}px` : '')
  });
  if (member?.photo) {
    const img = new Image();
    img.src = member.photo;
    img.alt = member.name || '';
    img.onerror = () => {
      img.remove();
      a.textContent = initials(member.nameRoman || member.name || '?');
    };
    a.appendChild(img);
  } else {
    a.textContent = initials(member?.nameRoman || member?.name || '?');
  }
  return a;
}

/* ---------- サムネイル ---------- */
function thumbNode(episode) {
  const wrap = el('div', { class: 'ep-card__thumb', style: `background:${episode.thumbnailColor || '#FF9382'}` });
  if (episode.thumbnail) {
    const img = new Image();
    img.src = episode.thumbnail;
    img.alt = episode.title || '';
    img.onerror = () => {
      img.remove();
      wrap.appendChild(el('div', { class: 'ep-card__placeholder' }, `#${String(episode.number).padStart(2,'0')}`));
    };
    wrap.appendChild(img);
  } else {
    wrap.appendChild(el('div', { class: 'ep-card__placeholder' }, `#${String(episode.number).padStart(2,'0')}`));
  }
  wrap.appendChild(el('span', { class: 'ep-card__number' }, `EP. ${String(episode.number).padStart(2,'0')}`));
  if (episode.duration) wrap.appendChild(el('span', { class: 'ep-card__duration' }, episode.duration));
  return wrap;
}

/* ---------- エピソードカード ---------- */
function episodeCard(episode) {
  const card = el('a', { class: 'ep-card', href: `episode.html?id=${episode.id}` });
  card.appendChild(thumbNode(episode));

  const body = el('div', { class: 'ep-card__body' });
  body.appendChild(el('div', { class: 'ep-card__theme' }, episode.theme || ''));
  body.appendChild(el('h3', { class: 'ep-card__title' }, episode.title || ''));

  const meta = el('div', { class: 'ep-card__meta' }, [
    el('time', { datetime: episode.publishedAt }, formatDate(episode.publishedAt))
  ]);
  body.appendChild(meta);

  const guests = el('div', { class: 'ep-card__guests' });
  (episode.guests || []).slice(0, 2).forEach(gid => {
    const m = getMember(gid);
    if (!m) return;
    const chip = el('span', { class: 'guest-chip' }, [
      avatarNode(m),
      document.createTextNode(m.name)
    ]);
    guests.appendChild(chip);
  });
  body.appendChild(guests);

  card.appendChild(body);
  return card;
}

/* ---------- イベントカード ---------- */
function eventCard(event) {
  const card = el('a', { class: 'event-card', href: '#' });
  const cover = el('div', { class: 'event-card__cover', style: `background:${event.coverColor || '#FF9382'}` });
  cover.appendChild(el('div', { class: 'event-card__cover-placeholder' }, event.name?.[0] || 'E'));
  card.appendChild(cover);
  const body = el('div', { class: 'event-card__body' });
  body.appendChild(el('div', { class: 'event-card__date' }, formatDate(event.date)));
  body.appendChild(el('h3', { class: 'event-card__name' }, event.name || ''));
  body.appendChild(el('p', { class: 'event-card__desc' }, event.description || ''));
  card.appendChild(body);
  return card;
}

/* ---------- メンバーミニ ---------- */
function memberMini(member) {
  const card = el('a', { class: 'member-mini', href: '#' }, [
    avatarNode(member, 68),
    el('p', { class: 'member-mini__name' }, member.name),
    el('p', { class: 'member-mini__dept' }, (member.department || '').split('/')[0].trim())
  ]);
  return card;
}

/* ---------- ヘッダーのアクティブナビ ---------- */
function setActiveNav(name) {
  document.querySelectorAll('[data-nav]').forEach(a => {
    a.classList.toggle('is-active', a.dataset.nav === name);
  });
}
