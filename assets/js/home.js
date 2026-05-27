/* ホーム描画 */
(async function () {
  await loadData();
  setActiveNav('home');

  /* ----- ヒーロー（isHero 優先 / なければ最新） ----- */
  const hero = DATA.episodes.find(e => e.isHero) || DATA.episodes[0];
  if (hero) {
    const guestNames = (hero.guests || []).map(id => getMember(id)?.name).filter(Boolean).join('・');
    const heroEl = document.getElementById('hero');
    heroEl.innerHTML = '';

    const card = el('div', { class: 'hero__card' });

    const thumb = el('div', { class: 'hero__thumb' });
    if (hero.thumbnail) {
      const img = new Image();
      img.src = hero.thumbnail;
      img.alt = hero.title;
      img.onerror = () => { img.remove(); thumb.style.background = `linear-gradient(135deg, ${hero.thumbnailColor || '#FF9382'} 0%, #1F1F28 100%)`; };
      thumb.appendChild(img);
    } else {
      thumb.style.background = `linear-gradient(135deg, ${hero.thumbnailColor || '#FF9382'} 0%, #1F1F28 100%)`;
    }
    card.appendChild(thumb);

    const body = el('div', { class: 'hero__body' });
    body.appendChild(el('span', { class: 'hero__badge' }, 'LATEST EPISODE'));
    body.appendChild(el('h1', { class: 'hero__title' }, hero.title));
    body.appendChild(el('div', { class: 'hero__meta' }, [
      el('span', {}, `EP. ${String(hero.number).padStart(2,'0')}`),
      el('span', {}, formatDate(hero.publishedAt)),
      el('span', {}, hero.duration || ''),
      el('span', {}, guestNames ? `ゲスト：${guestNames}` : '')
    ]));
    body.appendChild(el('p', { class: 'hero__desc' }, hero.description || ''));

    const actions = el('div', { class: 'hero__actions' });
    actions.appendChild(el('a', { class: 'btn-play', href: `episode.html?id=${hero.id}` }, [
      el('span', { class: 'btn-play__icon' }, '▶'),
      document.createTextNode('再生する')
    ]));
    actions.appendChild(el('a', { class: 'btn-ghost', href: 'episodes.html' }, 'すべての回を見る'));
    body.appendChild(actions);

    card.appendChild(body);
    heroEl.appendChild(card);
  }

  /* ----- 人気の配信 ----- */
  const popular = DATA.episodes.filter(e => e.isPopular);
  renderRow('row-popular', popular.length ? popular : DATA.episodes.slice(0, 5));

  /* ----- 新卒・若手 ----- */
  const young = DATA.episodes.filter(e => e.isYoung);
  renderRow('row-young', young.length ? young : DATA.episodes.slice(-3));

  /* ----- イベント ----- */
  const eventsRow = document.getElementById('row-events');
  eventsRow.innerHTML = '';
  (DATA.events || []).forEach(ev => eventsRow.appendChild(eventCard(ev)));

  /* ----- タグから探す ----- */
  const tagSet = new Set();
  DATA.episodes.forEach(e => (e.tags || []).forEach(t => tagSet.add(t)));
  const cloud = document.getElementById('tag-cloud');
  cloud.innerHTML = '';
  [...tagSet].forEach(t => {
    const link = el('a', { class: 'tag', href: `episodes.html?tag=${encodeURIComponent(t)}` }, `#${t}`);
    cloud.appendChild(link);
  });

  /* ----- ゲスト紹介（おまけ：トップに少し出す） ----- */
  const guestRow = document.getElementById('row-guests');
  if (guestRow) {
    guestRow.innerHTML = '';
    DATA.members.slice(0, 6).forEach(m => guestRow.appendChild(memberMini(m)));
  }
})();

function renderRow(id, episodes) {
  const row = document.getElementById(id);
  if (!row) return;
  row.innerHTML = '';
  episodes.forEach(ep => row.appendChild(episodeCard(ep)));
}
