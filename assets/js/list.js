/* 一覧ページ */
(async function () {
  await loadData();
  setActiveNav('episodes');

  const grid = document.getElementById('ep-grid');
  const searchInput = document.getElementById('search');
  const tagsWrap = document.getElementById('filter-tags');
  const countEl = document.getElementById('result-count');

  /* タグ一覧を生成 */
  const tagSet = new Set();
  DATA.episodes.forEach(e => (e.tags || []).forEach(t => tagSet.add(t)));
  const allTags = [...tagSet];

  let state = {
    keyword: '',
    tag: null
  };

  /* URLパラメータの初期反映 */
  const url = new URL(location.href);
  if (url.searchParams.get('tag')) {
    state.tag = url.searchParams.get('tag');
  }

  /* タグチップ描画 */
  function renderTags() {
    tagsWrap.innerHTML = '';
    const all = el('span', {
      class: 'tag' + (state.tag === null ? ' is-active' : ''),
      onclick: () => { state.tag = null; render(); }
    }, 'すべて');
    tagsWrap.appendChild(all);
    allTags.forEach(t => {
      const chip = el('span', {
        class: 'tag' + (state.tag === t ? ' is-active' : ''),
        onclick: () => { state.tag = (state.tag === t ? null : t); render(); }
      }, `#${t}`);
      tagsWrap.appendChild(chip);
    });
  }

  /* 検索フィルタ */
  function filtered() {
    const kw = state.keyword.trim().toLowerCase();
    return DATA.episodes.filter(e => {
      if (state.tag && !(e.tags || []).includes(state.tag)) return false;
      if (!kw) return true;
      const guestNames = (e.guests || []).map(id => getMember(id)?.name || '').join(' ');
      const hay = [e.title, e.theme, e.description, guestNames, (e.tags || []).join(' ')].join(' ').toLowerCase();
      return hay.includes(kw);
    });
  }

  function render() {
    renderTags();
    const list = filtered();
    countEl.textContent = `${list.length}件の配信`;
    grid.innerHTML = '';
    if (!list.length) {
      grid.appendChild(el('div', { class: 'empty-state' }, '該当する配信が見つかりませんでした。'));
      return;
    }
    list.forEach(ep => grid.appendChild(episodeCard(ep)));
  }

  searchInput.addEventListener('input', (e) => {
    state.keyword = e.target.value;
    render();
  });

  render();
})();
