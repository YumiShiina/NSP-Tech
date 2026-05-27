/* 詳細ページ */
(async function () {
  await loadData();
  setActiveNav('episodes');

  const url = new URL(location.href);
  const id = url.searchParams.get('id') || DATA.episodes[0]?.id;
  const ep = getEpisode(id);
  if (!ep) {
    document.getElementById('detail-root').innerHTML = '<div class="empty-state">指定された配信が見つかりませんでした。</div>';
    return;
  }
  document.title = `${ep.title}｜Team On Air バトラジ`;

  /* ----- ヒーロー部分（プレイヤー＆メタ） ----- */
  const heroInner = document.getElementById('detail-hero-inner');

  const back = el('a', { class: 'detail-hero__back', href: 'episodes.html' }, '← 配信一覧に戻る');
  heroInner.appendChild(back);

  const player = el('div', { class: 'player-wrap' });
  if (ep.videoUrl) {
    const isYoutube = /youtube\.com|youtu\.be/.test(ep.videoUrl);
    if (isYoutube) {
      player.appendChild(el('iframe', {
        src: ep.videoUrl,
        title: ep.title,
        allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
        allowfullscreen: ''
      }));
    } else if (/\.mp4($|\?)/.test(ep.videoUrl)) {
      player.appendChild(el('video', { src: ep.videoUrl, controls: '' }));
    } else {
      // Teams / Stream など埋め込み不可の場合のフォールバック
      player.appendChild(el('iframe', { src: ep.videoUrl, title: ep.title, allowfullscreen: '' }));
    }
  } else {
    const ph = el('div', { class: 'player-placeholder' }, [
      el('div', { class: 'player-placeholder__icon' }, '▶'),
      el('p', {}, '動画URLが未設定です。data/episodes.json の videoUrl に Teams や Stream のリンクを設定してください。')
    ]);
    player.appendChild(ph);
  }
  heroInner.appendChild(player);

  const metaRow = el('div', { class: 'detail-hero__meta' }, [
    el('span', { class: 'detail-hero__number' }, `EP. ${String(ep.number).padStart(2,'0')}`),
    el('span', { class: 'detail-hero__theme' }, ep.theme || '')
  ]);
  heroInner.appendChild(metaRow);

  heroInner.appendChild(el('h1', { class: 'detail-hero__title' }, ep.title));

  const guestNames = (ep.guests || []).map(id => getMember(id)?.name).filter(Boolean).join('・');
  const sub = el('div', { class: 'detail-hero__sub' }, [
    el('span', {}, `公開日：${formatDate(ep.publishedAt)}`),
    el('span', {}, `収録時間：${ep.duration || '—'}`),
    el('span', {}, guestNames ? `ゲスト：${guestNames}` : '')
  ]);
  heroInner.appendChild(sub);

  if (ep.tags && ep.tags.length) {
    const tags = el('div', { class: 'detail-hero__tags' });
    ep.tags.forEach(t => tags.appendChild(el('a', { class: 'tag', href: `episodes.html?tag=${encodeURIComponent(t)}` }, `#${t}`)));
    heroInner.appendChild(tags);
  }

  /* ----- 本文 ----- */
  const main = document.getElementById('detail-main');

  // 今回のトーク内容
  const descBlock = el('div', { class: 'detail-block' }, [
    el('h3', {}, '今回のトーク内容'),
    el('p', {}, ep.description || '')
  ]);
  main.appendChild(descBlock);

  // チャプター
  if (ep.chapters && ep.chapters.length) {
    const ul = el('ul', { class: 'chapters' });
    ep.chapters.forEach(c => {
      ul.appendChild(el('li', {}, [
        el('time', {}, c.time),
        el('span', {}, c.title)
      ]));
    });
    main.appendChild(el('div', { class: 'detail-block' }, [
      el('h3', {}, 'チャプター'),
      ul
    ]));
  }

  // オフショット（仮：空ならスキップ）
  if (ep.offshots && ep.offshots.length) {
    const grid = el('div', { style: 'display:grid; grid-template-columns:repeat(auto-fill,minmax(140px,1fr)); gap:10px;' });
    ep.offshots.forEach(src => {
      const w = el('div', { style: 'aspect-ratio:1/1; border-radius:12px; background:#FFE7E1; overflow:hidden;' });
      const img = new Image(); img.src = src; img.alt = ''; img.style.cssText = 'width:100%;height:100%;object-fit:cover;';
      img.onerror = () => img.remove();
      w.appendChild(img);
      grid.appendChild(w);
    });
    main.appendChild(el('div', { class: 'detail-block' }, [
      el('h3', {}, '収録オフショット'),
      grid
    ]));
  }

  /* ----- サイドバー ----- */
  const aside = document.getElementById('detail-aside');

  // ゲスト情報
  const guestBlock = el('div', { class: 'detail-block' });
  guestBlock.appendChild(el('h3', {}, 'ゲスト'));
  const guestList = el('div', { class: 'guest-list' });
  (ep.guests || []).forEach(gid => {
    const m = getMember(gid);
    if (!m) return;
    const row = el('div', { class: 'guest-row' }, [
      avatarNode(m, 48),
      el('div', {}, [
        el('p', { class: 'guest-row__name' }, m.name),
        el('p', { class: 'guest-row__dept' }, m.department || '')
      ])
    ]);
    guestList.appendChild(row);
    if (m.bio) {
      guestList.appendChild(el('p', { style: 'font-size:12px;color:var(--color-text-sub);margin:0 0 4px;line-height:1.7;' }, `「${m.bio}」`));
    }
  });
  guestBlock.appendChild(guestList);
  aside.appendChild(guestBlock);

  // 関連回
  const related = DATA.episodes
    .filter(e => e.id !== ep.id && (e.tags || []).some(t => (ep.tags || []).includes(t)))
    .slice(0, 4);
  if (related.length) {
    const relWrap = el('div', { class: 'detail-block' });
    relWrap.appendChild(el('h3', {}, '関連する回'));
    const list = el('div', { class: 'related-list' });
    related.forEach(r => {
      const item = el('a', { class: 'related-item', href: `episode.html?id=${r.id}` });
      const thumb = el('div', { class: 'related-item__thumb', style: `background:${r.thumbnailColor || '#FF9382'}` });
      if (r.thumbnail) {
        const img = new Image(); img.src = r.thumbnail; img.alt = r.title;
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;';
        img.onerror = () => img.remove();
        thumb.appendChild(img);
      }
      item.appendChild(thumb);
      item.appendChild(el('div', { class: 'related-item__body' }, [
        el('p', { class: 'related-item__title' }, r.title),
        el('p', { class: 'related-item__meta' }, `EP. ${String(r.number).padStart(2,'0')} ・ ${formatDate(r.publishedAt)}`)
      ]));
      list.appendChild(item);
    });
    relWrap.appendChild(list);
    aside.appendChild(relWrap);
  }
})();
