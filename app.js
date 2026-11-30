/* 내 웹앱 — 앱 런처
 * 만든 순서대로 23개 웹앱을 모아 두고, 즐겨찾기·검색·필터·폰 이사 체크를 담당한다.
 * 기록은 이 폰(localStorage)에만 저장한다. 외부로 보내는 요청은 없다.
 */
(function () {
  'use strict';

  var KEY = 'my-apps.v1';
  var BASE_N = 23;

  var SEED = [
    { id: 'lcs-family-lab', n: 1, name: 'LCS LAB 가정사역', url: 'https://bswjys.github.io/lcs-family-lab/', cat: '기타', store: 'web', date: '2026-11-21', emoji: '🏡', desc: '가정사역·부흥회·상담 안내 홈페이지' },
    { id: 'study-planner', n: 2, name: '장신대 공부 플래너', url: 'https://bswjys.github.io/study-planner/', cat: '공부/신앙', store: 'phone', date: '2026-11-22', emoji: '🗓️', desc: '성경 읽기·과목별 공부 시간과 일정 기록' },
    { id: 'bible-reading', n: 3, name: '성경 1년 통독', url: 'https://bswjys.github.io/bible-reading/', cat: '공부/신앙', store: 'phone', date: '2026-11-22', emoji: '📖', desc: '365일 성경 통독 진도와 체크' },
    { id: 'baby-feeding', n: 4, name: '수유 기록', url: 'https://bswjys.github.io/baby-feeding/', cat: '가족/육아', store: 'share', date: '2026-11-24', emoji: '🍼', desc: '수유 시간·용량 기록 및 부부 실시간 공유' },
    { id: 'bible-typing', n: 5, name: '성경 타자', url: 'https://bswjys.github.io/bible-typing/', cat: '공부/신앙', store: 'share', date: '2026-11-24', emoji: '⌨️', desc: '장모님과 함께 쓰는 성경 필사·꽃 도장·순위' },
    { id: 'harang-math', n: 6, name: '공부하랑핑', url: 'https://bswjys.github.io/harang-math/', cat: '가족/육아', store: 'phone', date: '2026-11-24', emoji: '✏️', desc: '하랑이 수학·받아쓰기·영어 학습과 감 보상' },
    { id: 'couple-love', n: 7, name: '하트노트', url: 'https://bswjys.github.io/couple-love/', cat: '가족/육아', store: 'share', date: '2026-11-25', emoji: '💗', desc: '부부 사랑 기록과 달력·통계 공유' },
    { id: 'daily-todo', n: 8, name: '데일리 투두', url: 'https://bswjys.github.io/daily-todo/', cat: '생활/가계', store: 'phone', date: '2026-11-25', emoji: '✅', desc: '매일 생활 루틴과 오늘 할 일 체크' },
    { id: 'place-diary', n: 9, name: '오늘의 발자국', url: 'https://bswjys.github.io/place-diary/', cat: '생활/가계', store: 'phone', date: '2026-11-25', emoji: '👣', desc: '달력에 집·외출 장소와 사진 다이어리' },
    { id: 'bbung-note', n: 10, name: '뿡뿡이 기록', url: 'https://bswjys.github.io/bbung-note/', cat: '가족/육아', store: 'share', date: '2026-11-26', emoji: '💨', desc: '가족 4명 음식·장건강 4단계 기록' },
    { id: 'my-things', n: 11, name: '내 물건', url: 'https://bswjys.github.io/my-things/', cat: '생활/가계', store: 'phone', date: '2026-11-26', emoji: '📦', desc: '가전·물건 구매일·가격·보증기간 D-day 관리' },
    { id: 'hospital-note', n: 12, name: '병원노트', url: 'https://bswjys.github.io/hospital-note/', cat: '생활/가계', store: 'phone', date: '2026-11-26', emoji: '🏥', desc: '연간 결제권 잔액과 병원·약국 진료비 기록' },
    { id: 'fuel-diary', n: 13, name: '주유일기', url: 'https://bswjys.github.io/fuel-diary/', cat: '생활/가계', store: 'phone', date: '2026-11-27', emoji: '⛽', desc: '520d·콜레오스 주유 시세와 정비 항목 기록' },
    { id: 'qx9-note', n: 14, name: 'QX 노트', url: 'https://bswjys.github.io/qx9-note/', cat: '공부/신앙', store: 'phone', date: '2026-11-28', emoji: '📝', desc: '개인 학습 노트 (검색 차단 적용, 중립 표기 유지)' },
    { id: 'coupon-box', n: 15, name: '쿠폰함', url: 'https://bswjys.github.io/coupon-box/', cat: '생활/가계', store: 'phone', date: '2026-11-28', emoji: '🎟️', desc: '기프티콘·쿠폰 만료일 D-day 및 바코드 모음' },
    { id: 'receipt-box', n: 16, name: '영수증함', url: 'https://bswjys.github.io/receipt-box/', cat: '생활/가계', store: 'phone', date: '2026-11-28', emoji: '🧾', desc: '영수증 사진 자동 크롭 보관·지출 모음' },
    { id: 'baby-med', n: 17, name: '우리 아기 약·병원', url: 'https://bswjys.github.io/baby-med/', cat: '가족/육아', store: 'share', date: '2026-11-28', emoji: '💊', desc: '아기 약 복용·병원 방문·처방전 기록 공유' },
    { id: 'fixed-cost', n: 18, name: '고정비용 가계부', url: 'https://bswjys.github.io/fixed-cost/', cat: '생활/가계', store: 'phone', date: '2026-11-28', emoji: '💳', desc: '이자·렌탈·통신·보험·할부 월 고정지출 관리' },
    { id: 'days-left', n: 19, name: '남은날수', url: 'https://bswjys.github.io/days-left/', cat: '생활/가계', store: 'phone', date: '2026-11-29', emoji: '⏳', desc: '세탁물·택배·시험·기념일 D-day 관리' },
    { id: 'gift-book', n: 20, name: '경조사 장부', url: 'https://bswjys.github.io/gift-book/', cat: '생활/가계', store: 'phone', date: '2026-11-29', emoji: '📒', desc: '주고받은 경조사비·사람별 정산·답례 관리' },
    { id: 'lcs-minutes', n: 21, name: 'LCS LAB 회의록', url: 'https://bswjys.github.io/lcs-minutes/', cat: '기타', store: 'share', date: '2026-11-29', emoji: '📝', desc: '두 디렉터가 함께 쓰는 회의록·결정·할 일' },
    { id: 'people-note', n: 22, name: '사람노트', url: 'https://bswjys.github.io/people-note/', cat: '생활/가계', store: 'phone', date: '2026-11-30', emoji: '👥', desc: '생일 D-day·안부 주기·마지막 만남·경조사·선물 타임라인' },
    { id: 'pickle-office', n: 23, name: '암훼리카노 비서실', url: 'https://bswjys.github.io/pickle-office/', cat: '기타', store: 'web', date: '2026-11-30', emoji: '💜', desc: '일정·할 일·배송·내 앱을 한 장에 모은 비서실 대시보드' }
  ].map(function (a) {
    a.custom = false;
    return a;
  });

  var CAT_CLASS = { '가족/육아': 'cat-family', '생활/가계': 'cat-life', '공부/신앙': 'cat-faith', '기타': 'cat-etc' };
  var STORE_LABEL = { share: '☁️ 실시간 공유', phone: '📱 내 폰 저장', web: '🌐 홈페이지' };
  var STORE_SHORT = { share: '공유', phone: '폰 저장', web: '홈페이지' };

  var CHIPS = [
    { id: 'all', label: '전체', match: function () { return true; } },
    { id: 'fav', label: '⭐ 즐겨찾기', match: function (a, s) { return s.fav.indexOf(a.id) >= 0; } },
    { id: 'share', label: '☁️ 실시간 공유', match: function (a) { return a.store === 'share'; } },
    { id: 'phone', label: '📱 내 폰 저장', match: function (a) { return a.store === 'phone'; } },
    { id: 'cat-family', label: '가족/육아', match: function (a) { return a.cat === '가족/육아'; } },
    { id: 'cat-life', label: '생활/가계', match: function (a) { return a.cat === '생활/가계'; } },
    { id: 'cat-faith', label: '공부/신앙', match: function (a) { return a.cat === '공부/신앙'; } }
  ];

  var state = {
    fav: [],
    hidden: [],
    custom: [],
    guide: {},
    query: '',
    filter: 'all',
    sort: 'asc'
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function dateShort(iso) {
    var p = String(iso).split('-');
    return p.length === 3 ? p[1] + '.' + p[2] : iso;
  }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function normUrl(u) {
    var s = String(u || '').trim();
    if (!s) return '';
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s)) s = 'https://' + s;
    return s;
  }

  function urlKey(u) {
    return String(u || '').trim().replace(/\/+$/, '').toLowerCase();
  }

  // ── 저장 ────────────────────────────────────────────
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        v: 1,
        fav: state.fav,
        hidden: state.hidden,
        custom: state.custom,
        guide: state.guide
      }));
    } catch (e) { /* 저장 공간이 없으면 조용히 넘어간다 */ }
  }

  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw) return;
    var d;
    try { d = JSON.parse(raw); } catch (e) { return; }
    if (!d || typeof d !== 'object') return;
    if (Array.isArray(d.fav)) state.fav = d.fav.filter(function (x) { return typeof x === 'string'; });
    if (Array.isArray(d.hidden)) state.hidden = d.hidden.filter(function (x) { return typeof x === 'string'; });
    if (Array.isArray(d.custom)) {
      state.custom = d.custom.filter(function (a) {
        return a && typeof a.id === 'string' && typeof a.name === 'string' && typeof a.url === 'string';
      }).map(function (a) {
        return {
          id: a.id,
          n: Number(a.n) || 0,
          name: a.name,
          url: a.url,
          cat: a.cat || '기타',
          store: a.store || 'phone',
          date: a.date || todayISO(),
          desc: a.desc || '',
          emoji: a.emoji || '',
          custom: true
        };
      });
    }
    if (d.guide && typeof d.guide === 'object') {
      var g = {};
      Object.keys(d.guide).forEach(function (k) { if (d.guide[k]) g[k] = true; });
      state.guide = g;
    }
  }

  // ── 목록 ────────────────────────────────────────────
  function allApps() { return SEED.concat(state.custom); }

  function appById(id) {
    var list = allApps();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function visibleApps() {
    return allApps().filter(function (a) { return state.hidden.indexOf(a.id) < 0; });
  }

  function chipById(id) {
    for (var i = 0; i < CHIPS.length; i++) if (CHIPS[i].id === id) return CHIPS[i];
    return CHIPS[0];
  }

  function filteredApps() {
    var q = state.query.trim().toLowerCase();
    var chip = chipById(state.filter);
    var list = visibleApps().filter(function (a) { return chip.match(a, state); });
    if (q) {
      list = list.filter(function (a) {
        return (a.name + ' ' + a.desc + ' ' + a.cat).toLowerCase().indexOf(q) >= 0;
      });
    }
    list.sort(function (a, b) {
      return state.sort === 'asc' ? a.n - b.n : b.n - a.n;
    });
    return list;
  }

  // ── 그리기 ──────────────────────────────────────────
  function renderAll() {
    renderChips();
    renderSummary();
    renderList();
    renderGuide();
    renderHiddenBox();
  }

  function renderSummary() {
    var vis = visibleApps();
    var favN = vis.filter(function (a) { return state.fav.indexOf(a.id) >= 0; }).length;
    var shareN = vis.filter(function (a) { return a.store === 'share'; }).length;
    var phoneN = vis.filter(function (a) { return a.store === 'phone'; }).length;

    $('#sumTotal').textContent = vis.length;
    $('#footCount').textContent = vis.length;
    $('#sumCounts').innerHTML =
      '<span class="count fav"><b>' + favN + '</b> 즐겨찾기</span>' +
      '<span class="count">☁️ 공유 <b>' + shareN + '</b></span>' +
      '<span class="count">📱 폰 저장 <b>' + phoneN + '</b></span>';

    var checked = vis.filter(function (a) { return !!state.guide[a.id]; }).length;
    $('#guideProgress').textContent = checked + '/' + vis.length;
    $('#guideCaption').textContent = checked === 0
      ? '새 폰에서도 그대로 쓰기'
      : (checked === vis.length ? '모두 준비됐어요 🎉' : checked + '개 준비 완료');
  }

  function renderChips() {
    var box = $('#filterChips');
    var vis = visibleApps();
    box.innerHTML = CHIPS.map(function (c) {
      var n = vis.filter(function (a) { return c.match(a, state); }).length;
      var on = state.filter === c.id;
      return '<button type="button" class="chip' + (on ? ' is-on' : '') + '" data-chip="' + c.id + '" aria-pressed="' + on + '">' +
        esc(c.label) + '<span class="chip-n">' + n + '</span></button>';
    }).join('');
  }

  function badgeHtml(store) {
    return '<span class="badge ' + store + '">' + STORE_LABEL[store] + '</span>';
  }

  function cardHtml(a) {
    var catClass = CAT_CLASS[a.cat] || 'cat-etc';
    var icon = a.emoji
      ? '<span class="app-icon-emoji" aria-hidden="true">' + esc(a.emoji) + '</span>'
      : '<span class="app-initial" aria-hidden="true">' + esc(a.name.slice(0, 1)) + '</span>';
    var starred = state.fav.indexOf(a.id) >= 0;
    return '' +
      '<article class="card app-card" data-id="' + esc(a.id) + '" data-n="' + a.n + '">' +
        '<div class="app-top">' +
          '<span class="app-icon ' + catClass + '">' + icon + '</span>' +
          '<div class="app-text">' +
            '<h2 class="app-name">' + esc(a.name) +
              (a.custom ? '<span class="custom-dot">내가 추가</span>' : '') +
            '</h2>' +
            '<p class="app-desc">' + esc(a.desc) + '</p>' +
          '</div>' +
          '<button type="button" class="star' + (starred ? ' is-on' : '') + '" data-act="star" data-id="' + esc(a.id) + '"' +
            ' aria-pressed="' + starred + '" aria-label="' + esc(a.name) + ' 즐겨찾기">' +
            '<span class="star-glyph" aria-hidden="true">' + (starred ? '★' : '☆') + '</span>' +
          '</button>' +
        '</div>' +
        '<div class="app-foot">' +
          '<span class="app-num">#' + pad2(a.n) + '</span>' +
          '<span class="app-dot" aria-hidden="true"></span>' +
          '<span class="app-date">' + esc(dateShort(a.date)) + '</span>' +
          badgeHtml(a.store) +
          '<button type="button" class="card-more" data-act="more" data-id="' + esc(a.id) + '" aria-label="' + esc(a.name) + ' 관리">⋯</button>' +
          '<a class="open-btn" href="' + esc(a.url) + '" target="_blank" rel="noopener" data-act="open" data-id="' + esc(a.id) + '">열기' +
            '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">' +
              '<path d="M8 5.5h10.5V16M18.5 5.5L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
            '</svg>' +
          '</a>' +
        '</div>' +
      '</article>';
  }

  function renderList() {
    var list = filteredApps();
    var grid = $('#grid');
    grid.innerHTML = list.map(cardHtml).join('');

    var empty = $('#empty');
    var totalVis = visibleApps().length;
    if (!list.length) {
      empty.hidden = false;
      $('#emptyDesc').textContent = totalVis === 0
        ? '숨긴 앱을 되돌리거나 새 앱을 추가해 보세요.'
        : (state.query.trim()
          ? '‘' + state.query.trim() + '’로는 못 찾았어요. 다른 말로 검색해 보세요.'
          : '이 필터에 해당하는 앱이 없어요.');
      $('#emptyReset').textContent = totalVis === 0 ? '앱 추가하기' : '전체 보기';
    } else {
      empty.hidden = true;
    }

    var line = $('#resultLine');
    if (state.query.trim()) {
      line.innerHTML = '‘<b>' + esc(state.query.trim()) + '</b>’ <b>' + list.length + '</b>개';
    } else if (state.filter === 'all') {
      line.innerHTML = '전체 <b>' + list.length + '</b>개';
    } else {
      line.innerHTML = esc(chipById(state.filter).label) + ' <b>' + list.length + '</b>개';
    }
  }

  function guideItemHtml(a) {
    var done = !!state.guide[a.id];
    var meta = a.store === 'share' ? ('방 코드로 복구 · #' + pad2(a.n))
      : a.store === 'phone' ? ('백업 파일로 복구 · #' + pad2(a.n))
        : ('주소만 있으면 됨 · #' + pad2(a.n));
    return '<li class="check-item' + (done ? ' is-done' : '') + '" data-guide-id="' + esc(a.id) + '">' +
      '<button type="button" class="check-box" role="checkbox" aria-checked="' + done + '"' +
        ' aria-label="' + esc(a.name) + ' 준비 완료" data-act="check" data-id="' + esc(a.id) + '">✓</button>' +
      '<span class="ci-text"><span class="ci-name">' + esc(a.name) + '</span>' +
        '<span class="ci-meta">' + esc(meta) + '</span></span>' +
      '<a class="ci-open" href="' + esc(a.url) + '" target="_blank" rel="noopener">열기</a>' +
    '</li>';
  }

  function renderGuide() {
    var vis = visibleApps();
    var groups = { share: [], phone: [], web: [] };
    vis.forEach(function (a) { (groups[a.store] || groups.web).push(a); });
    Object.keys(groups).forEach(function (k) {
      groups[k].sort(function (a, b) { return a.n - b.n; });
    });

    $('#guideShareList').innerHTML = groups.share.map(guideItemHtml).join('');
    $('#guidePhoneList').innerHTML = groups.phone.map(guideItemHtml).join('');
    $('#guideWebList').innerHTML = groups.web.map(guideItemHtml).join('');
    $('#guideWebSection').hidden = groups.web.length === 0;

    $('#stepShareCount').textContent = groups.share.length;
    $('#stepPhoneCount').textContent = groups.phone.length;

    function status(list, el) {
      var done = list.filter(function (a) { return !!state.guide[a.id]; }).length;
      var node = $(el);
      node.textContent = done + '/' + list.length;
      node.classList.toggle('is-done', list.length > 0 && done === list.length);
      return done;
    }
    var d1 = status(groups.share, '#guideShareStatus');
    var d2 = status(groups.phone, '#guidePhoneStatus');
    var d3 = status(groups.web, '#guideWebStatus');

    var total = vis.length;
    var doneAll = d1 + d2 + d3;
    $('#guideCount').textContent = doneAll + ' / ' + total;
    var pct = total ? Math.round(doneAll / total * 100) : 0;
    $('#guideBarFill').style.width = pct + '%';
    var bar = $('#guideBar');
    bar.setAttribute('aria-valuenow', String(pct));

    renderSummary();
  }

  function renderHiddenBox() {
    var hidden = allApps().filter(function (a) { return state.hidden.indexOf(a.id) >= 0; })
      .sort(function (a, b) { return a.n - b.n; });
    $('#hiddenCount').textContent = hidden.length + '개';
    var box = $('#hiddenBox');
    box.innerHTML = hidden.length
      ? hidden.map(function (a) {
        return '<li class="hidden-row"><span class="hr-name">#' + pad2(a.n) + ' ' + esc(a.name) + '</span>' +
          '<button type="button" class="btn-soft" data-act="unhide" data-id="' + esc(a.id) + '">되돌리기</button></li>';
      }).join('')
      : '<li class="hidden-empty">숨긴 앱이 없어요.</li>';
  }

  // ── 시트 열고 닫기 ──────────────────────────────────
  var sheetScroll = null;

  function openSheet(name) {
    var wrap = document.getElementById(name + 'Sheet');
    if (!wrap) return;
    if (!document.body.classList.contains('modal-open')) {
      sheetScroll = window.scrollY || window.pageYOffset || 0;
      document.body.style.top = (-sheetScroll) + 'px';
      document.body.classList.add('modal-open');
    }
    wrap.setAttribute('aria-hidden', 'false');
    wrap.classList.add('is-open');
    var focusTarget = wrap.querySelector('.sheet-close');
    if (focusTarget) setTimeout(function () { try { focusTarget.focus({ preventScroll: true }); } catch (e) { } }, 60);
  }

  function closeSheet(name) {
    var wrap = document.getElementById(name + 'Sheet');
    if (wrap) {
      wrap.classList.remove('is-open');
      wrap.setAttribute('aria-hidden', 'true');
    }
    var open = $$('.sheet-wrap.is-open').filter(function (w) { return w !== wrap; });
    if (open.length) return;
    document.body.classList.remove('modal-open');
    document.body.style.top = '';
    if (sheetScroll != null) {
      window.scrollTo(0, sheetScroll);
      sheetScroll = null;
    }
  }

  function closeAllSheets() {
    $$('.sheet-wrap.is-open').forEach(function (w) { w.classList.remove('is-open'); w.setAttribute('aria-hidden', 'true'); });
    document.body.classList.remove('modal-open');
    document.body.style.top = '';
    if (sheetScroll != null) { window.scrollTo(0, sheetScroll); sheetScroll = null; }
  }

  // ── 토스트 ──────────────────────────────────────────
  var toastTimer = null;
  var toastActionHandler = null;

  function showToast(text, opt) {
    opt = opt || {};
    var box = $('#toast');
    $('#toastText').textContent = text;
    var act = $('#toastAction');
    toastActionHandler = null;
    if (opt.actionLabel && typeof opt.onAction === 'function') {
      act.hidden = false;
      act.textContent = opt.actionLabel;
      toastActionHandler = opt.onAction;
    } else {
      act.hidden = true;
    }
    box.hidden = false;
    requestAnimationFrame(function () { box.classList.add('is-show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      box.classList.remove('is-show');
      setTimeout(function () { box.hidden = true; }, 240);
      toastActionHandler = null;
    }, opt.ms || 2600);
  }

  function hideToast() {
    var box = $('#toast');
    box.classList.remove('is-show');
    setTimeout(function () { box.hidden = true; }, 240);
  }

  // ── 즐겨찾기 ────────────────────────────────────────
  function toggleFav(id, silent) {
    var i = state.fav.indexOf(id);
    var on = i < 0;
    if (on) state.fav.push(id); else state.fav.splice(i, 1);
    save();
    var btn = $('.star[data-id="' + id + '"]');
    if (btn) {
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', String(on));
      var glyph = btn.querySelector('.star-glyph');
      if (glyph) glyph.textContent = on ? '★' : '☆';
    }
    renderSummary();
    renderChips();
    if (!silent) {
      var app = appById(id);
      showToast(on ? '⭐ ' + (app ? app.name : '앱') + ' 즐겨찾기에 담았어요' : '즐겨찾기에서 뺐어요');
    }
    if (state.filter === 'fav') renderList();
    return on;
  }

  // ── 카드 관리 시트 ──────────────────────────────────
  var cardTargetId = null;

  function openCardSheet(id) {
    var a = appById(id);
    if (!a) return;
    cardTargetId = id;
    $('#cardTitle').textContent = a.name;
    $('#cardSub').textContent = '#' + pad2(a.n) + ' · ' + STORE_SHORT[a.store] + ' · ' + dateShort(a.date);
    var starred = state.fav.indexOf(id) >= 0;
    var rows = [
      '<li><button type="button" class="menu-row" data-act="sheet-star"><span class="menu-icon" aria-hidden="true">' +
        (starred ? '★' : '☆') + '</span><span class="menu-text"><strong>' +
        (starred ? '즐겨찾기 해제' : '즐겨찾기 추가') + '</strong><small>맨 위 ⭐ 즐겨찾기에서 모아 봐요</small></span>' +
        '<span class="menu-arrow" aria-hidden="true">›</span></button></li>',
      '<li><button type="button" class="menu-row" data-act="sheet-copy"><span class="menu-icon" aria-hidden="true">🔗</span>' +
        '<span class="menu-text"><strong>주소 복사</strong><small>' + esc(a.url) + '</small></span>' +
        '<span class="menu-arrow" aria-hidden="true">›</span></button></li>',
      '<li><button type="button" class="menu-row" data-act="sheet-hide"><span class="menu-icon" aria-hidden="true">🙈</span>' +
        '<span class="menu-text"><strong>목록에서 숨기기</strong><small>⋯ 메뉴의 숨긴 앱에서 되돌릴 수 있어요</small></span>' +
        '<span class="menu-arrow" aria-hidden="true">›</span></button></li>'
    ];
    if (a.custom) {
      rows.push('<li><button type="button" class="menu-row danger" data-act="sheet-delete">' +
        '<span class="menu-icon" aria-hidden="true">🗑️</span><span class="menu-text"><strong>삭제</strong>' +
        '<small>직접 추가한 앱이라 완전히 지워요</small></span><span class="menu-arrow" aria-hidden="true">›</span></button></li>');
    }
    $('#cardMenu').innerHTML = rows.join('');
    openSheet('card');
  }

  function hideApp(id) {
    if (state.hidden.indexOf(id) < 0) state.hidden.push(id);
    save();
    renderAll();
    var a = appById(id);
    showToast('🙈 ' + (a ? a.name : '앱') + '을(를) 숨겼어요', {
      actionLabel: '되돌리기',
      onAction: function () { unhideApp(id); hideToast(); },
      ms: 4200
    });
  }

  function unhideApp(id) {
    var i = state.hidden.indexOf(id);
    if (i >= 0) state.hidden.splice(i, 1);
    save();
    renderAll();
    var a = appById(id);
    showToast((a ? a.name : '앱') + '을(를) 다시 보이게 했어요');
  }

  function deleteCustom(id) {
    var a = appById(id);
    if (!a || !a.custom) return;
    state.custom = state.custom.filter(function (x) { return x.id !== id; });
    state.fav = state.fav.filter(function (x) { return x !== id; });
    state.hidden = state.hidden.filter(function (x) { return x !== id; });
    delete state.guide[id];
    save();
    renderAll();
    showToast('🗑️ ' + a.name + '을(를) 지웠어요');
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('주소를 복사했어요');
      }).catch(function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    showToast(ok ? '주소를 복사했어요' : '주소: ' + text, { ms: 3600 });
  }

  // ── 앱 추가 ─────────────────────────────────────────
  function openAdd() {
    $('#addForm').reset();
    $('#addError').hidden = true;
    $('#addCat').value = '생활/가계';
    $('#addStore').value = 'phone';
    openSheet('add');
    setTimeout(function () { try { $('#addName').focus({ preventScroll: true }); } catch (e) { } }, 320);
  }

  function showAddError(msg) {
    var el = $('#addError');
    el.textContent = msg;
    el.hidden = false;
  }

  function submitAdd(e) {
    if (e) e.preventDefault();
    var name = $('#addName').value.trim();
    var rawUrl = $('#addUrl').value.trim();
    var desc = $('#addDesc').value.trim();
    var cat = $('#addCat').value;
    var store = $('#addStore').value;

    if (!name) { showAddError('앱 이름을 적어 주세요.'); $('#addName').focus(); return; }
    if (!rawUrl) { showAddError('앱 주소를 적어 주세요.'); $('#addUrl').focus(); return; }

    var url = normUrl(rawUrl);
    var ok = false;
    if (!/\s/.test(rawUrl)) {
      try {
        var u = new URL(url);
        ok = (u.protocol === 'http:' || u.protocol === 'https:') &&
          /^(localhost|(\d{1,3}\.){3}\d{1,3}|[a-z0-9-]+(\.[a-z0-9-]+)+)(:\d+)?$/i.test(u.host);
      } catch (err) { ok = false; }
    }
    if (!ok) { showAddError('주소 형식이 맞지 않아요. 예: https://bswjys.github.io/my-apps/'); $('#addUrl').focus(); return; }

    var key = urlKey(url);
    var exists = allApps().filter(function (a) { return urlKey(a.url) === key; })[0];
    if (exists) {
      if (state.hidden.indexOf(exists.id) >= 0) {
        unhideApp(exists.id);
        closeSheet('add');
        return;
      }
      showAddError('이미 목록에 있는 주소예요. (' + exists.name + ')');
      return;
    }

    var maxN = allApps().reduce(function (m, a) { return Math.max(m, a.n); }, BASE_N);
    var app = {
      id: 'c' + Date.now().toString(36),
      n: maxN + 1,
      name: name,
      url: url,
      desc: desc || '내가 추가한 웹앱',
      cat: cat,
      store: store,
      date: todayISO(),
      emoji: '',
      custom: true
    };
    state.custom.push(app);
    save();
    closeSheet('add');
    renderAll();
    state.filter = 'all';
    state.query = '';
    $('#searchInput').value = '';
    $('#searchClear').hidden = true;
    renderChips();
    renderList();
    var card = $('.app-card[data-id="' + app.id + '"]');
    if (card) {
      card.classList.add('is-new');
      try { card.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (err) { }
    }
    showToast('➕ ' + name + '을(를) #' + pad2(app.n) + '로 담았어요');
  }

  // ── 백업 · 복구 ─────────────────────────────────────
  function exportBackup() {
    var data = {
      app: 'my-apps',
      version: 1,
      exportedAt: new Date().toISOString(),
      fav: state.fav,
      hidden: state.hidden,
      custom: state.custom,
      guide: state.guide
    };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    var d = new Date();
    a.href = url;
    a.download = '내-웹앱-백업-' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    showToast('⬇️ 백업 파일을 저장했어요');
  }

  function importBackup(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var d = null;
      try { d = JSON.parse(String(reader.result)); } catch (e) { d = null; }
      if (!d || typeof d !== 'object') {
        showToast('⚠️ 백업 파일을 읽을 수 없어요', { ms: 3200 });
        return;
      }
      var added = 0;
      if (Array.isArray(d.custom)) {
        d.custom.forEach(function (a) {
          if (!a || typeof a.url !== 'string' || typeof a.name !== 'string') return;
          var key = urlKey(a.url);
          var dup = allApps().some(function (x) { return urlKey(x.url) === key; });
          if (dup) return;
          var maxN = allApps().reduce(function (m, x) { return Math.max(m, x.n); }, BASE_N);
          state.custom.push({
            id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
            n: maxN + 1,
            name: a.name,
            url: normUrl(a.url),
            cat: a.cat || '기타',
            store: a.store || 'phone',
            date: a.date || todayISO(),
            desc: a.desc || '',
            emoji: a.emoji || '',
            custom: true
          });
          added++;
        });
      }
      if (Array.isArray(d.fav)) {
        d.fav.forEach(function (id) { if (typeof id === 'string' && state.fav.indexOf(id) < 0) state.fav.push(id); });
      }
      if (Array.isArray(d.hidden)) {
        state.hidden = d.hidden.filter(function (id) { return typeof id === 'string' && !!appById(id); });
      }
      if (d.guide && typeof d.guide === 'object') {
        Object.keys(d.guide).forEach(function (k) { if (d.guide[k]) state.guide[k] = true; });
      }
      save();
      renderAll();
      showToast('⬆️ 백업을 불러왔어요' + (added ? ' · 새 앱 ' + added + '개' : ''));
    };
    reader.onerror = function () { showToast('⚠️ 파일을 읽지 못했어요'); };
    reader.readAsText(file);
  }

  function resetAll() {
    var ok = window.confirm('즐겨찾기·숨김·직접 추가한 앱·폰 이사 체크를 모두 지우고 처음 상태로 돌아갈까요?\n(웹앱 자체의 기록은 지워지지 않아요.)');
    if (!ok) return;
    try { localStorage.removeItem(KEY); } catch (e) { }
    state.fav = [];
    state.hidden = [];
    state.custom = [];
    state.guide = {};
    state.query = '';
    state.filter = 'all';
    state.sort = 'asc';
    $('#searchInput').value = '';
    $('#searchClear').hidden = true;
    $$('.sort-btn').forEach(function (b) {
      var on = b.getAttribute('data-sort') === 'asc';
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    renderAll();
    closeSheet('more');
    showToast('처음 상태로 되돌렸어요');
  }

  // ── 이벤트 ──────────────────────────────────────────
  function bind() {
    // 검색
    var input = $('#searchInput');
    input.addEventListener('input', function () {
      state.query = input.value;
      $('#searchClear').hidden = !input.value;
      renderList();
    });
    $('#searchClear').addEventListener('click', function () {
      input.value = '';
      state.query = '';
      $('#searchClear').hidden = true;
      renderList();
      input.focus();
    });

    // 정렬
    $$('.sort-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        state.sort = b.getAttribute('data-sort');
        $$('.sort-btn').forEach(function (x) {
          var on = x === b;
          x.classList.toggle('is-on', on);
          x.setAttribute('aria-pressed', String(on));
        });
        renderList();
      });
    });

    // 필터 칩
    $('#filterChips').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-chip]');
      if (!btn) return;
      state.filter = btn.getAttribute('data-chip');
      renderChips();
      renderList();
    });

    // 카드 안 버튼
    $('#grid').addEventListener('click', function (e) {
      var el = e.target.closest('[data-act]');
      if (!el) return;
      var act = el.getAttribute('data-act');
      var id = el.getAttribute('data-id');
      if (act === 'star') { e.preventDefault(); toggleFav(id); }
      else if (act === 'more') { e.preventDefault(); openCardSheet(id); }
      else if (act === 'open') {
        var a = appById(id);
        if (a && navigator.vibrate) { try { navigator.vibrate(8); } catch (err) { } }
      }
    });

    // 요약 → 이사 가이드
    $('#guideBtn').addEventListener('click', function () {
      renderGuide();
      openSheet('guide');
    });

    // 추가
    $('#addBtn').addEventListener('click', openAdd);
    $('#addForm').addEventListener('submit', submitAdd);
    ['#addName', '#addUrl', '#addDesc'].forEach(function (sel) {
      $(sel).addEventListener('input', function () { $('#addError').hidden = true; });
    });

    // 관리
    $('#moreBtn').addEventListener('click', function () {
      renderHiddenBox();
      $('#hiddenBox').hidden = true;
      $('#hiddenToggle').setAttribute('aria-expanded', 'false');
      openSheet('more');
    });
    $('#exportBtn').addEventListener('click', exportBackup);
    $('#importBtn').addEventListener('click', function () { $('#importFile').click(); });
    $('#importFile').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      importBackup(f);
      e.target.value = '';
      closeSheet('more');
    });
    $('#hiddenToggle').addEventListener('click', function () {
      var box = $('#hiddenBox');
      var open = box.hidden;
      box.hidden = !open;
      $('#hiddenToggle').setAttribute('aria-expanded', String(open));
    });
    $('#hiddenBox').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act="unhide"]');
      if (!btn) return;
      unhideApp(btn.getAttribute('data-id'));
      renderHiddenBox();
    });
    $('#resetBtn').addEventListener('click', resetAll);

    // 카드 관리 시트 안
    $('#cardMenu').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      var id = cardTargetId;
      if (!id) return;
      if (act === 'sheet-star') { toggleFav(id); closeSheet('card'); }
      else if (act === 'sheet-copy') { copyText(appById(id).url); }
      else if (act === 'sheet-hide') { closeSheet('card'); hideAppWithUndo(id); }
      else if (act === 'sheet-delete') {
        closeSheet('card');
        var a = appById(id);
        if (a && window.confirm('‘' + a.name + '’을(를) 목록에서 지울까요?')) deleteCustom(id);
      }
    });

    // 가이드 체크
    $('#guideBody').addEventListener('click', function (e) {
      if (e.target.closest('.ci-open')) return;
      var btn = e.target.closest('[data-act="check"]') || e.target.closest('.check-item .check-box');
      if (!btn) {
        var row = e.target.closest('.check-item');
        if (row) btn = row.querySelector('.check-box');
      }
      if (!btn) return;
      var id = btn.getAttribute('data-id');
      if (state.guide[id]) delete state.guide[id];
      else state.guide[id] = true;
      save();
      renderGuide();
    });
    $('#copyAppUrl').addEventListener('click', function () {
      copyText('https://bswjys.github.io/my-apps/');
    });
    $('#guideReset').addEventListener('click', function () {
      if (!Object.keys(state.guide).length) { showToast('아직 체크한 앱이 없어요'); return; }
      state.guide = {};
      save();
      renderGuide();
      showToast('체크를 모두 지웠어요');
    });

    // 빈 상태
    $('#emptyReset').addEventListener('click', function () {
      if (!visibleApps().length) { openAdd(); return; }
      state.query = '';
      state.filter = 'all';
      $('#searchInput').value = '';
      $('#searchClear').hidden = true;
      renderChips();
      renderList();
    });

    // 시트 닫기 (배경·닫기 버튼)
    document.addEventListener('click', function (e) {
      var closer = e.target.closest('[data-close]');
      if (closer) {
        closeSheet(closer.getAttribute('data-close'));
        return;
      }
    });

    // Esc / 뒤로가기
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && $('.sheet-wrap.is-open')) closeAllSheets();
    });

    // 토스트 액션
    $('#toastAction').addEventListener('click', function () {
      if (toastActionHandler) toastActionHandler();
    });

    // 시트가 열린 동안 배경 터치로 스크롤되지 않게
    $$('.sheet-wrap').forEach(function (w) {
      w.addEventListener('touchmove', function (e) {
        if (e.target === w || e.target.classList.contains('sheet-backdrop')) e.preventDefault();
      }, { passive: false });
    });

    // 다른 탭에서 바뀐 기록 반영
    window.addEventListener('storage', function (e) {
      if (e.key !== KEY) return;
      state.fav = []; state.hidden = []; state.custom = []; state.guide = {};
      load();
      renderAll();
    });
  }

  // 숨기기는 카드에서도 되돌릴 수 있게 토스트로 안내
  function hideAppWithUndo(id) { hideApp(id); }

  // ── 시작 ────────────────────────────────────────────
  function init() {
    load();
    bind();
    renderAll();

    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () { });
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
