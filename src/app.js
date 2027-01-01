/**
 * Dohye's Mini Cookingdom v2.1 — 100-Page Storybook + Page-Turn Anim + TOC + 5 BGM + Black & White Chef Showdown
 */
(function () {
  const Data = window.CookingData;
  const Audio = window.CozyAudio;
  const Assets = window.COOKINGDOM_ASSETS || {};
  const portraitCache = {};

  let state = Data.loadState();
  let currentMission = null;
  let currentShowdown = null; // non-null when playing a Black & White Chef Showdown!
  let currentStepIdx = 0;
  let engine = null;
  let activeStudioTab = 'themes';
  let toastTimer = null;
  let lastCapturedSnapshot = '';

  // Showdown Pantry Builder State
  let selectedBase = 'pasta';
  let selectedPantry = ['salmon', 'avocado', 'egg'];

  // DOM References
  const homeScreen = document.getElementById('home-screen');
  const gameScreen = document.getElementById('game-screen');
  const recipeBookEl = document.getElementById('recipe-book');
  const bookPageEl = document.getElementById('book-page');
  const pageFlipSheetEl = document.getElementById('page-flip-sheet');
  const ribbonBookmarkBtn = document.getElementById('ribbon-bookmark-btn');
  const bookmarkTabsEl = document.getElementById('bookmark-tabs');
  const coinCountEl = document.getElementById('coin-count');
  const starCountEl = document.getElementById('star-count');
  const pageNumBadge = document.getElementById('page-num-badge');
  const chapterTagEl = document.getElementById('chapter-tag');
  const chapterTitleEl = document.getElementById('chapter-title');
  const chapterStoryEl = document.getElementById('chapter-story');
  const showdownBanner = document.getElementById('showdown-banner');
  const showdownBannerTitle = document.getElementById('showdown-banner-title');
  const bookGridEl = document.getElementById('book-grid');
  const prevPageBtn = document.getElementById('prev-page-btn');
  const nextPageBtn = document.getElementById('next-page-btn');
  const pageSlider = document.getElementById('page-slider');
  const pageSliderLabel = document.getElementById('page-slider-label');
  const toastEl = document.getElementById('book-toast');

  const stepTrackerEl = document.getElementById('step-tracker');
  const progressFillEl = document.getElementById('stage-progress-fill');
  const hintTextEl = document.getElementById('stage-hint-text');
  const finishDishBtn = document.getElementById('finish-dish-btn');

  const tocModal = document.getElementById('toc-modal');
  const tocContent = document.getElementById('toc-content');
  const cafeModal = document.getElementById('cafe-modal');
  const cafeMenuGrid = document.getElementById('cafe-menu-grid');
  const musicModal = document.getElementById('music-modal');
  const musicList = document.getElementById('music-list');
  const showdownModal = document.getElementById('showdown-modal');
  const studioModal = document.getElementById('studio-modal');
  const studioContent = document.getElementById('studio-content');
  const diaryModal = document.getElementById('diary-modal');
  const diaryContent = document.getElementById('diary-content');
  const celebrateModal = document.getElementById('celebrate-modal');
  const settingsModal = document.getElementById('settings-modal');
  const bootSplash = document.getElementById('boot-splash');

  const portraitKeys = [];
  function getPortrait(mission) {
    if (mission.imageKey && Assets[mission.imageKey]) return Assets[mission.imageKey];
    if (Assets.dishes && mission.key && Assets.dishes[mission.key]) return Assets.dishes[mission.key];
    const cacheKey = `${mission.key || mission.plate.base}_${mission.level || 0}`;
    if (!portraitCache[cacheKey]) {
      portraitCache[cacheKey] = window.CookingArt.generateRecipePortrait(mission);
      portraitKeys.push(cacheKey);
      if (portraitKeys.length > 80) {
        delete portraitCache[portraitKeys.shift()];
      }
    }
    return portraitCache[cacheKey];
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
  }

  /** Realistic physical peeling sheet turn animation + paper ASMR */
  function triggerPageAnim(dir) {
    if (!pageFlipSheetEl) return;
    pageFlipSheetEl.classList.remove('anim-next', 'anim-prev');
    void pageFlipSheetEl.offsetWidth;
    pageFlipSheetEl.classList.add(dir > 0 ? 'anim-next' : 'anim-prev');
    Audio.playPageFlip();
  }

  /** Dynamically shifts left/right paper stack thickness as you turn pages 1 -> 100 */
  function updateBookThickness(pageNum) {
    if (!recipeBookEl) return;
    const ratio = (pageNum - 1) / (Data.TOTAL_PAGES - 1); // 0.0 on p.1 -> 1.0 on p.100
    const leftPx = Math.round(3 + ratio * 23);
    const rightPx = Math.round(26 - ratio * 23);
    recipeBookEl.style.setProperty('--left-stack', `${leftPx}px`);
    recipeBookEl.style.setProperty('--right-stack', `${rightPx}px`);
  }

  function applyTablecloth() {
    homeScreen.dataset.cloth = state.tablecloth || 'red_gingham';
    const renderDots = (containerId) => {
      const el = document.getElementById(containerId);
      if (!el) return;
      el.innerHTML = Data.TABLECLOTHS.map((c) => `
        <button class="cloth-dot ${state.tablecloth === c.id ? 'active' : ''}" data-cloth-id="${c.id}" title="${c.name}" style="background:linear-gradient(135deg, ${c.preview[0]} 50%, ${c.preview[1]} 50%);" type="button" aria-label="${c.name}"></button>
      `).join('');
      el.querySelectorAll('[data-cloth-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.tablecloth = btn.dataset.clothId;
          Data.saveState(state);
          Audio.playUiTap(1.12);
          applyTablecloth();
          const cloth = Data.TABLECLOTHS.find((x) => x.id === state.tablecloth);
          if (cloth) showToast(`🧵 테이블보 변경: ${cloth.name}`);
        });
      });
    };
    renderDots('side-cloth-dots');
    renderDots('footer-cloth-dots');
  }

  function renderBookmarks() {
    const bms = state.bookmarks || [];
    const isBookmarked = bms.includes(state.currentPage);
    if (ribbonBookmarkBtn) {
      ribbonBookmarkBtn.classList.toggle('inactive', !isBookmarked);
      ribbonBookmarkBtn.textContent = isBookmarked ? '★' : '☆';
    }
    if (bookmarkTabsEl) {
      bookmarkTabsEl.innerHTML = bms.slice(0, 6).map((p) => `
        <button class="bm-tab ${p === state.currentPage ? 'active-bm' : ''}" data-bm-page="${p}" type="button">🔖 p.${p}</button>
      `).join('');
      bookmarkTabsEl.querySelectorAll('[data-bm-page]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = Number(btn.dataset.bmPage);
          if (target === state.currentPage) return;
          const dir = target > state.currentPage ? 1 : -1;
          state.currentPage = target;
          Data.saveState(state);
          renderBookPage();
          triggerPageAnim(dir);
        });
      });
    }
  }

  function triggerPropPop(el) {
    if (!el) return;
    el.classList.remove('prop-pop');
    void el.offsetWidth;
    el.classList.add('prop-pop');
  }

  function applyDecorProps() {
    const decor = Array.isArray(state.activeDecor) ? state.activeDecor : [];
    const fairyLights = document.getElementById('home-fairy-lights');
    if (fairyLights) fairyLights.classList.toggle('hidden', !decor.includes('lights'));

    const cafeCard = document.getElementById('side-coffee-prop');
    const cafeBadge = document.getElementById('side-cafe-badge');
    const hasCatmug = decor.includes('catmug');
    if (cafeCard) cafeCard.classList.toggle('decor-catmug', hasCatmug);
    if (cafeBadge) cafeBadge.classList.toggle('hidden', !hasCatmug);

    const radioCard = document.getElementById('side-radio-prop');
    const radioNote = document.getElementById('side-radio-decor-note');
    const hasRadio = decor.includes('radio');
    if (radioCard) radioCard.classList.toggle('decor-off', !hasRadio);
    if (radioNote) radioNote.classList.toggle('hidden', !hasRadio);

    const herbCard = document.getElementById('side-herb-prop');
    const herbIcon = document.getElementById('side-herb-icon');
    const hasHerbs = decor.includes('herbs');
    if (herbCard) herbCard.classList.toggle('decor-off', !hasHerbs);
    if (herbIcon) herbIcon.textContent = hasHerbs ? (state.herbWatered >= 3 ? '🪴' : '🌿') : '🌱';
  }

  function getSelectedCafeItem() {
    const menu = Data.CAFE_MENU || [];
    return menu.find((x) => x.id === state.selectedSnack) || menu[0];
  }

  function enjoyCafeItem(item) {
    const chosen = item || getSelectedCafeItem();
    if (!chosen) return;
    if (chosen.sound === 'bite') {
      if (Audio.playChop) Audio.playChop('veg', 1); else Audio.playUiTap(1.15);
    } else {
      if (Audio.playPlop) Audio.playPlop(3); else Audio.playUiTap(1.05);
    }
    triggerPropPop(document.getElementById('side-coffee-prop'));
    showToast(chosen.toast);
  }

  function waterHerbPot() {
    state.herbWatered = (Number(state.herbWatered) || 0) + 1;
    if (Audio.playWaterSplash) Audio.playWaterSplash();
    else Audio.playUiTap(1.1);
    let msg = `💧 바질에 물을 주었어요! (${state.herbWatered}회) 싱그러운 향이 솔솔~`;
    if (state.herbWatered % 3 === 0) {
      state.coins += 5;
      coinCountEl.textContent = state.coins;
      msg = `🌿 바질이 쑥쑥 자라 수확했어요! 힐링 보너스 🪙 +5 코인!`;
      if (Audio.playStepComplete) Audio.playStepComplete();
    }
    Data.saveState(state);
    triggerPropPop(document.getElementById('side-herb-prop'));
    updateSideProps();
    applyDecorProps();
    showToast(msg);
  }

  function updateSideProps() {
    const memoEl = document.getElementById('side-memo-text');
    if (memoEl) {
      const nextM = Data.getMission(state.unlockedLevel);
      memoEl.textContent = `다음 목표: #${nextM.level} ${nextM.name} 완성하기!`;
    }
    const cafeItem = getSelectedCafeItem();
    if (cafeItem) {
      const iconEl = document.getElementById('side-cafe-icon');
      const nameEl = document.getElementById('side-cafe-name');
      const eatBtn = document.getElementById('side-cafe-eat-btn');
      if (iconEl) iconEl.textContent = cafeItem.icon;
      if (nameEl) nameEl.textContent = cafeItem.name;
      if (eatBtn) eatBtn.textContent = cafeItem.sound === 'bite' ? '한 입!' : '한 모금!';
    }
    const trophyEl = document.getElementById('side-trophy-count');
    if (trophyEl) {
      const wonCount = Object.keys(state.clearedShowdowns || {}).length;
      trophyEl.innerHTML = `수상 ${wonCount} / 10회<br/>눌러서 경연 도전!`;
    }
    const radioEl = document.getElementById('side-radio-track');
    if (radioEl) {
      const tr = window.CozyAudio.constructor.TRACKS.find((t) => t.id === state.audio.track) || window.CozyAudio.constructor.TRACKS[0];
      radioEl.textContent = state.audio.bgm ? tr.name : '🔇 음악 꺼짐';
    }
    const themeEl = document.getElementById('side-kitchen-theme');
    if (themeEl) themeEl.textContent = Data.getTheme(state).name;
    const herbStatusEl = document.getElementById('side-herb-status');
    if (herbStatusEl) {
      const hasHerbs = (state.activeDecor || []).includes('herbs');
      herbStatusEl.textContent = hasHerbs
        ? `물 주기 ${state.herbWatered || 0}회 · 톡 눌러 돌봐요!`
        : '주방→소품에서 바질을 배치해보세요!';
    }
  }

  function init() {
    document.querySelectorAll('.mascot-img').forEach((img) => {
      if (Assets.mascot) img.src = Assets.mascot;
    });
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
        reg.update().catch(() => {});
      }).catch(() => {});
    }

    Audio.bgmEnabled = state.audio.bgm;
    Audio.sfxEnabled = state.audio.sfx;
    Audio.bgmTrack = state.audio.track || 'cozy';
    syncAudioButtons();
    applyTablecloth();
    applyDecorProps();

    const canvas = document.getElementById('game-canvas');
    engine = new window.CookingStageEngine(canvas, {
      getState: () => state,
      onProgress: (pct) => { progressFillEl.style.width = `${Math.round(Math.max(0, Math.min(1, pct)) * 100)}%`; },
      onFinishReady: (ready) => { finishDishBtn.classList.toggle('hidden', !ready); },
      onStepComplete: handleStepComplete,
    });

    bindUI();
    renderBookPage();

    // Seed history state so hardware/browser Back button stays inside the app
    try { history.replaceState({ app: 'home' }, ''); } catch (_) {}

    // Smoothly dismiss boot splash once the full first page is painted
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (bootSplash) bootSplash.classList.add('splash-hide');
      }, 240);
    });
  }

  function bindUI() {
    const unlock = () => { Audio.init(); window.removeEventListener('pointerdown', unlock); };
    window.addEventListener('pointerdown', unlock, { passive: true });

    prevPageBtn.addEventListener('click', () => flipPage(-1));
    nextPageBtn.addEventListener('click', () => flipPage(1));
    pageSlider.addEventListener('input', () => {
      const target = Number(pageSlider.value);
      const prev = state.currentPage;
      if (target === prev) return;
      const dir = target > prev ? 1 : -1;
      state.currentPage = target;
      renderBookPage();
      if (Math.abs(target - prev) === 1) triggerPageAnim(dir);
    });
    pageSlider.addEventListener('change', () => Data.saveState(state));

    document.getElementById('jump-current-btn').addEventListener('click', () => {
      const target = Math.ceil(state.unlockedLevel / Data.MISSIONS_PER_PAGE);
      const dir = target >= state.currentPage ? 1 : -1;
      state.currentPage = target;
      Data.saveState(state);
      renderBookPage();
      triggerPageAnim(dir);
    });

    // Swipe Left/Right on Book for silky page flip!
    let swipeX = null;
    const bookEl = document.getElementById('recipe-book');
    bookEl.addEventListener('pointerdown', (e) => { swipeX = e.clientX; });
    bookEl.addEventListener('pointerup', (e) => {
      if (swipeX === null) return;
      const dx = e.clientX - swipeX;
      swipeX = null;
      if (dx < -60) flipPage(1);
      else if (dx > 60) flipPage(-1);
    });

    // TOC Modal
    document.getElementById('open-toc-btn').addEventListener('click', () => { Audio.playUiTap(); openToc(); });
    document.getElementById('close-toc-btn').addEventListener('click', () => { Audio.playUiTap(0.9); tocModal.classList.add('hidden'); });

    ribbonBookmarkBtn?.addEventListener('click', () => {
      const p = state.currentPage;
      const bms = state.bookmarks || [];
      if (bms.includes(p)) {
        state.bookmarks = bms.filter((x) => x !== p);
        Audio.playUiTap(0.85);
        showToast(`🔖 ${p}페이지 책갈피를 해제했어요.`);
      } else {
        if (bms.length >= 8) bms.shift();
        state.bookmarks = [...bms, p].sort((a, b) => a - b);
        Audio.playStepComplete();
        showToast(`🔖 ${p}페이지에 책갈피를 꽂았어요!`);
      }
      Data.saveState(state);
      renderBookmarks();
    });

    // Cafe Drink & Snack (12 items!)
    document.getElementById('side-coffee-prop')?.addEventListener('click', (e) => {
      if (e.target.closest('#open-cafe-menu-btn')) return;
      Audio.init();
      enjoyCafeItem();
    });
    document.getElementById('open-cafe-menu-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      Audio.init(); Audio.playUiTap();
      openCafeModal();
    });
    document.getElementById('close-cafe-btn')?.addEventListener('click', () => {
      Audio.playUiTap(0.9);
      closeModal(cafeModal);
    });

    // Settings Modal (Audio recovery + PIN 0000 full reset)
    document.getElementById('open-settings-btn')?.addEventListener('click', () => {
      Audio.init(); Audio.playUiTap();
      const pinInput = document.getElementById('reset-pin-input');
      const pinMsg = document.getElementById('reset-pin-msg');
      if (pinInput) pinInput.value = '';
      if (pinMsg) pinMsg.textContent = '';
      settingsModal?.classList.remove('hidden');
      pushBackState();
    });
    document.getElementById('close-settings-btn')?.addEventListener('click', () => {
      Audio.playUiTap(0.9);
      closeModal(settingsModal);
    });
    document.getElementById('settings-music-btn')?.addEventListener('click', () => {
      closeModal(settingsModal);
      Audio.init(); Audio.playUiTap();
      openMusicPicker();
    });
    document.getElementById('settings-recover-audio-btn')?.addEventListener('click', () => {
      Audio.recoverAudio();
      Audio.bgmEnabled = state.audio.bgm;
      Audio.sfxEnabled = state.audio.sfx;
      Audio.bgmTrack = state.audio.track || 'cozy';
      Audio.setBgmEnabled(state.audio.bgm);
      Audio.playStepComplete();
      showToast('🔄 오디오를 깨끗하게 복구했어요!');
    });
    document.getElementById('confirm-reset-btn')?.addEventListener('click', () => {
      const pinInput = document.getElementById('reset-pin-input');
      const pinMsg = document.getElementById('reset-pin-msg');
      const pin = (pinInput?.value || '').trim();
      if (pin !== '0000') {
        Audio.playUiTap(0.6);
        if (pinMsg) pinMsg.textContent = '비밀번호가 일치하지 않아요. (초기화 비밀번호: 4자리)';
        return;
      }
      try { localStorage.removeItem('dohye_mini_cookingdom_book_v2'); } catch (_) {}
      state = Data.loadState();
      Audio.bgmEnabled = state.audio.bgm;
      Audio.sfxEnabled = state.audio.sfx;
      Audio.bgmTrack = state.audio.track || 'cozy';
      Audio.setBgmTrack(Audio.bgmTrack);
      syncAudioButtons();
      applyTablecloth();
      applyDecorProps();
      closeModal(settingsModal);
      if (gameScreen && !gameScreen.classList.contains('hidden')) goHome();
      else renderBookPage();
      Audio.playStepComplete();
      showToast('✨ 모든 기록을 초기화하고 1페이지 처음으로 돌아왔어요!');
    });

    // Herb Pot Watering & Kitchen Theme Quick Switch
    document.getElementById('side-herb-prop')?.addEventListener('click', (e) => {
      if (e.target.closest('#side-theme-open-btn')) return;
      Audio.init();
      waterHerbPot();
    });
    document.getElementById('side-theme-open-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      Audio.init(); Audio.playUiTap();
      activeStudioTab = 'themes';
      document.querySelectorAll('.tab-btn').forEach((t) => t.classList.toggle('active', t.dataset.tab === 'themes'));
      openStudio();
    });

    document.getElementById('side-trophy-prop')?.addEventListener('click', () => {
      const nextRoundIdx = Math.min(Data.SHOWDOWNS.length - 1, Math.floor((state.unlockedLevel - 1) / 40));
      openShowdownModal(Data.SHOWDOWNS[nextRoundIdx]);
    });
    document.getElementById('side-radio-prop')?.addEventListener('click', () => {
      Audio.init(); Audio.playUiTap(); openMusicPicker();
    });

    // Global Hardware Back / webOS Remote Back (461) / Escape / Browser Back handler
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';
      const isWebOSBack = e.keyCode === 461 || e.key === 'GoBack' || e.key === 'XF86Back' || e.key === 'BrowserBack';
      const isEscape = e.key === 'Escape';
      const isBackspace = e.key === 'Backspace' && !isTyping;
      if (isWebOSBack || isEscape || isBackspace) {
        const handled = handleBackAction(false, isWebOSBack);
        if (handled) e.preventDefault();
      }
    });

    window.addEventListener('popstate', () => {
      const handled = handleBackAction(true);
      if (handled) {
        // Keep a base history state so subsequent Back presses stay handled cleanly
        try { history.pushState({ app: 'active' }, ''); } catch (_) {}
      }
    });

    // Music Picker Modal (5 Tracks!)
    document.querySelectorAll('[data-open-music]').forEach((btn) => {
      btn.addEventListener('click', () => { Audio.init(); Audio.playUiTap(); openMusicPicker(); });
    });
    document.getElementById('close-music-btn').addEventListener('click', () => { Audio.playUiTap(0.9); musicModal.classList.add('hidden'); });
    document.getElementById('toggle-bgm-mute-btn').addEventListener('click', () => {
      state.audio.bgm = !state.audio.bgm;
      Audio.setBgmEnabled(state.audio.bgm);
      Data.saveState(state);
      syncAudioButtons();
      renderMusicList();
    });

    document.querySelectorAll('[data-toggle="sfx"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.audio.sfx = !state.audio.sfx;
        Audio.setSfxEnabled(state.audio.sfx);
        Data.saveState(state);
        syncAudioButtons();
        if (state.audio.sfx) Audio.playUiTap();
      });
    });

    // Black & White Chef Showdown Triggers
    document.getElementById('enter-showdown-btn').addEventListener('click', () => {
      const sd = Data.getShowdownForPage(state.currentPage) || Data.SHOWDOWNS[0];
      openShowdownModal(sd);
    });
    document.getElementById('open-showdown-quick-btn').addEventListener('click', () => {
      // Open the nearest milestone Showdown (e.g. Round 1 immediately available to try!)
      const nextRoundIdx = Math.min(Data.SHOWDOWNS.length - 1, Math.floor((state.unlockedLevel - 1) / 40));
      openShowdownModal(Data.SHOWDOWNS[nextRoundIdx]);
    });
    document.getElementById('close-showdown-btn').addEventListener('click', () => { Audio.playUiTap(0.9); showdownModal.classList.add('hidden'); });
    document.getElementById('start-showdown-cook-btn').addEventListener('click', () => launchShowdownCook());

    // Gameplay & Modals
    document.getElementById('back-home-btn').addEventListener('click', () => { Audio.playUiTap(0.9); goHome(); });
    finishDishBtn.addEventListener('click', () => {
      if (currentMission && currentStepIdx < currentMission.steps.length - 1) {
        lastCapturedSnapshot = engine.captureDishSnapshot();
        finishDishBtn.classList.add('hidden');
        handleStepComplete();
      } else {
        finishCurrentPlay();
      }
    });
    document.getElementById('open-studio-btn').addEventListener('click', () => { Audio.playUiTap(); openStudio(); });
    document.getElementById('close-studio-btn').addEventListener('click', () => { Audio.playUiTap(0.9); studioModal.classList.add('hidden'); });
    document.querySelectorAll('.tab-btn').forEach((tab) => {
      tab.addEventListener('click', () => {
        Audio.playUiTap(); activeStudioTab = tab.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((t) => t.classList.toggle('active', t === tab));
        renderStudioContent();
      });
    });
    document.getElementById('open-diary-btn').addEventListener('click', () => { Audio.playUiTap(); openDiary(); });
    document.getElementById('close-diary-btn').addEventListener('click', () => { Audio.playUiTap(0.9); diaryModal.classList.add('hidden'); });

    document.getElementById('celebrate-save-img-btn').addEventListener('click', () => {
      Audio.playUiTap(1.1);
      if (!lastCapturedSnapshot) return;
      const a = document.createElement('a');
      a.href = lastCapturedSnapshot;
      a.download = `${(currentMission?.name || '도혜요리').replace(/\s+/g, '_')}.webp`;
      document.body.appendChild(a); a.click(); a.remove();
      showToast('🖼️ 요리 일기에도 저장되었습니다!');
    });
    document.getElementById('celebrate-next-btn').addEventListener('click', () => {
      Audio.playUiTap(1.15);
      celebrateModal.classList.add('hidden');
      const nextLv = Math.min(Data.TOTAL_MISSIONS, (currentMission?.level || 1) + 1);
      startMission(nextLv);
    });
    document.getElementById('celebrate-home-btn').addEventListener('click', () => {
      Audio.playUiTap();
      celebrateModal.classList.add('hidden');
      if (!currentShowdown) state.currentPage = Math.ceil(state.unlockedLevel / Data.MISSIONS_PER_PAGE);
      Data.saveState(state);
      goHome();
    });
  }

  function flipPage(delta) {
    const next = Math.max(1, Math.min(Data.TOTAL_PAGES, state.currentPage + delta));
    if (next === state.currentPage) return;
    state.currentPage = next;
    Data.saveState(state);
    renderBookPage();
    triggerPageAnim(delta);
  }

  function syncAudioButtons() {
    document.querySelectorAll('[data-open-music]').forEach((btn) => {
      btn.classList.toggle('muted', !state.audio.bgm);
      btn.textContent = state.audio.bgm ? '🎵' : '🔇';
    });
    document.querySelectorAll('[data-toggle="sfx"]').forEach((btn) => {
      btn.classList.toggle('muted', !state.audio.sfx);
      btn.textContent = state.audio.sfx ? '🔊' : '🔈';
    });
  }

  function renderBookPage() {
    coinCountEl.textContent = state.coins;
    starCountEl.textContent = state.stars;
    const p = state.currentPage;
    const chapter = Data.getChapterForPage(p);
    pageNumBadge.textContent = `${p} / ${Data.TOTAL_PAGES}`;
    chapterTagEl.textContent = chapter.tag;
    chapterTitleEl.textContent = chapter.title;
    chapterStoryEl.textContent = chapter.story;

    // Show Black & White Chef Showdown banner on every 10th page!
    const sd = Data.getShowdownForPage(p);
    if (sd) {
      showdownBanner.classList.remove('hidden');
      const cleared = state.clearedShowdowns[String(sd.round)];
      showdownBannerTitle.textContent = `${sd.title} ${cleared ? `(${cleared.score}점 수상 ✓)` : ''}`;
    } else {
      showdownBanner.classList.add('hidden');
    }

    prevPageBtn.disabled = p <= 1;
    nextPageBtn.disabled = p >= Data.TOTAL_PAGES;
    pageSlider.value = p;
    pageSliderLabel.textContent = `페이지 ${p} / ${Data.TOTAL_PAGES} (도전 #${state.unlockedLevel})`;
    updateBookThickness(p);
    renderBookmarks();
    updateSideProps();

    const missions = Data.getPageMissions(p);
    bookGridEl.innerHTML = missions.map((m) => {
      const unlocked = m.level <= state.unlockedLevel;
      const clearedStars = state.clearedLevels[String(m.level)] || 0;
      const isCurrent = m.level === state.unlockedLevel;
      const imgSrc = getPortrait(m);
      const toolIcons = m.steps.slice(0, 3).map((s) => s.icon).join('');

      let statusBadge = '';
      if (!unlocked) statusBadge = '<div class="card-lock" aria-label="잠김">🔒</div>';
      else if (clearedStars > 0) statusBadge = '<div class="card-stars">⭐⭐⭐</div>';
      else if (isCurrent) statusBadge = '<div class="card-next-pill">도전 ▶</div>';

      return `
        <article class="polaroid-card ${!unlocked ? 'locked' : ''} ${isCurrent ? 'current-mission' : ''}" data-level="${m.level}">
          <div class="card-num">${m.level}</div>
          ${statusBadge}
          <div class="card-photo"><img src="${imgSrc}" alt="${m.name}" decoding="async" /></div>
          <div class="card-footer">
            <div class="card-title">${m.name}</div>
            <div class="card-tools">${toolIcons}</div>
          </div>
        </article>
      `;
    }).join('');

    bookGridEl.querySelectorAll('.polaroid-card').forEach((card) => {
      card.addEventListener('click', () => {
        const lv = Number(card.dataset.level);
        if (lv > state.unlockedLevel) {
          Audio.playUiTap(0.65);
          showToast(`🔒 먼저 ${state.unlockedLevel}번 요리를 완성하면 열려요!`);
          return;
        }
        Audio.init(); Audio.playUiTap(1.12); startMission(lv);
      });
    });
  }

  // ==================== FULL 100-PAGE TABLE OF CONTENTS ====================
  function openToc() {
    let html = '<div class="toc-grid">';
    Data.CHAPTERS.forEach((ch, idx) => {
      const startPage = idx * 5 + 1;
      const endPage = startPage + 4;
      const startLv = (startPage - 1) * 4 + 1;
      const endLv = endPage * 4;
      let cleared = 0;
      for (let lv = startLv; lv <= endLv; lv++) if (state.clearedLevels[String(lv)]) cleared++;

      html += `
        <button class="toc-item" data-jump-page="${startPage}" type="button">
          <div>
            <div style="font-size:12px; font-weight:800; color:#9A6B45;">${ch.tag} · p.${startPage}~${endPage}</div>
            <div style="font-size:15px; font-weight:900; color:#4E3122;">${ch.title}</div>
          </div>
          <div style="font-size:12px; font-weight:900; color:#6E9E72;">${cleared}/20</div>
        </button>
      `;
      const sd = Data.getShowdownForPage(endPage);
      if (sd) {
        const won = state.clearedShowdowns[String(sd.round)];
        html += `
          <button class="toc-item showdown-row" data-jump-showdown="${sd.round}" type="button">
            <div>
              <div style="font-size:11px; font-weight:900; color:#FFE17D;">🏆 p.${sd.page} 특별 경연대회</div>
              <div style="font-size:14px; font-weight:900;">${sd.title}</div>
            </div>
            <div style="font-size:12px; font-weight:900; color:#FFE17D;">${won ? `${won.score}점 ✓` : '참가 ▶'}</div>
          </button>
        `;
      }
    });
    html += '</div>';
    tocContent.innerHTML = html;

    tocContent.querySelectorAll('[data-jump-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = Number(btn.dataset.jumpPage);
        const dir = p >= state.currentPage ? 1 : -1;
        state.currentPage = p;
        Data.saveState(state);
        tocModal.classList.add('hidden');
        renderBookPage();
        triggerPageAnim(dir);
      });
    });
    tocContent.querySelectorAll('[data-jump-showdown]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const round = Number(btn.dataset.jumpShowdown);
        const sd = Data.SHOWDOWNS.find((s) => s.round === round);
        tocModal.classList.add('hidden');
        if (sd) {
          state.currentPage = sd.page;
          renderBookPage();
          openShowdownModal(sd);
        }
      });
    });
    tocModal.classList.remove('hidden');
    pushBackState();
  }

  // ==================== 5-TRACK MUSIC PICKER ====================
  function openMusicPicker() {
    renderMusicList();
    musicModal.classList.remove('hidden');
    pushBackState();
  }

  function renderMusicList() {
    const tracks = window.CozyAudio.constructor.TRACKS;
    musicList.innerHTML = tracks.map((t) => {
      const active = state.audio.bgm && state.audio.track === t.id;
      return `
        <div class="music-item ${active ? 'active' : ''}" data-track="${t.id}">
          <div>
            <div style="font-weight:900; font-size:15px;">${t.name}</div>
            <div style="font-size:12px; color:#85583D; margin-top:2px;">${t.desc}</div>
          </div>
          <span style="font-weight:900; color:${active ? '#C95B40' : '#9A7A62'};">${active ? '재생 중 ♪' : '선택'}</span>
        </div>
      `;
    }).join('');
    document.getElementById('toggle-bgm-mute-btn').textContent = state.audio.bgm ? '🔇 음악 끄기' : '🎵 음악 켜기';

    musicList.querySelectorAll('[data-track]').forEach((el) => {
      el.addEventListener('click', () => {
        state.audio.bgm = true;
        state.audio.track = el.dataset.track;
        Audio.setBgmEnabled(true);
        Audio.setBgmTrack(state.audio.track);
        Data.saveState(state);
        syncAudioButtons();
        renderMusicList();
        updateSideProps();
      });
    });
  }

  // ==================== BLACK & WHITE CHEF SHOWDOWN MODE ====================
  function openShowdownModal(sd) {
    Audio.init();
    Audio.playUiTap(1.1);
    currentShowdown = sd;
    document.getElementById('showdown-modal-title').textContent = `🏆 ${sd.title}`;
    document.getElementById('showdown-modal-theme').textContent = `${sd.theme} (우승 보상: ${sd.award} + 🪙 ${sd.rewardCoins})`;
    document.getElementById('showdown-dish-name').value = `도혜 셰프의 제${sd.round}회 창작 스페셜`;
    renderShowdownPantry();
    showdownModal.classList.remove('hidden');
    pushBackState();
  }

  function renderShowdownPantry() {
    const baseRow = document.getElementById('showdown-base-row');
    baseRow.innerHTML = Data.SHOWDOWN_BASES.map((b) => `
      <button class="base-chip ${selectedBase === b.id ? 'selected' : ''}" data-base="${b.id}" type="button">${b.label}</button>
    `).join('');
    baseRow.querySelectorAll('[data-base]').forEach((btn) => {
      btn.addEventListener('click', () => { Audio.playUiTap(); selectedBase = btn.dataset.base; renderShowdownPantry(); });
    });

    document.getElementById('pantry-count').textContent = selectedPantry.length;
    const grid = document.getElementById('showdown-pantry-grid');
    grid.innerHTML = Data.MYSTERY_PANTRY.map((it) => {
      const sel = selectedPantry.includes(it.type);
      return `<button class="pantry-chip ${sel ? 'selected' : ''}" data-ing="${it.type}" type="button"><span style="font-size:24px;">${it.icon}</span><span>${it.label}</span></button>`;
    }).join('');
    grid.querySelectorAll('[data-ing]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.ing;
        if (selectedPantry.includes(t)) {
          selectedPantry = selectedPantry.filter((x) => x !== t);
        } else if (selectedPantry.length < 5) {
          selectedPantry.push(t);
        } else {
          showToast('재료는 최대 5개까지 고를 수 있어요!');
          return;
        }
        Audio.playUiTap(1.08);
        renderShowdownPantry();
      });
    });
  }

  function launchShowdownCook() {
    if (selectedPantry.length < 3) {
      showToast('재료는 최소 3개 이상 골라주세요!');
      return;
    }
    const customName = document.getElementById('showdown-dish-name').value.trim() || '도혜 셰프의 창작 요리';
    const pickedObjs = selectedPantry.map((t) => Data.MYSTERY_PANTRY.find((p) => p.type === t));

    // Switch to exciting Showdown BGM if BGM is active!
    if (state.audio.bgm) {
      state.audio.track = 'showdown';
      Audio.setBgmTrack('showdown');
      Data.saveState(state);
    }

    currentMission = {
      id: `showdown_${currentShowdown.round}`,
      level: 0,
      isShowdown: true,
      name: customName,
      rewardCoins: currentShowdown.rewardCoins,
      panItems: pickedObjs.slice(0, 3).map((p) => ({ type: p.type, label: p.label })),
      plate: {
        base: selectedBase,
        hasSyrup: true,
        hasSugarDust: true,
        tray: pickedObjs.map((p) => ({ type: p.type, label: p.label, max: 3 })),
      },
      steps: [
        { id: 'induction', title: '경연 팬 조리', icon: '🔥', hint: '인덕션 전원(⏻)·화력(+)을 켜고 고른 재료를 팬에 넣어 볶아주세요!' },
        { id: 'plate', title: '심사위원 플레이팅', icon: '🏆', hint: '고른 재료와 소스로 심사위원을 놀라게 할 창작 플레이팅을 완성하세요!' },
      ],
    };

    showdownModal.classList.add('hidden');
    currentStepIdx = 0;
    homeScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    loadCurrentStep();
  }

  // ==================== NORMAL MISSION & GAMEPLAY ====================
  function startMission(levelNum) {
    currentShowdown = null;
    currentMission = Data.getMission(levelNum);
    currentStepIdx = 0;
    homeScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    loadCurrentStep();
  }

  function loadCurrentStep() {
    const step = currentMission.steps[currentStepIdx];
    stepTrackerEl.innerHTML = currentMission.steps.map((s, idx) => {
      const cls = idx < currentStepIdx ? 'done' : idx === currentStepIdx ? 'active' : '';
      return `<div class="step-pill ${cls}"><span>${idx < currentStepIdx ? '✓' : s.icon}</span><span class="step-text">${s.title}</span></div>`;
    }).join('');
    hintTextEl.textContent = `${currentMission.isShowdown ? '🏆 ' : `#${currentMission.level} `}${currentMission.name} — ${step.hint}`;
    const isLastStep = currentStepIdx >= currentMission.steps.length - 1;
    finishDishBtn.textContent = !isLastStep ? '다음 단계로! →' : (currentMission.isShowdown ? '🏆 심사위원에게 제출!' : '✨ 요리 완성하기!');
    finishDishBtn.classList.add('hidden');
    engine.loadStep(currentMission, currentStepIdx);
  }

  function handleStepComplete() {
    Audio.playStepComplete();
    const isLastStep = currentMission && currentStepIdx >= currentMission.steps.length - 1;
    hintTextEl.textContent = isLastStep ? '드디어 완성! 잠시 후 요리를 감상해요 ✨' : '정말 잘했어요! 다음 요리 단계로 넘어가요 ✨';
    setTimeout(() => {
      if (!currentMission) return;
      if (currentStepIdx < currentMission.steps.length - 1) {
        currentStepIdx++;
        loadCurrentStep();
      } else {
        finishCurrentPlay();
      }
    }, 820);
  }

  function finishCurrentPlay() {
    if (!currentMission) return;
    Audio.playDishComplete();
    if (currentMission.steps[currentStepIdx]?.id === 'plate' || !lastCapturedSnapshot) {
      lastCapturedSnapshot = engine.captureDishSnapshot();
    }
    const judgesEl = document.getElementById('celebrate-judges');

    if (currentMission.isShowdown && currentShowdown) {
      const score = 95 + Math.floor(Math.random() * 6); // 95..100!
      state.coins += currentShowdown.rewardCoins;
      state.stars += 5;
      state.clearedShowdowns[String(currentShowdown.round)] = { score, award: currentShowdown.award, dishName: currentMission.name };
      state.diary.unshift({
        level: `🏆 경연 ${currentShowdown.round}회`,
        name: currentMission.name,
        award: `${currentShowdown.award} (${score}점)`,
        date: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        snapshot: lastCapturedSnapshot,
      });
      Data.saveState(state);

      document.getElementById('celebrate-stars').textContent = `🏆 ${score}점 우승!`;
      document.getElementById('celebrate-img').src = lastCapturedSnapshot;
      document.getElementById('celebrate-title').textContent = `${currentMission.name}`;
      judgesEl.style.display = 'grid';
      judgesEl.innerHTML = `
        <div class="judge-card white"><strong>🤍 백수저 심사위원</strong><br/>"재료의 익힘과 밸런스가 아주 이븐(even)하네요. 생존입니다!"</div>
        <div class="judge-card black"><strong>🖤 흑수저 심사위원</strong><br/>"도혜 셰프님만의 독창적인 플레이팅에 반했습니다. ${currentShowdown.award} 수여!"</div>
      `;
      document.getElementById('celebrate-reward').textContent = `${currentShowdown.award} · 🪙 +${currentShowdown.rewardCoins} · ⭐ +5`;
      document.getElementById('celebrate-next-btn').style.display = 'none';
    } else {
      const lvKey = String(currentMission.level);
      const wasFirstClear = !state.clearedLevels[lvKey];
      state.coins += currentMission.rewardCoins;
      if (wasFirstClear) { state.clearedLevels[lvKey] = 3; state.stars += 3; }
      if (currentMission.level >= state.unlockedLevel && state.unlockedLevel < Data.TOTAL_MISSIONS) {
        state.unlockedLevel = currentMission.level + 1;
      }
      state.diary.unshift({
        level: `#${currentMission.level}`,
        name: currentMission.name,
        date: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        snapshot: lastCapturedSnapshot,
      });
      if (state.diary.length > 40) state.diary.pop();
      Data.saveState(state);

      document.getElementById('celebrate-stars').textContent = '⭐⭐⭐';
      document.getElementById('celebrate-img').src = lastCapturedSnapshot;
      document.getElementById('celebrate-title').textContent = `#${currentMission.level} ${currentMission.name} 완성!`;
      judgesEl.style.display = 'none';
      document.getElementById('celebrate-reward').textContent = `🪙 +${currentMission.rewardCoins} 코인 ${wasFirstClear ? '· ⭐ +3 별 · 다음 미션 열림!' : '획득!'}`;
      document.getElementById('celebrate-next-btn').style.display = currentMission.level < Data.TOTAL_MISSIONS ? 'inline-flex' : 'none';
    }

    celebrateModal.classList.remove('hidden');
    engine.stop();
  }

  function goHome() {
    engine.stop();
    currentMission = null;
    currentShowdown = null;
    gameScreen.classList.add('hidden');
    homeScreen.classList.remove('hidden');
    renderBookPage();
  }

  function openStudio() { document.getElementById('studio-coins').textContent = `🪙 ${state.coins}`; renderStudioContent(); studioModal.classList.remove('hidden'); pushBackState(); }
  function renderStudioContent() {
    document.getElementById('studio-coins').textContent = `🪙 ${state.coins}`;
    if (activeStudioTab === 'themes') {
      studioContent.innerHTML = `<div class="studio-grid">${Data.KITCHEN_THEMES.map((t) => {
        const unlocked = state.unlockedThemes.includes(t.id), equipped = state.activeTheme === t.id;
        return `<div class="studio-item ${equipped ? 'equipped' : ''}"><div><div style="font-weight:900;font-size:15px;">${t.name}</div><div style="font-size:12px;color:#85583D;margin-top:2px;">${t.desc}</div><div class="swatch-row">${t.preview.map((c) => `<span class="swatch-dot" style="background:${c}"></span>`).join('')}</div></div><button class="cozy-btn ${equipped ? 'cozy-btn-sage' : unlocked ? '' : 'cozy-btn-primary'}" data-buy-theme="${t.id}">${equipped ? '사용 중' : unlocked ? '적용' : `🪙 ${t.cost}`}</button></div>`;
      }).join('')}</div>`;
      studioContent.querySelectorAll('[data-buy-theme]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.buyTheme, item = Data.KITCHEN_THEMES.find((t) => t.id === id);
          if (state.unlockedThemes.includes(id)) { state.activeTheme = id; Audio.playUiTap(1.15); }
          else if (state.coins >= item.cost) { state.coins -= item.cost; state.unlockedThemes.push(id); state.activeTheme = id; Audio.playStepComplete(); }
          else { Audio.playUiTap(0.65); return; }
          Data.saveState(state); renderStudioContent(); renderBookPage();
        });
      });
    } else if (activeStudioTab === 'cloths') {
      studioContent.innerHTML = `<div class="studio-grid">${Data.TABLECLOTHS.map((c) => {
        const equipped = state.tablecloth === c.id;
        return `<div class="studio-item ${equipped ? 'equipped' : ''}"><div><div style="font-weight:900;font-size:15px;">${c.name}</div><div style="font-size:12px;color:#85583D;margin-top:2px;">${c.desc}</div><div class="swatch-row">${c.preview.map((col) => `<span class="swatch-dot" style="background:${col}"></span>`).join('')}</div></div><button class="cozy-btn ${equipped ? 'cozy-btn-sage' : 'cozy-btn-primary'}" data-pick-cloth="${c.id}">${equipped ? '사용 중' : '적용'}</button></div>`;
      }).join('')}</div>`;
      studioContent.querySelectorAll('[data-pick-cloth]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.tablecloth = btn.dataset.pickCloth;
          Data.saveState(state);
          Audio.playUiTap(1.15);
          applyTablecloth();
          renderStudioContent();
        });
      });
    } else if (activeStudioTab === 'tools') {
      const secs = [{ kind: 'knife', title: '🔪 셰프 칼' }, { kind: 'whisk', title: '🥣 거품기 & 조리도구' }, { kind: 'plate', title: '🍽️ 핸드메이드 도자기' }];
      studioContent.innerHTML = secs.map((sec) => `<div class="tool-section-title">${sec.title}</div><div class="studio-grid">${Data.TOOL_UPGRADES[sec.kind].map((tool, idx) => {
        const unlocked = state.unlockedTools[sec.kind].includes(idx), equipped = state.tools[sec.kind] === idx;
        return `<div class="studio-item ${equipped ? 'equipped' : ''}"><div style="font-weight:900;font-size:14px;">${tool.name}</div><button class="cozy-btn ${equipped ? 'cozy-btn-sage' : unlocked ? '' : 'cozy-btn-primary'}" data-tool-kind="${sec.kind}" data-tool-idx="${idx}">${equipped ? '장착 중' : unlocked ? '장착' : `🪙 ${tool.cost}`}</button></div>`;
      }).join('')}</div>`).join('');
      studioContent.querySelectorAll('[data-tool-kind]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const kind = btn.dataset.toolKind, idx = Number(btn.dataset.toolIdx), item = Data.TOOL_UPGRADES[kind][idx];
          if (state.unlockedTools[kind].includes(idx)) { state.tools[kind] = idx; Audio.playUiTap(1.15); }
          else if (state.coins >= item.cost) { state.coins -= item.cost; state.unlockedTools[kind].push(idx); state.tools[kind] = idx; Audio.playStepComplete(); }
          else { Audio.playUiTap(0.65); return; }
          Data.saveState(state); renderStudioContent(); renderBookPage();
        });
      });
    } else {
      studioContent.innerHTML = `<div class="studio-grid">${Data.KITCHEN_DECOR.map((d) => {
        const unlocked = state.unlockedDecor.includes(d.id), active = state.activeDecor.includes(d.id);
        return `<div class="studio-item ${active ? 'equipped' : ''}"><div><div style="font-weight:900;font-size:15px;">${d.icon} ${d.name}</div><div style="font-size:12px;color:#85583D;margin-top:2px;">${d.desc}</div></div><button class="cozy-btn ${active ? 'cozy-btn-sage' : unlocked ? '' : 'cozy-btn-primary'}" data-decor-id="${d.id}">${active ? '배치 중' : unlocked ? '배치' : `🪙 ${d.cost}`}</button></div>`;
      }).join('')}</div>`;
      studioContent.querySelectorAll('[data-decor-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.decorId, item = Data.KITCHEN_DECOR.find((d) => d.id === id);
          let actionMsg = '';
          if (state.unlockedDecor.includes(id)) {
            if (state.activeDecor.includes(id)) {
              state.activeDecor = state.activeDecor.filter((x) => x !== id);
              actionMsg = `${item.icon} ${item.name} 배치를 해제했어요.`;
            } else {
              state.activeDecor.push(id);
              actionMsg = `${item.icon} ${item.name} 배치 완료! 홈 & 주방에 적용됨`;
            }
            Audio.playUiTap(1.1);
          } else if (state.coins >= item.cost) {
            state.coins -= item.cost;
            state.unlockedDecor.push(id);
            state.activeDecor.push(id);
            actionMsg = `✨ ${item.icon} ${item.name} 구매 및 배치 완료!`;
            Audio.playStepComplete();
          } else {
            Audio.playUiTap(0.65);
            showToast(`🪙 코인이 부족해요! (필요: ${item.cost})`);
            return;
          }
          Data.saveState(state);
          applyDecorProps();
          renderStudioContent();
          renderBookPage();
          showToast(actionMsg);
        });
      });
    }
  }

  function pushBackState() {
    try { history.pushState({ app: 'active' }, ''); } catch (_) {}
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.add('hidden');
  }

  function handleBackAction(fromPopState, isWebOSBack) {
    // 1. Close topmost open modal first
    const modalOrder = [celebrateModal, settingsModal, cafeModal, musicModal, showdownModal, studioModal, diaryModal, tocModal];
    for (const m of modalOrder) {
      if (m && !m.classList.contains('hidden')) {
        Audio.playUiTap(0.9);
        m.classList.add('hidden');
        return true;
      }
    }
    // 2. If in gameplay screen, go back to recipe book
    if (gameScreen && !gameScreen.classList.contains('hidden')) {
      Audio.playUiTap(0.9);
      goHome();
      return true;
    }
    // 3. On home screen with no open modal: let LG webOS exit / return cleanly!
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'STANBYME_EXIT' }, '*');
        return true;
      }
      if (window.webOSSystem && typeof window.webOSSystem.platformBack === 'function') {
        window.webOSSystem.platformBack();
        return true;
      }
      if (window.webOS && typeof window.webOS.platformBack === 'function') {
        window.webOS.platformBack();
        return true;
      }
      if (window.PalmSystem && typeof window.PalmSystem.platformBack === 'function') {
        window.PalmSystem.platformBack();
        return true;
      }
      if (isWebOSBack || fromPopState) {
        if (typeof window.close === 'function') window.close();
      }
    } catch (_) {}
    return false;
  }

  function openCafeModal() {
    renderCafeMenu();
    cafeModal.classList.remove('hidden');
    pushBackState();
  }

  function renderCafeMenu() {
    if (!cafeMenuGrid) return;
    cafeMenuGrid.innerHTML = Data.CAFE_MENU.map((item) => {
      const active = item.id === state.selectedSnack;
      return `
        <button class="cafe-menu-card ${active ? 'active' : ''}" data-cafe-id="${item.id}" type="button">
          <span class="cm-icon">${item.icon}</span>
          <span class="cm-name">${item.name}</span>
          <span class="cm-tag">${active ? '선택됨 ✓' : item.tag}</span>
        </button>
      `;
    }).join('');
    cafeMenuGrid.querySelectorAll('[data-cafe-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.cafeId;
        const item = Data.CAFE_MENU.find((x) => x.id === id);
        if (!item) return;
        state.selectedSnack = id;
        Data.saveState(state);
        updateSideProps();
        renderCafeMenu();
        closeModal(cafeModal);
        enjoyCafeItem(item);
      });
    });
  }

  function openDiary() {
    if (!state.diary.length) {
      diaryContent.innerHTML = `<div style="text-align:center; padding:42px 16px; color:#85583D; font-weight:700;"><div style="font-size:44px; margin-bottom:10px;">📖</div>아직 완성한 요리가 없어요!<br/>1번 요리나 흑백요리사 경연대회에 도전해보세요!</div>`;
    } else {
      diaryContent.innerHTML = `<div class="diary-grid">${state.diary.map((e) => `
        <div class="diary-card">
          <img src="${e.snapshot}" alt="${e.name}" />
          <div class="diary-meta">${e.level} ${e.name}</div>
          ${e.award ? `<div class="diary-award-tag">${e.award}</div>` : ''}
          <div class="diary-date">${e.date}</div>
        </div>
      `).join('')}</div>`;
    }
    diaryModal.classList.remove('hidden');
    pushBackState();
  }

  window.addEventListener('DOMContentLoaded', init);
})();
