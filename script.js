(function () {
  'use strict';

  /* ============================================================================
     1. ТҰРАҚТЫЛАР ЖӘНЕ БАЗАЛЫҚ КӨМЕКШІЛЕР
     ============================================================================ */
  const THEME_KEY = 'flashcards_theme';
  const ORBIT_SETTINGS_KEY = 'kk_flashcards_orbit_v1';
  const DEFAULT_ORBIT_SETTINGS = { dotSize: 7, glowLevel: 45 };

  const DB_NAME = 'FlashCardsKazakhDB';
  const DB_VERSION = 2;
  const CARDS_STORE = 'cards';
  const IMAGES_STORE = 'images';

  const Q_A_SEP = '[SrQjB]';
  const A_E_SEP = '[TsNdRm]';
  const IMG_TOKEN_RE = /\[IMG:(\d+)\]/g;

  const X_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
  const PLUS_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>';
  const CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

  const PLACEHOLDER_TEXT = {
    question: 'Мәтін қосу үшін 2 рет басыңыз',
    answer: 'Мәтін қосу үшін 2 рет басыңыз',
    explanation: 'Түсіндірме қосу үшін 2 рет басыңыз'
  };

  /* ============================================================================
     2. DOM ЭЛЕМЕНТТЕРІ
     ============================================================================ */
  const el = {
    // Жоғарғы панель
    themeToggleBtn: document.getElementById('theme-toggle-btn'),
    iconSun: document.getElementById('icon-sun'),
    iconMoon: document.getElementById('icon-moon'),
    dataMenuWrapper: document.getElementById('data-menu-wrapper'),
    dataMenuBtn: document.getElementById('data-menu-btn'),
    dataMenuDropdown: document.getElementById('data-menu-dropdown'),
    btnExportJson: document.getElementById('btn-export-json'),
    btnImportJson: document.getElementById('btn-import-json'),
    menuClearDivider: document.getElementById('menu-clear-divider'),
    btnClearAll: document.getElementById('btn-clear-all'),
    importFileInput: document.getElementById('import-file-input'),
    mainOrbit: document.getElementById('main-orbit'),

    // Скроллер және 3 бет
    scroller: document.getElementById('scroller'),
    pageAdd: document.getElementById('page-add'),
    pageList: document.getElementById('page-list'),
    pageStudy: document.getElementById('page-study'),

    // 0-бет: Қосу
    inputSubject: document.getElementById('input-subject'),
    subjectSuggestions: document.getElementById('subject-suggestions'),
    selectExistingSubject: document.getElementById('select-existing-subject'),
    inputTopic: document.getElementById('input-topic'),
    topicSuggestions: document.getElementById('topic-suggestions'),
    selectExistingTopic: document.getElementById('select-existing-topic'),
    btnFillExample: document.getElementById('btn-fill-example'),
    btnInsertRow: document.getElementById('btn-insert-row'),
    bulkValidationBar: document.getElementById('bulk-validation-bar'),
    bulkValidationText: document.getElementById('bulk-validation-text'),
    bulkInput: document.getElementById('bulk-input'),
    bulkImagesPreview: document.getElementById('bulk-images-preview'),
    btnSaveBulk: document.getElementById('btn-save-bulk'),

    // 1-бет: Тізім
    listCountPill: document.getElementById('list-count-pill'),
    filterSubject: document.getElementById('filter-subject'),
    filterTopic: document.getElementById('filter-topic'),
    sortSelect: document.getElementById('sort-select'),
    btnSortShuffle: document.getElementById('btn-sort-shuffle'),
    btnSortMistakesDesc: document.getElementById('btn-sort-mistakes-desc'),
    filteredCountBadge: document.getElementById('filtered-count-badge'),
    btnStartStudyInline: document.getElementById('btn-start-study-inline'),
    cardsList: document.getElementById('cards-list'),
    emptyState: document.getElementById('empty-state'),
    emptyStateTitle: document.getElementById('empty-state-title'),
    emptyStateDesc: document.getElementById('empty-state-desc'),
    btnEmptyAdd: document.getElementById('btn-empty-add'),
    btnEmptyImport: document.getElementById('btn-empty-import'),

    // 2-бет: Жаттығу
    studyBackBtn: document.getElementById('study-back-btn'),
    studyEmpty: document.getElementById('study-empty'),
    btnStudyEmptyList: document.getElementById('btn-study-empty-list'),
    btnStudyEmptyAdd: document.getElementById('btn-study-empty-add'),
    studyActive: document.getElementById('study-active'),
    studyContextInfo: document.getElementById('study-context-info'),
    modeBtnAll: document.getElementById('mode-btn-all'),
    modeBtn20: document.getElementById('mode-btn-20'),
    roundsSelectorWrap: document.getElementById('rounds-selector-wrap'),
    roundsButtons: document.getElementById('rounds-buttons'),
    studyProgressText: document.getElementById('study-progress-text'),
    studyListNumber: document.getElementById('study-list-number'),
    studyCardMistakes: document.getElementById('study-card-mistakes'),
    studyCardReviews: document.getElementById('study-card-reviews'),
    studyProgressBar: document.getElementById('study-progress-bar'),
    studyCompletedBox: document.getElementById('study-completed-box'),
    completedTitle: document.getElementById('completed-title'),
    completedSubtitle: document.getElementById('completed-subtitle'),
    completedKnownCount: document.getElementById('completed-known-count'),
    completedUnknownCount: document.getElementById('completed-unknown-count'),
    btnRestartRound: document.getElementById('btn-restart-round'),
    restartRoundLabel: document.getElementById('restart-round-label'),
    flashcardWrapper: document.getElementById('flashcard-wrapper'),
    flashcardBox: document.getElementById('flashcard-box'),
    cardSideBadge: document.getElementById('card-side-badge'),
    studyCardTags: document.getElementById('study-card-tags'),
    cardContentArea: document.getElementById('card-content-area'),
    cardTextDisplay: document.getElementById('card-text-display'),
    cardImageDisplay: document.getElementById('card-image-display'),
    cardImgElement: document.getElementById('card-img-element'),
    btnRemoveStudyImage: document.getElementById('btn-remove-study-image'),
    cardHintFooter: document.getElementById('card-hint-footer'),
    btnStudyPrev: document.getElementById('btn-study-prev'),
    btnStudyUnknown: document.getElementById('btn-study-unknown'),
    btnStudyKnown: document.getElementById('btn-study-known'),
    btnStudyNext: document.getElementById('btn-study-next'),

    // Карточка толық көру / өңдеу модалы (+)
    cardDetailModal: document.getElementById('card-detail-modal'),
    detailModalClose: document.getElementById('detail-modal-close'),
    detailModalMeta: document.getElementById('detail-modal-meta'),
    detailSectionQuestion: document.getElementById('detail-section-question'),
    detailQuestionText: document.getElementById('detail-question-text'),
    detailQuestionImageWrap: document.getElementById('detail-question-image-wrap'),
    detailSectionAnswer: document.getElementById('detail-section-answer'),
    detailAnswerText: document.getElementById('detail-answer-text'),
    detailAnswerImageWrap: document.getElementById('detail-answer-image-wrap'),
    detailSectionExplanation: document.getElementById('detail-section-explanation'),
    detailExplanationText: document.getElementById('detail-explanation-text'),
    detailExplanationImagesWrap: document.getElementById('detail-explanation-images-wrap'),

    // Толық экранды Түсіндірме беті
    explanationOverlay: document.getElementById('explanation-overlay'),
    explanationCloseBtn: document.getElementById('explanation-close-btn'),
    explanationScrollBody: document.getElementById('explanation-scroll-body'),
    explanationText: document.getElementById('explanation-text'),
    explanationImages: document.getElementById('explanation-images'),
    explanationPrevBtn: document.getElementById('explanation-prev-btn'),
    explanationNextBtn: document.getElementById('explanation-next-btn'),

    // Шеңбер баптауы модалы
    orbitSettingsModal: document.getElementById('orbit-settings-modal'),
    orbitModalClose: document.getElementById('orbit-modal-close'),
    previewOrbit: document.getElementById('preview-orbit'),
    dotSizeRange: document.getElementById('dot-size-range'),
    dotSizeVal: document.getElementById('dot-size-val'),
    glowRange: document.getElementById('glow-range'),
    glowVal: document.getElementById('glow-val'),
    orbitResetBtn: document.getElementById('orbit-reset-btn'),
    orbitDoneBtn: document.getElementById('orbit-done-btn'),

    // Растау / Импорт / Сурет үлкейту / Toast
    confirmModal: document.getElementById('confirm-modal'),
    confirmCancelBtn: document.getElementById('confirm-cancel-btn'),
    confirmOkBtn: document.getElementById('confirm-ok-btn'),
    importModal: document.getElementById('import-modal'),
    importPreviewText: document.getElementById('import-preview-text'),
    importCancelBtn: document.getElementById('import-cancel-btn'),
    importMergeBtn: document.getElementById('import-merge-btn'),
    importReplaceBtn: document.getElementById('import-replace-btn'),
    imageModal: document.getElementById('image-modal'),
    modalImgSrc: document.getElementById('modal-img-src'),
    imageModalClose: document.getElementById('image-modal-close'),
    toastContainer: document.getElementById('toast-container')
  };

  const pages = [el.pageAdd, el.pageList, el.pageStudy];
  const mainDotEls = [0, 1, 2].map((i) => el.mainOrbit.querySelector(`.tri-dot[data-dot="${i}"]`));
  const previewDotEls = [0, 1, 2].map((i) => el.previewOrbit.querySelector(`.tri-dot[data-dot="${i}"]`));

  /* ============================================================================
     3. ҚОЛДАНБА КҮЙІ (STATE)
     ============================================================================ */
  let db = null;
  let dbInitPromise = null;
  const imageUrlCache = new Map(); // imageId -> ObjectURL

  let allCards = [];
  let filterSubject = '__ALL__';
  let filterTopic = '__ALL__';
  let currentSort = 'default';
  let randomOrderIds = [];

  // 0-бет: уақытша [IMG:n] суреттер
  const pendingBulkImages = new Map(); // num -> { num, blob, mimeType, objectUrl }
  let nextBulkImageCounter = 1;

  // Бірыңғай 2-клик «Тағы бас» жою таймерлері
  const armedDeleteMap = new Map(); // key -> { timerId, btnEl }

  // 3-беттік шексіз свайп күйі
  let activePageIndex = 1; // 0: Қосу, 1: Тізім (әдепкі), 2: Жаттығу
  let virtualIndex = 0;
  let isTouching = false;
  let isRepositioning = false;
  let rafPending = false;
  let settleTimer = null;
  let mouseCandidate = false;
  let mouseDragging = false;
  let mouseStartX = 0;
  let mouseStartY = 0;
  let mouseStartScrollLeft = 0;

  // Орбита баптаулары және Live Preview
  let orbitSettings = loadOrbitSettings();
  let previewTarget = 0;
  let previewCurrent = 0;
  let previewRafId = null;

  // Жаттығу сессиясы
  let needsFreshStudySession = true;
  let studyMode = 'all'; // 'all' | 'round20'
  let selectedRoundIndex = 0;
  let studyQueue = [];
  let studyQueueListNumbers = [];
  let currentStudyIndex = 0;
  let isFlipped = false;
  let isRoundCompleted = false;
  let sessionKnownCount = 0;
  let sessionUnknownCount = 0;
  const completedRoundsInSession = new Set();

  // Жаттығу 3 рет басып өңдеу (triple-tap / triple-click)
  let studyTapCount = 0;
  let studyTapTimer = null;
  let studyTapInitialFlipped = false;
  let studyTapStartX = 0;
  let studyTapStartY = 0;

  // Ашық модалдар күйі
  let activeDetailCardId = null;
  let pendingImportPayload = null;

  /* ============================================================================
     4. КҮН / ТҮН ТАҚЫРЫБЫ
     ============================================================================ */
  function syncThemeIcons() {
    const theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    el.iconSun.classList.toggle('is-hidden', theme !== 'dark');
    el.iconMoon.classList.toggle('is-hidden', theme !== 'light');
  }

  function applyTheme(theme) {
    const safeTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', safeTheme);
    try {
      localStorage.setItem(THEME_KEY, safeTheme);
    } catch (_) {}
    syncThemeIcons();
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'light' ? 'dark' : 'light');
  }

  /* ============================================================================
     5. INDEXEDDB (FlashCardsKazakhDB v2) ЖӘНЕ OBJECT URL КЭШІ
     ============================================================================ */
  function ensureDB() {
    if (db) return Promise.resolve(db);
    if (dbInitPromise) return dbInitPromise;

    dbInitPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        dbInitPromise = null;
        reject(new Error('Бұл браузерде IndexedDB қолдауы жоқ.'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const database = event.target.result;
        if (!database.objectStoreNames.contains(CARDS_STORE)) {
          const cardStore = database.createObjectStore(CARDS_STORE, { keyPath: 'id', autoIncrement: true });
          cardStore.createIndex('createdAt', 'createdAt', { unique: false });
        }
        if (!database.objectStoreNames.contains(IMAGES_STORE)) {
          database.createObjectStore(IMAGES_STORE, { keyPath: 'id' });
        }
      };

      request.onblocked = () => {
        showToast('Басқа қойындыда ашық тұрған ескі бетті жабыңыз.', 'warning');
      };

      request.onsuccess = (event) => {
        db = event.target.result;
        db.onversionchange = () => {
          db.close();
          db = null;
          dbInitPromise = null;
        };
        db.onclose = () => {
          db = null;
          dbInitPromise = null;
        };
        resolve(db);
      };

      request.onerror = (event) => {
        dbInitPromise = null;
        reject(event.target.error || new Error('IndexedDB базасы ашылмады'));
      };
    });

    return dbInitPromise;
  }

  function generateImageId() {
    return 'img_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
  }

  async function getAllCardsFromDB() {
    const database = await ensureDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction([CARDS_STORE], 'readonly');
      const req = tx.objectStore(CARDS_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function getAllImagesFromDB() {
    const database = await ensureDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction([IMAGES_STORE], 'readonly');
      const req = tx.objectStore(IMAGES_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveImageBlobToDB(id, blob, mimeType) {
    if (!blob || !(blob instanceof Blob) || blob.size === 0) {
      throw new Error('Бос немесе жарамсыз сурет Blob');
    }
    const database = await ensureDB();
    return new Promise((resolve, reject) => {
      const finalMime = mimeType || blob.type || 'image/png';
      const tx = database.transaction([IMAGES_STORE], 'readwrite');
      const record = {
        id: id,
        blob: blob,
        mimeType: finalMime,
        size: blob.size,
        createdAt: Date.now()
      };
      tx.objectStore(IMAGES_STORE).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deleteImageFromDB(id) {
    if (!id) return;
    revokeImageUrl(id);
    const database = await ensureDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction([IMAGES_STORE], 'readwrite');
      tx.objectStore(IMAGES_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function addCardsToDB(cardsArray) {
    const database = await ensureDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction([CARDS_STORE], 'readwrite');
      const store = tx.objectStore(CARDS_STORE);
      const now = Date.now();

      cardsArray.forEach((card, idx) => {
        store.add({
          question: typeof card.question === 'string' ? card.question : '',
          answer: typeof card.answer === 'string' ? card.answer : '',
          explanation: typeof card.explanation === 'string' ? card.explanation : '',
          subject: (card.subject || '').trim(),
          topic: (card.topic || '').trim(),
          mistakes: Number.isFinite(card.mistakes) ? card.mistakes : 0,
          reviewCount: Number.isFinite(card.reviewCount) ? card.reviewCount : 0,
          questionImageId: card.questionImageId || null,
          answerImageId: card.answerImageId || null,
          explanationImageIds: Array.isArray(card.explanationImageIds) ? card.explanationImageIds.filter(Boolean) : [],
          createdAt: card.createdAt || (now + idx)
        });
      });

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function updateCardInDB(card) {
    const database = await ensureDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction([CARDS_STORE], 'readwrite');
      tx.objectStore(CARDS_STORE).put(card);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deleteCardFromDB(id) {
    const database = await ensureDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction([CARDS_STORE], 'readwrite');
      tx.objectStore(CARDS_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function clearAllDataFromDB() {
    clearAllImageUrlCache();
    const database = await ensureDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction([CARDS_STORE, IMAGES_STORE], 'readwrite');
      tx.objectStore(CARDS_STORE).clear();
      tx.objectStore(IMAGES_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  function revokeImageUrl(imageId) {
    if (imageUrlCache.has(imageId)) {
      URL.revokeObjectURL(imageUrlCache.get(imageId));
      imageUrlCache.delete(imageId);
    }
  }

  function clearAllImageUrlCache() {
    for (const url of imageUrlCache.values()) {
      URL.revokeObjectURL(url);
    }
    imageUrlCache.clear();
  }

  function setImageUrlFromBlob(imageId, blob) {
    revokeImageUrl(imageId);
    if (blob instanceof Blob && blob.size > 0) {
      const objUrl = URL.createObjectURL(blob);
      imageUrlCache.set(imageId, objUrl);
      return objUrl;
    }
    return null;
  }

  function getImageObjectUrl(imageId) {
    if (!imageId) return null;
    return imageUrlCache.get(imageId) || null;
  }

  async function loadAllImagesToObjectUrlCache() {
    clearAllImageUrlCache();
    const imageRecords = await getAllImagesFromDB();
    for (const rec of imageRecords) {
      if (!rec || !rec.id) continue;
      let blob = rec.blob;
      if (blob instanceof ArrayBuffer) {
        blob = new Blob([blob], { type: rec.mimeType || 'image/png' });
      } else if (blob instanceof Blob && !blob.type && rec.mimeType) {
        blob = new Blob([blob], { type: rec.mimeType });
      }
      if (blob instanceof Blob && blob.size > 0) {
        setImageUrlFromBlob(rec.id, blob);
      }
    }
  }

  async function migrateLegacyDataIfNeeded() {
    const cards = await getAllCardsFromDB();
    for (const card of cards) {
      let changed = false;

      if (typeof card.question !== 'string') { card.question = ''; changed = true; }
      if (typeof card.answer !== 'string') { card.answer = ''; changed = true; }
      if (typeof card.explanation !== 'string') { card.explanation = ''; changed = true; }
      if (typeof card.subject !== 'string') { card.subject = ''; changed = true; }
      if (typeof card.topic !== 'string') { card.topic = ''; changed = true; }
      if (typeof card.mistakes !== 'number') { card.mistakes = 0; changed = true; }
      if (typeof card.reviewCount !== 'number') { card.reviewCount = 0; changed = true; }
      if (card.questionImageId === undefined) { card.questionImageId = null; changed = true; }
      if (card.answerImageId === undefined) { card.answerImageId = null; changed = true; }
      if (!Array.isArray(card.explanationImageIds)) {
        card.explanationImageIds = [];
        changed = true;
      }

      if (typeof card.questionImage === 'string' && card.questionImage.startsWith('data:')) {
        try {
          const { blob, mimeType } = dataUrlToBlob(card.questionImage);
          if (blob && blob.size > 0) {
            const newId = generateImageId();
            await saveImageBlobToDB(newId, blob, mimeType);
            card.questionImageId = newId;
          }
        } catch (err) {
          console.warn('Ескі сұрақ суретін көшіру қатесі:', err);
        }
        delete card.questionImage;
        changed = true;
      }

      if (typeof card.answerImage === 'string' && card.answerImage.startsWith('data:')) {
        try {
          const { blob, mimeType } = dataUrlToBlob(card.answerImage);
          if (blob && blob.size > 0) {
            const newId = generateImageId();
            await saveImageBlobToDB(newId, blob, mimeType);
            card.answerImageId = newId;
          }
        } catch (err) {
          console.warn('Ескі жауап суретін көшіру қатесі:', err);
        }
        delete card.answerImage;
        changed = true;
      }

      if (changed) {
        await updateCardInDB(card);
      }
    }
  }

  /* ============================================================================
     6. БИНАРЛЫҚ BLOB <-> BASE64 КОНВЕРТАЦИЯСЫ
     ============================================================================ */
  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      if (!blob || !(blob instanceof Blob) || blob.size === 0) {
        reject(new Error('Бос сурет дерегі'));
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        try {
          const result = reader.result;
          if (typeof result !== 'string') {
            reject(new Error('FileReader нәтижесі жарамсыз'));
            return;
          }
          const commaIdx = result.indexOf(',');
          resolve(commaIdx !== -1 ? result.slice(commaIdx + 1) : result);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(reader.error || new Error('Файлды оқу қатесі'));
      reader.readAsDataURL(blob);
    });
  }

  function base64ToBlob(base64Input, fallbackMimeType = 'image/png') {
    if (typeof base64Input !== 'string' || !base64Input.trim()) {
      throw new Error('Base64 дерегі бос');
    }
    let mimeType = fallbackMimeType || 'image/png';
    let pureBase64 = base64Input.trim();

    if (pureBase64.startsWith('data:')) {
      const match = pureBase64.match(/^data:([^;]+);base64,(.*)$/s);
      if (match) {
        mimeType = match[1] || mimeType;
        pureBase64 = match[2];
      }
    }

    pureBase64 = pureBase64.replace(/\s+/g, '');
    const binaryString = atob(pureBase64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const blob = new Blob([bytes], { type: mimeType });
    if (blob.size === 0) {
      throw new Error('Қалпына келтірілген Blob бос');
    }
    return { blob, mimeType };
  }

  function dataUrlToBlob(dataUrl) {
    return base64ToBlob(dataUrl, 'image/png');
  }

  function extractImageFileFromClipboard(event) {
    const clipboardData = event.clipboardData || window.clipboardData;
    if (!clipboardData || !clipboardData.items) return null;
    for (let i = 0; i < clipboardData.items.length; i++) {
      if (clipboardData.items[i].type && clipboardData.items[i].type.indexOf('image') !== -1) {
        return clipboardData.items[i].getAsFile();
      }
    }
    return null;
  }

  async function fileToDetachedBlob(imageFile) {
    const mimeType = imageFile.type || 'image/png';
    const buf = await imageFile.arrayBuffer();
    const blob = new Blob([buf], { type: mimeType });
    if (blob.size === 0) throw new Error('Бос сурет файлы');
    return { blob, mimeType };
  }

  /* ============================================================================
     7. ШЕҢБЕР БАПТАУЛАРЫ ЖӘНЕ 60 FPS ШЕКСІЗ 3 БЕТТІК СВАЙП ҚОЗҒАЛТҚЫШЫ
     ============================================================================ */
  function loadOrbitSettings() {
    try {
      const raw = localStorage.getItem(ORBIT_SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_ORBIT_SETTINGS };
      const parsed = JSON.parse(raw);
      const parsedDot = Number(parsed.dotSize);
      const parsedGlow = Number(parsed.glowLevel);
      return {
        dotSize: Number.isFinite(parsedDot)
          ? Math.min(11, Math.max(4, parsedDot))
          : DEFAULT_ORBIT_SETTINGS.dotSize,
        glowLevel: Number.isFinite(parsedGlow)
          ? Math.min(100, Math.max(0, parsedGlow))
          : DEFAULT_ORBIT_SETTINGS.glowLevel
      };
    } catch (_) {
      return { ...DEFAULT_ORBIT_SETTINGS };
    }
  }

  function saveOrbitSettings() {
    try {
      localStorage.setItem(ORBIT_SETTINGS_KEY, JSON.stringify(orbitSettings));
    } catch (_) {}
  }

  function getOrbitRadius(dotSize) {
    return Math.min(11.5, Math.max(4, (dotSize + 2.4) / 1.732));
  }

  function renderOrbitDots(dotEls, continuousOffset) {
    const radius = getOrbitRadius(orbitSettings.dotSize);
    const glowNorm = orbitSettings.glowLevel / 100;

    for (let i = 0; i < 3; i++) {
      const angleDeg = -90 + (i - 1 - continuousOffset) * 120;
      const rad = (angleDeg * Math.PI) / 180;
      const x = radius * Math.cos(rad);
      const y = radius * Math.sin(rad);

      const rawTop = Math.max(0, -Math.sin(rad));
      const topness = Math.pow(rawTop, 4);

      const dotEl = dotEls[i];
      dotEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      dotEl.style.setProperty('--topness', topness.toFixed(3));
      dotEl.style.setProperty('--glow-op', (topness * glowNorm).toFixed(3));
      dotEl.style.setProperty('--glow-sc', (0.65 + 0.55 * glowNorm * topness).toFixed(3));
    }
  }

  function applyOrbitVisualSettings() {
    document.documentElement.style.setProperty('--dot-size', `${orbitSettings.dotSize}px`);
    el.dotSizeRange.value = String(orbitSettings.dotSize);
    el.dotSizeVal.textContent = `${orbitSettings.dotSize.toFixed(1)} px`;
    el.glowRange.value = String(orbitSettings.glowLevel);
    el.glowVal.textContent = `${Math.round(orbitSettings.glowLevel)}%`;
    updateOrbit();
    renderOrbitDots(previewDotEls, previewCurrent);
  }

  function updateOrbit() {
    const pageWidth = el.scroller.clientWidth || window.innerWidth || 1;
    const continuousOffset = virtualIndex + (el.scroller.scrollLeft - pageWidth) / pageWidth;
    renderOrbitDots(mainDotEls, continuousOffset);
  }

  function applyPageOrders() {
    const leftIdx = (activePageIndex + 2) % 3;
    const centerIdx = activePageIndex;
    const rightIdx = (activePageIndex + 1) % 3;

    pages[leftIdx].style.order = '1';
    pages[centerIdx].style.order = '2';
    pages[rightIdx].style.order = '3';
  }

  function centerScroller() {
    const pageWidth = el.scroller.clientWidth || window.innerWidth || 1;
    isRepositioning = true;
    el.scroller.scrollLeft = pageWidth;
    requestAnimationFrame(() => {
      isRepositioning = false;
      updateOrbit();
    });
  }

  function onActivePageChanged(prevPage, nextPage) {
    closeDataMenu();

    // Егер Жаттығу бетінен ← батырмасымен шығып кетсек, артта жаңа сессияны алдын ала дайындап қоямыз
    if (prevPage === 2 && needsFreshStudySession) {
      initStudySession();
    }

    if (nextPage === 0) {
      updateSubjectAndTopicControls();
    } else if (nextPage === 1) {
      renderCardsList();
    } else if (nextPage === 2) {
      if (needsFreshStudySession || studyQueue.length === 0) {
        initStudySession();
        needsFreshStudySession = false;
      } else {
        syncStudyQueueWithMaster();
        renderStudyView();
      }
    }
  }

  function settleInfiniteScroll() {
    if (isTouching || mouseDragging) return;
    const pageWidth = el.scroller.clientWidth || window.innerWidth || 1;
    const slot = Math.round(el.scroller.scrollLeft / pageWidth);
    const prevPage = activePageIndex;

    if (slot === 0) {
      activePageIndex = (activePageIndex + 2) % 3;
      virtualIndex -= 1;
      applyPageOrders();
      isRepositioning = true;
      el.scroller.scrollLeft = pageWidth;
      isRepositioning = false;
      updateOrbit();
    } else if (slot === 2) {
      activePageIndex = (activePageIndex + 1) % 3;
      virtualIndex += 1;
      applyPageOrders();
      isRepositioning = true;
      el.scroller.scrollLeft = pageWidth;
      isRepositioning = false;
      updateOrbit();
    }

    if (activePageIndex !== prevPage) {
      onActivePageChanged(prevPage, activePageIndex);
    }
  }

  function navigateToPage(targetIdx) {
    const pageWidth = el.scroller.clientWidth || window.innerWidth || 1;
    const currentSlot = Math.round(el.scroller.scrollLeft / pageWidth);
    if (currentSlot !== 1 && !isTouching && !mouseDragging) {
      settleInfiniteScroll();
    }

    if (targetIdx === activePageIndex) {
      if (targetIdx === 2 && needsFreshStudySession) {
        initStudySession();
        needsFreshStudySession = false;
      }
      return;
    }

    // Жаттығу бетіне өтерде жаңа сессия қажет болса, сырғымай тұрып бірден дайындау
    if (targetIdx === 2 && needsFreshStudySession) {
      initStudySession();
      needsFreshStudySession = false;
    }

    const leftIdx = (activePageIndex + 2) % 3;
    const rightIdx = (activePageIndex + 1) % 3;

    if (targetIdx === leftIdx) {
      el.scroller.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (targetIdx === rightIdx) {
      el.scroller.scrollTo({ left: pageWidth * 2, behavior: 'smooth' });
    }
  }

  /* ============================================================================
     8. БІРЫҢҒАЙ 2-КЛИК «ТАҒЫ БАС» ЖОЮ МЕХАНИЗМІ (TOAST-СЫЗ)
     ============================================================================ */
  function disarmDeleteKey(key) {
    const entry = armedDeleteMap.get(key);
    if (!entry) return;
    clearTimeout(entry.timerId);
    armedDeleteMap.delete(key);
    if (entry.btnEl && entry.btnEl.isConnected) {
      entry.btnEl.classList.remove('is-armed');
      entry.btnEl.innerHTML = X_SVG;
    }
  }

  function disarmDeletesByPrefix(prefixes) {
    for (const [key, entry] of armedDeleteMap.entries()) {
      if (prefixes.some((p) => key.startsWith(p))) {
        clearTimeout(entry.timerId);
        if (entry.btnEl && entry.btnEl.isConnected) {
          entry.btnEl.classList.remove('is-armed');
          entry.btnEl.innerHTML = X_SVG;
        }
        armedDeleteMap.delete(key);
      }
    }
  }

  async function handleArmedDelete(event, key, btnEl, onConfirmAsync) {
    if (event) event.stopPropagation();

    if (armedDeleteMap.has(key)) {
      const entry = armedDeleteMap.get(key);
      clearTimeout(entry.timerId);
      armedDeleteMap.delete(key);
      try {
        await onConfirmAsync();
      } catch (err) {
        console.error('Өшіру қатесі:', err);
        showToast('Өшіру кезінде қате шықты.', 'error');
      }
      return;
    }

    // 1-рет басқанда: toast ШЫҚПАЙДЫ, батырма ішінде «Тағы бас» жазуы шығады
    btnEl.classList.add('is-armed');
    btnEl.textContent = 'Тағы бас';

    const timerId = setTimeout(() => {
      armedDeleteMap.delete(key);
      if (btnEl && btnEl.isConnected) {
        btnEl.classList.remove('is-armed');
        btnEl.innerHTML = X_SVG;
      }
    }, 3500);

    armedDeleteMap.set(key, { timerId, btnEl });
  }

  /* ============================================================================
     9. ТҮСІНДІРМЕ ЖАРАМДЫЛЫҒЫ ЖӘНЕ МОДАЛ КҮЙІ КӨМЕКШІЛЕРІ
     ============================================================================ */
  function hasValidExplanation(card) {
    if (!card) return false;
    if (Array.isArray(card.explanationImageIds) && card.explanationImageIds.some((id) => typeof id === 'string' && id.trim().length > 0)) {
      return true;
    }
    const t = (card.explanation || '').trim();
    return t.length > 0 && t.toLowerCase() !== 'түсіндірме';
  }

  function isAnyOverlayOpen() {
    return (
      el.cardDetailModal.classList.contains('is-open') ||
      el.orbitSettingsModal.classList.contains('is-open') ||
      el.confirmModal.classList.contains('is-open') ||
      el.importModal.classList.contains('is-open') ||
      el.imageModal.classList.contains('is-open') ||
      !el.explanationOverlay.classList.contains('is-hidden')
    );
  }

  function updateScrollLock() {
    el.scroller.classList.toggle('is-locked', isAnyOverlayOpen());
  }

  /* ============================================================================
     10. 0-БЕТ: «ҚОСУ» — ЖАҢА ФОРМАТ, ТІРІ ВАЛИДАЦИЯ, [IMG:n] CTRL+V
     ============================================================================ */
  function extractPartTokens(rawPart) {
    const nums = [];
    let hasMissingImage = false;
    const validNums = [];

    IMG_TOKEN_RE.lastIndex = 0;
    let match;
    while ((match = IMG_TOKEN_RE.exec(rawPart)) !== null) {
      const n = parseInt(match[1], 10);
      nums.push(n);
      if (pendingBulkImages.has(n)) {
        validNums.push(n);
      } else {
        hasMissingImage = true;
      }
    }

    const cleanedText = rawPart.replace(/\[IMG:\d+\]/g, '').trim();
    return {
      text: cleanedText,
      nums,
      validNums,
      hasMissingImage
    };
  }

  function parseBulkLine(rawLine) {
    const trimmed = rawLine.trim();
    const qaIdx = trimmed.indexOf(Q_A_SEP);
    if (qaIdx === -1) {
      return { valid: false };
    }

    const rawQ = trimmed.slice(0, qaIdx);
    const rightSide = trimmed.slice(qaIdx + Q_A_SEP.length);

    const aeIdx = rightSide.indexOf(A_E_SEP);
    let rawA = rightSide;
    let rawE = '';
    if (aeIdx !== -1) {
      rawA = rightSide.slice(0, aeIdx);
      rawE = rightSide.slice(aeIdx + A_E_SEP.length);
    }

    const q = extractPartTokens(rawQ);
    const a = extractPartTokens(rawA);
    const e = extractPartTokens(rawE);

    const hasMissingAny = q.hasMissingImage || a.hasMissingImage || e.hasMissingImage;
    const hasQContent = q.text.length > 0 || q.validNums.length > 0;
    const hasAContent = a.text.length > 0 || a.validNums.length > 0;

    if (hasMissingAny || !hasQContent || !hasAContent) {
      return { valid: false };
    }

    return {
      valid: true,
      question: q,
      answer: a,
      explanation: e
    };
  }

  function validateBulkInput() {
    const value = el.bulkInput.value;
    if (!value.trim()) {
      el.bulkValidationBar.classList.add('validation-bar--ok');
      el.bulkValidationBar.classList.remove('validation-bar--error');
      el.bulkValidationText.textContent = 'Қате енгізу жоқ';
      return { valid: true, invalidLines: [] };
    }

    const lines = value.split('\n');
    const invalidLines = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;
      const parsed = parseBulkLine(line);
      if (!parsed.valid) {
        invalidLines.push(i + 1);
      }
    }

    if (invalidLines.length === 0) {
      el.bulkValidationBar.classList.add('validation-bar--ok');
      el.bulkValidationBar.classList.remove('validation-bar--error');
      el.bulkValidationText.textContent = 'Қате енгізу жоқ';
      return { valid: true, invalidLines: [] };
    }

    el.bulkValidationBar.classList.remove('validation-bar--ok');
    el.bulkValidationBar.classList.add('validation-bar--error');
    el.bulkValidationText.textContent = invalidLines.map((n) => `${n}-ші`).join(', ') + ' қатарда қате бар';
    return { valid: false, invalidLines };
  }

  function renderBulkImagesPreview() {
    if (pendingBulkImages.size === 0) {
      el.bulkImagesPreview.classList.add('is-hidden');
      el.bulkImagesPreview.innerHTML = '';
      return;
    }

    el.bulkImagesPreview.classList.remove('is-hidden');
    const frag = document.createDocumentFragment();

    for (const entry of pendingBulkImages.values()) {
      const chip = document.createElement('div');
      chip.className = 'bulk-img-chip';

      const img = document.createElement('img');
      img.className = 'bulk-img-thumb';
      img.src = entry.objectUrl;
      img.alt = `[IMG:${entry.num}]`;
      img.title = 'Үлкейту үшін басыңыз';
      img.addEventListener('click', (e) => openImageModal(e, entry.objectUrl));

      const tag = document.createElement('span');
      tag.className = 'bulk-img-tag';
      tag.textContent = `[IMG:${entry.num}]`;

      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'bulk-img-remove';
      rmBtn.setAttribute('aria-label', `[IMG:${entry.num}] суретін өшіру`);
      rmBtn.innerHTML = X_SVG;
      rmBtn.addEventListener('click', () => removePendingBulkImage(entry.num));

      chip.appendChild(img);
      chip.appendChild(tag);
      chip.appendChild(rmBtn);
      frag.appendChild(chip);
    }

    el.bulkImagesPreview.innerHTML = '';
    el.bulkImagesPreview.appendChild(frag);
  }

  function removePendingBulkImage(num) {
    const entry = pendingBulkImages.get(num);
    if (entry) {
      URL.revokeObjectURL(entry.objectUrl);
      pendingBulkImages.delete(num);
    }
    const tokenRe = new RegExp(`\\[IMG:${num}\\]`, 'g');
    el.bulkInput.value = el.bulkInput.value.replace(tokenRe, '');
    renderBulkImagesPreview();
    validateBulkInput();
  }

  function clearPendingBulkImages() {
    for (const entry of pendingBulkImages.values()) {
      URL.revokeObjectURL(entry.objectUrl);
    }
    pendingBulkImages.clear();
    nextBulkImageCounter = 1;
    renderBulkImagesPreview();
  }

  function fillExample() {
    el.inputSubject.value = 'Жалпы білім';
    el.inputTopic.value = 'Негізгі сұрақтар';
    updateTopicSuggestionsForInput();
    el.bulkInput.value = [
      'Қазақстан Республикасының Тәуелсіздік күні қашан? [SrQjB] 16 желтоқсан [TsNdRm] 1991 жылғы 16 желтоқсанда «Қазақстан Республикасының мемлекеттік тәуелсіздігі туралы» Конституциялық заң қабылданды.',
      'Пифагор теоремасының формуласы қандай? [SrQjB] a² + b² = c² [TsNdRm] Тікбұрышты үшбұрышта катеттер квадраттарының қосындысы гипотенуза квадратына тең.',
      'Судың химиялық формуласы? [SrQjB] H2O'
    ].join('\n');
    validateBulkInput();
  }

  function insertTemplateRow() {
    const template = 'Сұрақ [SrQjB] Жауап [TsNdRm] Түсіндірме';
    const current = el.bulkInput.value;
    if (!current.trim()) {
      el.bulkInput.value = template;
    } else {
      const prefix = current.endsWith('\n') ? '' : '\n';
      el.bulkInput.value = current + prefix + template;
    }
    validateBulkInput();
    el.bulkInput.focus();
    el.bulkInput.scrollTop = el.bulkInput.scrollHeight;
  }

  async function handleBulkTextareaPaste(event) {
    const imageFile = extractImageFileFromClipboard(event);
    if (!imageFile) return;

    event.preventDefault();
    event.stopPropagation();

    const textarea = el.bulkInput;
    const start = textarea.selectionStart != null ? textarea.selectionStart : textarea.value.length;
    const end = textarea.selectionEnd != null ? textarea.selectionEnd : textarea.value.length;
    const num = nextBulkImageCounter++;

    try {
      const { blob, mimeType } = await fileToDetachedBlob(imageFile);
      const objectUrl = URL.createObjectURL(blob);
      pendingBulkImages.set(num, { num, blob, mimeType, objectUrl });

      const token = `[IMG:${num}]`;
      const before = textarea.value.slice(0, start);
      const after = textarea.value.slice(end);
      textarea.value = before + token + after;

      const newCursor = start + token.length;
      textarea.focus();
      textarea.setSelectionRange(newCursor, newCursor);

      renderBulkImagesPreview();
      validateBulkInput();
    } catch (err) {
      console.error('Буферден сурет қою қатесі:', err);
      showToast('Суретті оқу мүмкін болмады.', 'error');
    }
  }

  async function saveUniquePendingImage(num) {
    const entry = pendingBulkImages.get(num);
    if (!entry || !entry.blob) return null;
    const newId = generateImageId();
    // Әр карточка мен слот үшін жеке тәуелсіз Blob көшірмесі
    const clonedBlob = entry.blob.slice(0, entry.blob.size, entry.mimeType);
    await saveImageBlobToDB(newId, clonedBlob, entry.mimeType);
    setImageUrlFromBlob(newId, clonedBlob);
    return newId;
  }

  async function parseAndSaveCards() {
    const rawText = el.bulkInput.value;
    if (!rawText.trim()) {
      showToast('Алдымен мәтін немесе сурет енгізіңіз!', 'warning');
      el.bulkInput.focus();
      return;
    }

    const subjectVal = el.inputSubject.value.trim();
    const topicVal = el.inputTopic.value.trim();
    const lines = rawText.split('\n');

    const validParsed = [];
    let invalidCount = 0;

    for (let i = 0; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      const parsed = parseBulkLine(lines[i]);
      if (parsed.valid) {
        validParsed.push(parsed);
      } else {
        invalidCount++;
      }
    }

    if (validParsed.length === 0) {
      validateBulkInput();
      showToast('Жарамды қатар табылмады! Формат: Сұрақ [SrQjB] Жауап', 'error');
      return;
    }

    try {
      await ensureDB();
      const cardsToSave = [];

      for (const item of validParsed) {
        let qImgId = null;
        if (item.question.validNums.length > 0) {
          qImgId = await saveUniquePendingImage(item.question.validNums[0]);
        }

        let aImgId = null;
        if (item.answer.validNums.length > 0) {
          aImgId = await saveUniquePendingImage(item.answer.validNums[0]);
        }

        const expImgIds = [];
        for (const imgNum of item.explanation.validNums) {
          const savedExpId = await saveUniquePendingImage(imgNum);
          if (savedExpId) expImgIds.push(savedExpId);
        }

        let finalExpText = item.explanation.text;
        let finalExpImgs = expImgIds;
        if (finalExpImgs.length === 0 && (finalExpText === '' || finalExpText.toLowerCase() === 'түсіндірме')) {
          finalExpText = '';
          finalExpImgs = [];
        }

        cardsToSave.push({
          question: item.question.text,
          answer: item.answer.text,
          explanation: finalExpText,
          subject: subjectVal,
          topic: topicVal,
          questionImageId: qImgId,
          answerImageId: aImgId,
          explanationImageIds: finalExpImgs
        });
      }

      await addCardsToDB(cardsToSave);

      clearPendingBulkImages();
      el.bulkInput.value = '';
      validateBulkInput();

      needsFreshStudySession = true;
      await refreshAppData();

      if (invalidCount > 0) {
        showToast(`${cardsToSave.length} карточка қосылды (${invalidCount} қате қатар өткізілді).`, 'warning');
      } else {
        showToast(`${cardsToSave.length} карточка сәтті қосылды!`, 'success');
      }
    } catch (err) {
      console.error('Карточкаларды сақтау қатесі:', err);
      showToast('Сақтау кезінде қате шықты.', 'error');
    }
  }

  /* ============================================================================
     11. СҮЗГІ, СҰРЫПТАУ ЖӘНЕ ПӘН/ТАҚЫРЫП БАСҚАРУЫ
     ============================================================================ */
  function getActiveOrderedCards() {
    const filtered = allCards.filter((card) => {
      const subj = (card.subject || '').trim();
      const top = (card.topic || '').trim();

      if (filterSubject !== '__ALL__') {
        if (filterSubject === '__NONE__' && subj !== '') return false;
        if (filterSubject !== '__NONE__' && subj !== filterSubject) return false;
      }
      if (filterTopic !== '__ALL__') {
        if (filterTopic === '__NONE__' && top !== '') return false;
        if (filterTopic !== '__NONE__' && top !== filterTopic) return false;
      }
      return true;
    });

    const result = [...filtered];
    switch (currentSort) {
      case 'random': {
        const orderMap = new Map();
        randomOrderIds.forEach((id, idx) => orderMap.set(id, idx));
        result.sort((a, b) => {
          const ia = orderMap.has(a.id) ? orderMap.get(a.id) : Number.MAX_SAFE_INTEGER;
          const ib = orderMap.has(b.id) ? orderMap.get(b.id) : Number.MAX_SAFE_INTEGER;
          return ia !== ib ? ia - ib : a.id - b.id;
        });
        break;
      }
      case 'mistakes-desc':
        result.sort((a, b) => (b.mistakes || 0) - (a.mistakes || 0) || a.id - b.id);
        break;
      case 'mistakes-asc':
        result.sort((a, b) => (a.mistakes || 0) - (b.mistakes || 0) || a.id - b.id);
        break;
      case 'reviews-asc':
        result.sort((a, b) => (a.reviewCount || 0) - (b.reviewCount || 0) || a.id - b.id);
        break;
      case 'reviews-desc':
        result.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0) || a.id - b.id);
        break;
      case 'default':
      default:
        result.sort((a, b) => a.id - b.id);
        break;
    }
    return result;
  }

  function updateSortQuickButtons() {
    el.btnSortShuffle.classList.toggle('is-active', currentSort === 'random');
    el.btnSortMistakesDesc.classList.toggle('is-active', currentSort === 'mistakes-desc');
  }

  function setSortMode(mode) {
    currentSort = mode;
    el.sortSelect.value = mode;
    if (mode === 'random') {
      const ids = allCards.map((c) => c.id);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      randomOrderIds = ids;
      showToast('Тізім кездейсоқ ретпен араластырылды!', 'info');
    }
    selectedRoundIndex = 0;
    completedRoundsInSession.clear();
    needsFreshStudySession = true;
    updateSortQuickButtons();
    renderCardsList();
    if (activePageIndex !== 2) {
      initStudySession();
    }
  }

  function getDistinctSubjects() {
    const set = new Set();
    let hasEmpty = false;
    allCards.forEach((c) => {
      const s = (c.subject || '').trim();
      if (s) set.add(s);
      else hasEmpty = true;
    });
    return { list: Array.from(set).sort((a, b) => a.localeCompare(b, 'kk')), hasEmpty };
  }

  function getDistinctTopics(subjectFilterValue) {
    const set = new Set();
    let hasEmpty = false;
    allCards.forEach((c) => {
      const s = (c.subject || '').trim();
      if (subjectFilterValue && subjectFilterValue !== '__ALL__') {
        if (subjectFilterValue === '__NONE__' && s !== '') return;
        if (subjectFilterValue !== '__NONE__' && s !== subjectFilterValue) return;
      }
      const t = (c.topic || '').trim();
      if (t) set.add(t);
      else hasEmpty = true;
    });
    return { list: Array.from(set).sort((a, b) => a.localeCompare(b, 'kk')), hasEmpty };
  }

  function updateSubjectAndTopicControls() {
    const { list: subjects, hasEmpty: hasEmptySubj } = getDistinctSubjects();

    el.subjectSuggestions.innerHTML = subjects
      .map((s) => `<option value="${escapeAttr(s)}"></option>`)
      .join('');
    el.selectExistingSubject.innerHTML =
      '<option value="">Таңдау...</option>' +
      subjects.map((s) => `<option value="${escapeAttr(s)}">${escapeHTML(s)}</option>`).join('');

    updateTopicSuggestionsForInput();

    if (filterSubject !== '__ALL__' && filterSubject !== '__NONE__' && !subjects.includes(filterSubject)) {
      filterSubject = '__ALL__';
    }
    if (filterSubject === '__NONE__' && !hasEmptySubj) {
      filterSubject = '__ALL__';
    }

    let subjOptions = `<option value="__ALL__">Барлық пән (${allCards.length})</option>`;
    subjects.forEach((s) => {
      const count = allCards.filter((c) => (c.subject || '').trim() === s).length;
      subjOptions += `<option value="${escapeAttr(s)}">${escapeHTML(s)} (${count})</option>`;
    });
    if (hasEmptySubj && subjects.length > 0) {
      const noneCount = allCards.filter((c) => !(c.subject || '').trim()).length;
      subjOptions += `<option value="__NONE__">Пәнсіз (${noneCount})</option>`;
    }
    el.filterSubject.innerHTML = subjOptions;
    el.filterSubject.value = filterSubject;

    const { list: topics, hasEmpty: hasEmptyTop } = getDistinctTopics(filterSubject);
    if (filterTopic !== '__ALL__' && filterTopic !== '__NONE__' && !topics.includes(filterTopic)) {
      filterTopic = '__ALL__';
    }
    if (filterTopic === '__NONE__' && !hasEmptyTop) {
      filterTopic = '__ALL__';
    }

    let topOptions = '<option value="__ALL__">Барлық тақырып</option>';
    topics.forEach((t) => {
      const count = allCards.filter((c) => {
        const s = (c.subject || '').trim();
        if (filterSubject === '__NONE__' && s !== '') return false;
        if (filterSubject !== '__ALL__' && filterSubject !== '__NONE__' && s !== filterSubject) return false;
        return (c.topic || '').trim() === t;
      }).length;
      topOptions += `<option value="${escapeAttr(t)}">${escapeHTML(t)} (${count})</option>`;
    });
    if (hasEmptyTop && topics.length > 0) {
      topOptions += '<option value="__NONE__">Тақырыпсыз</option>';
    }
    el.filterTopic.innerHTML = topOptions;
    el.filterTopic.value = filterTopic;
  }

  function updateTopicSuggestionsForInput() {
    const currentSubjectInput = el.inputSubject.value.trim();
    const { list: topics } = getDistinctTopics(currentSubjectInput || '__ALL__');
    el.topicSuggestions.innerHTML = topics
      .map((t) => `<option value="${escapeAttr(t)}"></option>`)
      .join('');
    el.selectExistingTopic.innerHTML =
      '<option value="">Таңдау...</option>' +
      topics.map((t) => `<option value="${escapeAttr(t)}">${escapeHTML(t)}</option>`).join('');
  }

  async function refreshAppData() {
    allCards = await getAllCardsFromDB();
    updateSubjectAndTopicControls();
    el.sortSelect.value = currentSort;
    updateSortQuickButtons();
    renderCardsList();
    if (needsFreshStudySession) {
      initStudySession();
      if (activePageIndex === 2) {
        needsFreshStudySession = false;
      }
    }
  }

  /* ============================================================================
     12. 1-БЕТ: «ТІЗІМ» РЕНДЕРІ, ӨҢДЕУ ЖӘНЕ СУРЕТ ҚОЮ
     ============================================================================ */
  function renderCardsList() {
    disarmDeletesByPrefix(['card:', 'img:']);
    const activeCards = getActiveOrderedCards();

    el.listCountPill.textContent = String(activeCards.length);
    el.filteredCountBadge.textContent = String(activeCards.length);

    const hasAnyCards = allCards.length > 0;
    el.btnClearAll.classList.toggle('is-hidden', !hasAnyCards);
    el.menuClearDivider.classList.toggle('is-hidden', !hasAnyCards);

    if (activeCards.length === 0) {
      el.btnStartStudyInline.classList.add('is-disabled');
      el.cardsList.innerHTML = '';
      el.emptyState.classList.remove('is-hidden');
      el.emptyStateTitle.textContent = hasAnyCards
        ? 'Бұл сүзгі бойынша карточка табылмады'
        : 'Әзірге карточкалар жоқ';
      el.emptyStateDesc.textContent = hasAnyCards
        ? 'Басқа пән немесе тақырыпты таңдап көріңіз.'
        : 'Жаңа сұрақтар қосу үшін солға свайп жасаңыз немесе дайын JSON файлын импорттаңыз.';
      return;
    }

    el.btnStartStudyInline.classList.remove('is-disabled');
    el.emptyState.classList.add('is-hidden');

    el.cardsList.innerHTML = activeCards
      .map((card, idx) => {
        const orderNum = idx + 1;
        const qImgUrl = getImageObjectUrl(card.questionImageId);
        const aImgUrl = getImageObjectUrl(card.answerImageId);
        const mistakes = card.mistakes || 0;
        const reviews = card.reviewCount || 0;
        const hasExp = hasValidExplanation(card);

        const qTextEmpty = !card.question;
        const aTextEmpty = !card.answer;

        return `
        <article class="list-card" data-card-id="${card.id}">
          <div class="list-card-header">
            <div class="list-card-meta">
              <span class="order-badge">#${orderNum}</span>
              ${card.subject ? `<span class="meta-tag meta-tag--subject">${escapeHTML(card.subject)}</span>` : ''}
              ${card.topic ? `<span class="meta-tag meta-tag--topic">${escapeHTML(card.topic)}</span>` : ''}
              <span class="meta-stat">Өтілді: <strong>${reviews}</strong></span>
              <span class="meta-stat ${mistakes > 0 ? 'meta-stat--danger' : ''}">Қате: <strong>${mistakes}</strong></span>
            </div>
            <button type="button" class="card-del-btn" data-action="delete-card" data-card-id="${card.id}" aria-label="Карточканы өшіру" title="Өшіру үшін 2 рет басыңыз">${X_SVG}</button>
          </div>

          <div class="list-card-grid">
            <div class="list-cell" tabindex="0" data-list-cell="question" data-card-id="${card.id}">
              <div class="cell-head">
                <span class="cell-label cell-label--indigo">Сұрақ</span>
                <span class="cell-hint">2x өңдеу · Ctrl+V</span>
              </div>
              <div class="editable-text no-swipe ${qTextEmpty ? 'is-placeholder' : ''}" contenteditable="false" data-list-text="question" data-card-id="${card.id}" title="Өзгерту үшін 2 рет басыңыз">${qTextEmpty ? escapeHTML(PLACEHOLDER_TEXT.question) : escapeHTML(card.question)}</div>
              ${qImgUrl ? `
                <div>
                  <div class="img-thumb-frame">
                    <img src="${qImgUrl}" alt="Сұрақ суреті" class="list-card-img" data-action="zoom-img" />
                    <button type="button" class="img-del-btn" data-action="delete-list-img" data-card-id="${card.id}" data-side="question" aria-label="Сұрақ суретін өшіру" title="Өшіру үшін 2 рет басыңыз">${X_SVG}</button>
                  </div>
                </div>
              ` : ''}
            </div>

            <div class="list-cell list-cell--answer" tabindex="0" data-list-cell="answer" data-card-id="${card.id}">
              <div class="cell-head">
                <span class="cell-label cell-label--emerald">Жауап</span>
                <span class="cell-hint">2x өңдеу · Ctrl+V</span>
              </div>
              <div class="editable-text no-swipe ${aTextEmpty ? 'is-placeholder' : ''}" contenteditable="false" data-list-text="answer" data-card-id="${card.id}" title="Өзгерту үшін 2 рет басыңыз">${aTextEmpty ? escapeHTML(PLACEHOLDER_TEXT.answer) : escapeHTML(card.answer)}</div>
              ${aImgUrl ? `
                <div>
                  <div class="img-thumb-frame">
                    <img src="${aImgUrl}" alt="Жауап суреті" class="list-card-img" data-action="zoom-img" />
                    <button type="button" class="img-del-btn" data-action="delete-list-img" data-card-id="${card.id}" data-side="answer" aria-label="Жауап суретін өшіру" title="Өшіру үшін 2 рет басыңыз">${X_SVG}</button>
                  </div>
                </div>
              ` : ''}
            </div>
          </div>

          <div class="list-card-footer">
            <button type="button" class="card-plus-btn ${hasExp ? 'card-plus-btn--has-exp' : ''}" data-action="open-detail" data-card-id="${card.id}" aria-label="Толық көру және түсіндірме" title="${hasExp ? 'Толық көру / Түсіндірме бар' : 'Толық көру / Түсіндірме қосу'}">
              ${PLUS_SVG}
              ${hasExp ? '<span class="exp-dot" aria-hidden="true"></span>' : ''}
            </button>
          </div>
        </article>`;
      })
      .join('');
  }

  async function deleteCardAndAllImages(cardId) {
    const card = allCards.find((c) => c.id === cardId);
    if (card) {
      if (card.questionImageId) await deleteImageFromDB(card.questionImageId);
      if (card.answerImageId) await deleteImageFromDB(card.answerImageId);
      if (Array.isArray(card.explanationImageIds)) {
        for (const imgId of card.explanationImageIds) {
          if (imgId) await deleteImageFromDB(imgId);
        }
      }
    }
    await deleteCardFromDB(cardId);
    if (activeDetailCardId === cardId) {
      closeCardDetailModal();
    }
    needsFreshStudySession = true;
    await refreshAppData();
    showToast('Карточка өшірілді', 'info');
  }

  async function saveClipboardImageForCard(card, side, imageFile) {
    const { blob, mimeType } = await fileToDetachedBlob(imageFile);
    const newImageId = generateImageId();
    await saveImageBlobToDB(newImageId, blob, mimeType);
    setImageUrlFromBlob(newImageId, blob);

    if (side === 'explanation') {
      if (!Array.isArray(card.explanationImageIds)) card.explanationImageIds = [];
      card.explanationImageIds.push(newImageId);
      await updateCardInDB(card);
      syncCardAcrossState(card);
      return false;
    }

    const fieldKey = side === 'question' ? 'questionImageId' : 'answerImageId';
    const oldImageId = card[fieldKey];
    const hadOldImage = !!oldImageId;
    card[fieldKey] = newImageId;
    await updateCardInDB(card);
    if (oldImageId && oldImageId !== newImageId) {
      await deleteImageFromDB(oldImageId);
    }
    syncCardAcrossState(card);
    return hadOldImage;
  }

  async function removeImageFromCard(cardId, side, expImgId = null) {
    const card = allCards.find((c) => c.id === cardId);
    if (!card) return;

    if (side === 'explanation') {
      if (!Array.isArray(card.explanationImageIds)) return;
      card.explanationImageIds = card.explanationImageIds.filter((id) => id !== expImgId);
      await updateCardInDB(card);
      if (expImgId) await deleteImageFromDB(expImgId);
    } else {
      const fieldKey = side === 'question' ? 'questionImageId' : 'answerImageId';
      const oldId = card[fieldKey];
      card[fieldKey] = null;
      await updateCardInDB(card);
      if (oldId) await deleteImageFromDB(oldId);
    }

    syncCardAcrossState(card);
    renderCardsList();
    if (activeDetailCardId === cardId) renderCardDetailModal();
    if (studyQueue.some((c) => c.id === cardId)) renderStudyView();
    showToast('Сурет өшірілді', 'info');
  }

  function syncCardAcrossState(updatedCard) {
    const masterIdx = allCards.findIndex((c) => c.id === updatedCard.id);
    if (masterIdx !== -1) {
      allCards[masterIdx] = updatedCard;
    }
    for (let i = 0; i < studyQueue.length; i++) {
      if (studyQueue[i].id === updatedCard.id) {
        studyQueue[i] = updatedCard;
      }
    }
  }

  function syncStudyQueueWithMaster() {
    const masterMap = new Map(allCards.map((c) => [c.id, c]));
    for (let i = 0; i < studyQueue.length; i++) {
      const fresh = masterMap.get(studyQueue[i].id);
      if (fresh) studyQueue[i] = fresh;
    }
  }

  function placeCaretAtEnd(node) {
    const range = document.createRange();
    const sel = window.getSelection();
    range.selectNodeContents(node);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function startInlineTextEdit(targetEl, currentRawValue) {
    if (targetEl.getAttribute('contenteditable') === 'true') return;
    targetEl.classList.remove('is-placeholder');
    targetEl.textContent = currentRawValue || '';
    targetEl.setAttribute('contenteditable', 'true');
    try {
      targetEl.focus({ preventScroll: true });
    } catch (_) {
      targetEl.focus();
    }
    placeCaretAtEnd(targetEl);
  }

  async function commitInlineTextEdit(targetEl, cardId, field) {
    if (targetEl.getAttribute('contenteditable') !== 'true') return;
    targetEl.setAttribute('contenteditable', 'false');

    const card = allCards.find((c) => c.id === cardId);
    if (!card) return;

    const rawTrimmed = targetEl.innerText.trim();
    let finalValue = rawTrimmed;

    if (field === 'question') {
      if (!finalValue && !card.questionImageId) {
        finalValue = card.question || '(Сұрақсыз)';
      }
    } else if (field === 'answer') {
      if (!finalValue && !card.answerImageId) {
        finalValue = card.answer || '(Жауапсыз)';
      }
    } else if (field === 'explanation') {
      if ((!card.explanationImageIds || card.explanationImageIds.length === 0) && finalValue.toLowerCase() === 'түсіндірме') {
        finalValue = '';
      }
    }

    if (finalValue) {
      targetEl.classList.remove('is-placeholder');
      targetEl.textContent = finalValue;
    } else {
      targetEl.classList.add('is-placeholder');
      targetEl.textContent = PLACEHOLDER_TEXT[field] || '';
    }

    if (card[field] !== finalValue) {
      card[field] = finalValue;
      await updateCardInDB(card);
      syncCardAcrossState(card);
      if (activeDetailCardId === cardId) {
        renderCardsList();
      }
      if (studyQueue.some((c) => c.id === cardId)) {
        renderStudyView();
      }
      const fieldNames = { question: 'Сұрақ', answer: 'Жауап', explanation: 'Түсіндірме' };
      showToast(`${fieldNames[field]} сақталды`, 'success');
    }
  }

  /* ============================================================================
     13. КАРТОЧКАНЫ ТОЛЫҚ КӨРУ / ӨҢДЕУ МОДАЛЫ (+)
     ============================================================================ */
  function openCardDetailModal(cardId) {
    const card = allCards.find((c) => c.id === cardId);
    if (!card) return;
    activeDetailCardId = cardId;
    renderCardDetailModal();
    el.cardDetailModal.classList.add('is-open');
    el.cardDetailModal.setAttribute('aria-hidden', 'false');
    updateScrollLock();
  }

  function closeCardDetailModal() {
    if (!el.cardDetailModal.classList.contains('is-open')) return;
    // Егер модал ішінде мәтін өңделіп тұрса, алдымен сақтау
    const activeEdit = el.cardDetailModal.querySelector('[contenteditable="true"]');
    if (activeEdit) activeEdit.blur();

    el.cardDetailModal.classList.remove('is-open');
    el.cardDetailModal.setAttribute('aria-hidden', 'true');
    const prevId = activeDetailCardId;
    activeDetailCardId = null;
    updateScrollLock();

    renderCardsList();
    if (prevId != null && studyQueue.some((c) => c.id === prevId)) {
      syncStudyQueueWithMaster();
      renderStudyView();
    }
  }

  function createDetailImageThumb(imgUrl, onDeleteKey, onDeleteConfirm) {
    const frame = document.createElement('div');
    frame.className = 'img-thumb-frame';

    const img = document.createElement('img');
    img.className = 'detail-img';
    img.src = imgUrl;
    img.alt = 'Карточка суреті';
    img.title = 'Үлкейту үшін басыңыз';
    img.addEventListener('click', (e) => openImageModal(e, imgUrl));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'img-del-btn';
    delBtn.setAttribute('aria-label', 'Суретті өшіру');
    delBtn.title = 'Өшіру үшін 2 рет басыңыз';
    delBtn.innerHTML = X_SVG;
    delBtn.addEventListener('click', (e) => {
      handleArmedDelete(e, onDeleteKey, delBtn, onDeleteConfirm);
    });

    frame.appendChild(img);
    frame.appendChild(delBtn);
    return frame;
  }

  function renderCardDetailModal() {
    const card = allCards.find((c) => c.id === activeDetailCardId);
    if (!card) return;

    // Мета белгілер
    const metaParts = [];
    if (card.subject) metaParts.push(`<span class="meta-tag meta-tag--subject">${escapeHTML(card.subject)}</span>`);
    if (card.topic) metaParts.push(`<span class="meta-tag meta-tag--topic">${escapeHTML(card.topic)}</span>`);
    metaParts.push(`<span class="meta-stat">Өтілді: <strong>${card.reviewCount || 0}</strong></span>`);
    metaParts.push(`<span class="meta-stat ${(card.mistakes || 0) > 0 ? 'meta-stat--danger' : ''}">Қате: <strong>${card.mistakes || 0}</strong></span>`);
    el.detailModalMeta.innerHTML = metaParts.join('');

    // Мәтіндер
    setEditableFieldDisplay(el.detailQuestionText, card.question, 'question');
    setEditableFieldDisplay(el.detailAnswerText, card.answer, 'answer');
    setEditableFieldDisplay(el.detailExplanationText, card.explanation, 'explanation');

    // Сұрақ суреті
    el.detailQuestionImageWrap.innerHTML = '';
    const qUrl = getImageObjectUrl(card.questionImageId);
    if (qUrl) {
      el.detailQuestionImageWrap.appendChild(
        createDetailImageThumb(qUrl, `modal-img:${card.id}:question`, () => removeImageFromCard(card.id, 'question'))
      );
    }

    // Жауап суреті
    el.detailAnswerImageWrap.innerHTML = '';
    const aUrl = getImageObjectUrl(card.answerImageId);
    if (aUrl) {
      el.detailAnswerImageWrap.appendChild(
        createDetailImageThumb(aUrl, `modal-img:${card.id}:answer`, () => removeImageFromCard(card.id, 'answer'))
      );
    }

    // Түсіндірме суреттері (бірнешеу)
    el.detailExplanationImagesWrap.innerHTML = '';
    const expIds = Array.isArray(card.explanationImageIds) ? card.explanationImageIds : [];
    for (const imgId of expIds) {
      const url = getImageObjectUrl(imgId);
      if (!url) continue;
      el.detailExplanationImagesWrap.appendChild(
        createDetailImageThumb(url, `modal-exp-img:${card.id}:${imgId}`, () => removeImageFromCard(card.id, 'explanation', imgId))
      );
    }
  }

  function setEditableFieldDisplay(node, value, field) {
    node.setAttribute('contenteditable', 'false');
    if (value) {
      node.classList.remove('is-placeholder');
      node.textContent = value;
    } else {
      node.classList.add('is-placeholder');
      node.textContent = PLACEHOLDER_TEXT[field] || '';
    }
  }

  async function handleDetailSectionPaste(event, section) {
    if (activeDetailCardId == null) return;
    const imageFile = extractImageFileFromClipboard(event);
    if (!imageFile) return;

    event.preventDefault();
    event.stopPropagation();

    const card = allCards.find((c) => c.id === activeDetailCardId);
    if (!card) return;

    try {
      const hadOld = await saveClipboardImageForCard(card, section, imageFile);
      renderCardDetailModal();
      renderCardsList();
      if (studyQueue.some((c) => c.id === card.id)) renderStudyView();

      if (section === 'explanation') {
        showToast('Түсіндірмеге сурет қосылды!', 'success');
      } else {
        const label = section === 'question' ? 'Сұрақ суреті' : 'Жауап суреті';
        showToast(hadOld ? `${label} алмастырылды!` : `${label} қосылды!`, 'success');
      }
    } catch (err) {
      console.error('Модалда сурет қою қатесі:', err);
      showToast('Суретті сақтау мүмкін болмады.', 'error');
    }
  }

  /* ============================================================================
     14. 2-БЕТ: «ЖАТТЫҒУ» ЖӘНЕ ТОЛЫҚ ЭКРАНДЫ ТҮСІНДІРМЕ БЕТІ
     ============================================================================ */
  function setStudyMode(mode) {
    studyMode = mode;
    if (mode === 'round20') {
      selectedRoundIndex = 0;
    }
    initStudySession();
    needsFreshStudySession = false;
  }

  function selectRound(roundIndex) {
    selectedRoundIndex = roundIndex;
    initStudySession();
    needsFreshStudySession = false;
  }

  function restartCurrentRound() {
    currentStudyIndex = 0;
    isFlipped = false;
    isRoundCompleted = false;
    sessionKnownCount = 0;
    sessionUnknownCount = 0;
    renderStudyView();
  }

  function renderRoundButtons(totalLength) {
    const totalRounds = Math.ceil(totalLength / 20);
    let html = '';
    for (let r = 0; r < totalRounds; r++) {
      const rStart = r * 20 + 1;
      const rEnd = Math.min((r + 1) * 20, totalLength);
      const isSelected = r === selectedRoundIndex;
      const isDone = completedRoundsInSession.has(r);
      const cls = isSelected ? 'is-selected' : (isDone ? 'is-done' : '');
      html += `<button type="button" class="round-btn ${cls}" data-round-idx="${r}">${isDone ? CHECK_SVG : ''}<span>${r + 1}-раунд</span><span class="round-btn-range">(${rStart}–${rEnd})</span></button>`;
    }
    el.roundsButtons.innerHTML = html;
  }

  function initStudySession() {
    const activeList = getActiveOrderedCards();

    if (activeList.length === 0) {
      el.studyEmpty.classList.remove('is-hidden');
      el.studyActive.classList.add('is-hidden');
      studyQueue = [];
      studyQueueListNumbers = [];
      return;
    }

    el.studyEmpty.classList.add('is-hidden');
    el.studyActive.classList.remove('is-hidden');

    el.modeBtnAll.classList.toggle('is-active', studyMode === 'all');
    el.modeBtn20.classList.toggle('is-active', studyMode === 'round20');

    const sortLabels = {
      default: 'Ретімен',
      random: 'Аралас',
      'mistakes-desc': 'Қате: Кему',
      'mistakes-asc': 'Қате: Өсу',
      'reviews-asc': 'Өтілген: Аз',
      'reviews-desc': 'Өтілген: Көп'
    };
    const subjText = filterSubject === '__ALL__' ? 'Барлық пән' : (filterSubject === '__NONE__' ? 'Пәнсіз' : filterSubject);
    const topText = filterTopic === '__ALL__' ? '' : ` / ${filterTopic === '__NONE__' ? 'Тақырыпсыз' : filterTopic}`;

    el.studyContextInfo.innerHTML = `
      <span class="ctx-pill">${escapeHTML(subjText + topText)}</span>
      <span class="ctx-pill ctx-pill--indigo">${escapeHTML(sortLabels[currentSort] || 'Ретімен')}</span>
    `;

    if (studyMode === 'round20') {
      const totalRounds = Math.ceil(activeList.length / 20);
      if (selectedRoundIndex >= totalRounds) selectedRoundIndex = totalRounds - 1;
      if (selectedRoundIndex < 0) selectedRoundIndex = 0;

      const start = selectedRoundIndex * 20;
      const end = Math.min(start + 20, activeList.length);
      studyQueue = activeList.slice(start, end);
      studyQueueListNumbers = studyQueue.map((_, idx) => start + idx + 1);

      el.roundsSelectorWrap.classList.remove('is-hidden');
      renderRoundButtons(activeList.length);
    } else {
      el.roundsSelectorWrap.classList.add('is-hidden');
      studyQueue = [...activeList];
      studyQueueListNumbers = studyQueue.map((_, idx) => idx + 1);
    }

    currentStudyIndex = 0;
    isFlipped = false;
    isRoundCompleted = false;
    sessionKnownCount = 0;
    sessionUnknownCount = 0;
    renderStudyView();
  }

  function disarmStudyImageDeleteBtn() {
    for (const key of Array.from(armedDeleteMap.keys())) {
      if (key.startsWith('study-img:')) {
        disarmDeleteKey(key);
      }
    }
  }

  function renderStudyView() {
    disarmStudyImageDeleteBtn();

    if (studyQueue.length === 0) {
      el.studyEmpty.classList.remove('is-hidden');
      el.studyActive.classList.add('is-hidden');
      return;
    }

    if (isRoundCompleted) {
      el.flashcardWrapper.classList.add('is-hidden');
      el.studyCompletedBox.classList.remove('is-hidden');

      if (studyMode === 'round20') {
        el.completedTitle.textContent = `${selectedRoundIndex + 1}-раунд аяқталды!`;
        el.completedSubtitle.textContent = 'Келесі раундқа автоматты өтпейді. Осы раундты қалағаныңызша қайта өтіңіз немесе жоғарыдан басқа раунд таңдаңыз.';
        el.restartRoundLabel.textContent = `${selectedRoundIndex + 1}-раундты қайта өту`;
        renderRoundButtons(getActiveOrderedCards().length);
      } else {
        el.completedTitle.textContent = 'Барлық карточкалар өтілді!';
        el.completedSubtitle.textContent = 'Тізімдегі барлық сұрақтар аяқталды. Қайта жаттығу үшін төмендегі батырманы басыңыз.';
        el.restartRoundLabel.textContent = 'Қайта бастау';
      }

      el.completedKnownCount.textContent = String(sessionKnownCount);
      el.completedUnknownCount.textContent = String(sessionUnknownCount);
      el.studyProgressBar.style.transform = 'scaleX(1)';
      return;
    }

    el.studyCompletedBox.classList.add('is-hidden');
    el.flashcardWrapper.classList.remove('is-hidden');

    const card = studyQueue[currentStudyIndex];
    if (!card) return;
    const total = studyQueue.length;

    el.studyProgressText.textContent = `${currentStudyIndex + 1} / ${total}`;
    el.studyListNumber.textContent = `#${studyQueueListNumbers[currentStudyIndex]}`;
    el.studyProgressBar.style.transform = `scaleX(${((currentStudyIndex + 1) / total).toFixed(4)})`;
    el.studyCardMistakes.textContent = `Қате: ${card.mistakes || 0}`;
    el.studyCardReviews.textContent = `Өтілді: ${card.reviewCount || 0}`;

    const tagParts = [];
    if (card.subject) tagParts.push(card.subject);
    if (card.topic) tagParts.push(card.topic);
    if (tagParts.length > 0) {
      el.studyCardTags.textContent = tagParts.join(' • ');
      el.studyCardTags.classList.remove('is-hidden');
    } else {
      el.studyCardTags.classList.add('is-hidden');
    }

    el.cardTextDisplay.setAttribute('contenteditable', 'false');
    el.cardContentArea.scrollTop = 0;

    const sideText = isFlipped ? (card.answer || '') : (card.question || '');
    const imgUrl = getImageObjectUrl(isFlipped ? card.answerImageId : card.questionImageId);

    if (!isFlipped) {
      el.cardSideBadge.textContent = 'Сұрақ';
      el.cardSideBadge.className = 'side-badge side-badge--question';
      el.flashcardBox.classList.remove('is-answer');
      el.cardHintFooter.textContent = 'Жауабын көру үшін түртіңіз';
    } else {
      el.cardSideBadge.textContent = 'Жауап';
      el.cardSideBadge.className = 'side-badge side-badge--answer';
      el.flashcardBox.classList.add('is-answer');
      el.cardHintFooter.textContent = 'Сұраққа оралу үшін түртіңіз';
    }

    if (sideText) {
      el.cardTextDisplay.textContent = sideText;
      el.cardTextDisplay.classList.remove('is-empty-with-img');
    } else if (imgUrl) {
      el.cardTextDisplay.textContent = '';
      el.cardTextDisplay.classList.add('is-empty-with-img');
    } else {
      el.cardTextDisplay.textContent = isFlipped ? '(Жауапсыз)' : '(Сұрақсыз)';
      el.cardTextDisplay.classList.remove('is-empty-with-img');
    }

    if (imgUrl) {
      el.cardImgElement.src = imgUrl;
      el.cardImageDisplay.classList.remove('is-hidden');
    } else {
      el.cardImgElement.removeAttribute('src');
      el.cardImageDisplay.classList.add('is-hidden');
    }
  }

  function advanceStudyAfterAnswer() {
    if (currentStudyIndex < studyQueue.length - 1) {
      currentStudyIndex++;
      isFlipped = false;
    } else {
      isRoundCompleted = true;
      if (studyMode === 'round20') {
        completedRoundsInSession.add(selectedRoundIndex);
      }
    }
    renderStudyView();
  }

  async function markCardAnswer(isKnown) {
    if (studyQueue.length === 0 || isRoundCompleted) return;
    if (!el.explanationOverlay.classList.contains('is-hidden')) return;

    const card = studyQueue[currentStudyIndex];
    if (!card) return;

    card.reviewCount = (card.reviewCount || 0) + 1;
    if (!isKnown) {
      card.mistakes = (card.mistakes || 0) + 1;
      sessionUnknownCount++;
    } else {
      sessionKnownCount++;
    }

    try {
      await updateCardInDB(card);
      syncCardAcrossState(card);
    } catch (err) {
      console.error('Статистиканы сақтау қатесі:', err);
    }

    if (isKnown) {
      advanceStudyAfterAnswer();
      return;
    }

    // «Білмеймін» таңдалды:
    if (!hasValidExplanation(card)) {
      advanceStudyAfterAnswer();
    } else {
      renderStudyView();
      openExplanationOverlay(card);
    }
  }

  function flipCard() {
    if (el.cardTextDisplay.getAttribute('contenteditable') === 'true') return;
    if (studyQueue.length === 0 || isRoundCompleted) return;
    isFlipped = !isFlipped;
    renderStudyView();
  }

  function nextCard() {
    if (studyQueue.length === 0 || isRoundCompleted) return;
    resetStudyTapState();
    currentStudyIndex = (currentStudyIndex + 1) % studyQueue.length;
    isFlipped = false;
    renderStudyView();
  }

  function prevCard() {
    if (studyQueue.length === 0 || isRoundCompleted) return;
    resetStudyTapState();
    currentStudyIndex = (currentStudyIndex - 1 + studyQueue.length) % studyQueue.length;
    isFlipped = false;
    renderStudyView();
  }

  // Тек Жаттығу бетінде 3 рет басып өңдеу (мобиль + компьютер)
  function resetStudyTapState() {
    studyTapCount = 0;
    clearTimeout(studyTapTimer);
    studyTapTimer = null;
  }

  function registerStudyTextTap(event, startedOnText) {
    if (el.cardTextDisplay.getAttribute('contenteditable') === 'true') {
      event.stopPropagation();
      return true;
    }
    if (studyQueue.length === 0 || isRoundCompleted) return false;

    if (studyTapCount === 0) {
      if (!startedOnText) return false;
      studyTapInitialFlipped = isFlipped;
      studyTapStartX = event.clientX || 0;
      studyTapStartY = event.clientY || 0;
    } else if (!startedOnText) {
      // 1-ші басудан кейін қарсы беттің биіктігі өзгерсе де, дәл сол нүктеге 2/3-ші басуды тану
      const dist = Math.hypot((event.clientX || 0) - studyTapStartX, (event.clientY || 0) - studyTapStartY);
      if (dist > 44) {
        resetStudyTapState();
        return false;
      }
    }

    studyTapCount += 1;
    clearTimeout(studyTapTimer);

    if (studyTapCount >= 3) {
      event.stopPropagation();
      const targetFlipped = studyTapInitialFlipped;
      resetStudyTapState();

      if (isFlipped !== targetFlipped) {
        isFlipped = targetFlipped;
        renderStudyView();
      }
      enableStudyTextEdit();
      return true;
    }

    studyTapTimer = setTimeout(() => {
      resetStudyTapState();
    }, 500);
    return false;
  }

  function enableStudyTextEdit() {
    const card = studyQueue[currentStudyIndex];
    if (!card) return;
    const side = isFlipped ? 'answer' : 'question';
    el.cardTextDisplay.classList.remove('is-empty-with-img');
    el.cardTextDisplay.textContent = card[side] || '';
    el.cardTextDisplay.setAttribute('contenteditable', 'true');
    try {
      el.cardTextDisplay.focus({ preventScroll: true });
    } catch (_) {
      el.cardTextDisplay.focus();
    }
    placeCaretAtEnd(el.cardTextDisplay);
  }

  async function saveStudyTextEdit() {
    if (el.cardTextDisplay.getAttribute('contenteditable') !== 'true') return;
    el.cardTextDisplay.setAttribute('contenteditable', 'false');

    const card = studyQueue[currentStudyIndex];
    if (!card) return;

    const side = isFlipped ? 'answer' : 'question';
    const hasImg = isFlipped ? !!card.answerImageId : !!card.questionImageId;
    let trimmed = el.cardTextDisplay.innerText.trim();

    if (!trimmed && !hasImg) {
      trimmed = card[side] || (side === 'question' ? '(Сұрақсыз)' : '(Жауапсыз)');
    }

    if (card[side] !== trimmed) {
      card[side] = trimmed;
      await updateCardInDB(card);
      syncCardAcrossState(card);
      showToast(`${side === 'question' ? 'Сұрақ' : 'Жауап'} мәтіні сақталды!`, 'success');
    }
    renderStudyView();
  }

  // Толық экранды Түсіндірме беті (#explanation-overlay)
  function openExplanationOverlay(card) {
    const text = (card.explanation || '').trim();
    const showText = text.length > 0 && text.toLowerCase() !== 'түсіндірме';

    if (showText) {
      el.explanationText.textContent = text;
      el.explanationText.classList.remove('is-hidden');
    } else {
      el.explanationText.textContent = '';
      el.explanationText.classList.add('is-hidden');
    }

    el.explanationImages.innerHTML = '';
    const imgIds = Array.isArray(card.explanationImageIds) ? card.explanationImageIds : [];
    let addedImg = 0;
    for (const imgId of imgIds) {
      const url = getImageObjectUrl(imgId);
      if (!url) continue;
      const img = document.createElement('img');
      img.className = 'explanation-img';
      img.src = url;
      img.alt = 'Түсіндірме суреті';
      img.title = 'Үлкейту үшін басыңыз';
      img.addEventListener('click', (e) => openImageModal(e, url));
      el.explanationImages.appendChild(img);
      addedImg++;
    }
    el.explanationImages.classList.toggle('is-hidden', addedImg === 0);

    el.explanationScrollBody.scrollTop = 0;
    el.explanationOverlay.classList.remove('is-hidden');
    el.explanationOverlay.setAttribute('aria-hidden', 'false');
    updateScrollLock();
  }

  function closeExplanationOverlay() {
    if (el.explanationOverlay.classList.contains('is-hidden')) return;
    el.explanationOverlay.classList.add('is-hidden');
    el.explanationOverlay.setAttribute('aria-hidden', 'true');
    updateScrollLock();
  }

  function explanationGoPrev() {
    closeExplanationOverlay();
    prevCard();
  }

  function explanationGoNext() {
    closeExplanationOverlay();
    advanceStudyAfterAnswer();
  }

  /* ============================================================================
     15. JSON ЭКСПОРТ / ИМПОРТ (ТҮСІНДІРМЕ + БІРНЕШЕ СУРЕТ ҚОЛДАУЫ)
     ============================================================================ */
  async function exportDataToJSON() {
    try {
      await ensureDB();
      const cards = await getAllCardsFromDB();
      if (cards.length === 0) {
        showToast('Экспорттау үшін кемінде 1 карточка болуы керек.', 'warning');
        return;
      }

      showToast('Экспорт дайындалуда...', 'info');

      const allImageRecords = await getAllImagesFromDB();
      const imageRecordMap = new Map();
      allImageRecords.forEach((rec) => {
        if (rec && rec.id) imageRecordMap.set(rec.id, rec);
      });

      const referencedIds = new Set();
      cards.forEach((c) => {
        if (c.questionImageId) referencedIds.add(c.questionImageId);
        if (c.answerImageId) referencedIds.add(c.answerImageId);
        if (Array.isArray(c.explanationImageIds)) {
          c.explanationImageIds.forEach((id) => {
            if (id) referencedIds.add(id);
          });
        }
      });

      const exportedImages = {};
      let missingCount = 0;
      let exportedImageCount = 0;

      for (const imgId of referencedIds) {
        const rec = imageRecordMap.get(imgId);
        if (!rec || !rec.blob) {
          missingCount++;
          continue;
        }
        let blob = rec.blob;
        if (blob instanceof ArrayBuffer) {
          blob = new Blob([blob], { type: rec.mimeType || 'image/png' });
        }
        if (!(blob instanceof Blob) || blob.size === 0) {
          missingCount++;
          continue;
        }
        const mimeType = rec.mimeType || blob.type || 'image/png';
        const base64Data = await blobToBase64(blob);
        exportedImages[imgId] = {
          id: imgId,
          mimeType,
          size: blob.size,
          data: base64Data
        };
        exportedImageCount++;
      }

      const sanitizedCards = cards
        .sort((a, b) => a.id - b.id)
        .map((c) => ({
          id: c.id,
          question: typeof c.question === 'string' ? c.question : '',
          answer: typeof c.answer === 'string' ? c.answer : '',
          explanation: typeof c.explanation === 'string' ? c.explanation : '',
          subject: c.subject || '',
          topic: c.topic || '',
          mistakes: c.mistakes || 0,
          reviewCount: c.reviewCount || 0,
          questionImageId: (c.questionImageId && exportedImages[c.questionImageId]) ? c.questionImageId : null,
          answerImageId: (c.answerImageId && exportedImages[c.answerImageId]) ? c.answerImageId : null,
          explanationImageIds: Array.isArray(c.explanationImageIds)
            ? c.explanationImageIds.filter((id) => id && exportedImages[id])
            : [],
          createdAt: c.createdAt || Date.now()
        }));

      const payload = {
        format: 'flashcards-pro-backup',
        version: 2,
        exportedAt: new Date().toISOString(),
        cards: sanitizedCards,
        images: exportedImages
      };

      const jsonString = JSON.stringify(payload);
      const fileBlob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
      const downloadUrl = URL.createObjectURL(fileBlob);

      const dateStamp = new Date().toISOString().slice(0, 10);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `flashcards-backup-${dateStamp}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);

      if (missingCount > 0) {
        showToast(`Экспортталды: ${sanitizedCards.length} карточка, ${exportedImageCount} сурет (${missingCount} өткізілді).`, 'warning');
      } else {
        showToast(`Сәтті экспортталды: ${sanitizedCards.length} карточка, ${exportedImageCount} сурет!`, 'success');
      }
    } catch (err) {
      console.error('Экспорт қатесі:', err);
      showToast('Экспорт қатесі: ' + err.message, 'error');
    }
  }

  function triggerImportFile() {
    el.importFileInput.value = '';
    el.importFileInput.click();
  }

  async function handleImportFileSelected(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    try {
      await ensureDB();
      allCards = await getAllCardsFromDB();

      const rawText = await file.text();
      const parsed = JSON.parse(rawText);

      let cardsList = [];
      let imagesMap = {};

      if (Array.isArray(parsed)) {
        cardsList = parsed;
      } else if (parsed && Array.isArray(parsed.cards)) {
        cardsList = parsed.cards;
        if (parsed.images && typeof parsed.images === 'object') {
          if (Array.isArray(parsed.images)) {
            parsed.images.forEach((img) => {
              if (img && img.id) imagesMap[img.id] = img;
            });
          } else {
            imagesMap = parsed.images;
          }
        }
      } else {
        showToast('Жарамсыз JSON файл форматы!', 'error');
        return;
      }

      if (cardsList.length === 0) {
        showToast('Файл ішінде карточкалар табылмады.', 'warning');
        return;
      }

      let imgCount = Object.keys(imagesMap).length;
      if (imgCount === 0) {
        cardsList.forEach((c) => {
          if (typeof c.questionImage === 'string' && c.questionImage.startsWith('data:')) imgCount++;
          if (typeof c.answerImage === 'string' && c.answerImage.startsWith('data:')) imgCount++;
        });
      }

      pendingImportPayload = { cards: cardsList, images: imagesMap };

      if (allCards.length === 0) {
        await executePendingImport('replace');
      } else {
        el.importPreviewText.textContent = `Табылды: ${cardsList.length} карточка және ${imgCount} сурет`;
        openModal(el.importModal);
      }
    } catch (err) {
      console.error('Импорт файлын оқу қатесі:', err);
      showToast('JSON файлын оқу мүмкін болмады: ' + err.message, 'error');
    }
  }

  async function executePendingImport(mode) {
    if (!pendingImportPayload) return;
    const { cards: importedCards, images: importedImages } = pendingImportPayload;
    pendingImportPayload = null;
    closeModal(el.importModal);

    showToast('Импортталуда, суреттер қалпына келтірілуде...', 'info');

    try {
      await ensureDB();

      if (mode === 'replace') {
        await clearAllDataFromDB();
      }

      const existingImages = await getAllImagesFromDB();
      const existingImageIds = new Set(existingImages.map((r) => r.id));

      const idRemap = new Map();
      let restoredImagesCount = 0;
      let failedImagesCount = 0;

      for (const [origId, imgEntry] of Object.entries(importedImages)) {
        if (!imgEntry || !imgEntry.data) {
          failedImagesCount++;
          continue;
        }
        try {
          const { blob, mimeType } = base64ToBlob(imgEntry.data, imgEntry.mimeType || 'image/png');
          let targetId = imgEntry.id || origId;

          if (mode === 'merge' && existingImageIds.has(targetId)) {
            targetId = generateImageId();
          }

          await saveImageBlobToDB(targetId, blob, mimeType);
          existingImageIds.add(targetId);
          idRemap.set(origId, targetId);
          if (imgEntry.id) idRemap.set(imgEntry.id, targetId);
          restoredImagesCount++;
        } catch (imgErr) {
          console.warn(`Суретті қалпына келтіру сәтсіз (${origId}):`, imgErr);
          failedImagesCount++;
        }
      }

      const preparedCards = [];
      for (const rawCard of importedCards) {
        if (!rawCard || typeof rawCard !== 'object') continue;

        let finalQImgId = null;
        let finalAImgId = null;
        const finalExpImgIds = [];

        if (rawCard.questionImageId && idRemap.has(rawCard.questionImageId)) {
          finalQImgId = idRemap.get(rawCard.questionImageId);
        } else if (typeof rawCard.questionImage === 'string' && rawCard.questionImage.startsWith('data:')) {
          try {
            const { blob, mimeType } = dataUrlToBlob(rawCard.questionImage);
            const newId = generateImageId();
            await saveImageBlobToDB(newId, blob, mimeType);
            finalQImgId = newId;
            restoredImagesCount++;
          } catch (_) {
            failedImagesCount++;
          }
        }

        if (rawCard.answerImageId && idRemap.has(rawCard.answerImageId)) {
          finalAImgId = idRemap.get(rawCard.answerImageId);
        } else if (typeof rawCard.answerImage === 'string' && rawCard.answerImage.startsWith('data:')) {
          try {
            const { blob, mimeType } = dataUrlToBlob(rawCard.answerImage);
            const newId = generateImageId();
            await saveImageBlobToDB(newId, blob, mimeType);
            finalAImgId = newId;
            restoredImagesCount++;
          } catch (_) {
            failedImagesCount++;
          }
        }

        if (Array.isArray(rawCard.explanationImageIds)) {
          for (const origExpId of rawCard.explanationImageIds) {
            if (origExpId && idRemap.has(origExpId)) {
              finalExpImgIds.push(idRemap.get(origExpId));
            }
          }
        }

        const qText = rawCard.question != null ? String(rawCard.question) : '';
        const aText = rawCard.answer != null ? String(rawCard.answer) : '';
        const eText = rawCard.explanation != null ? String(rawCard.explanation) : '';

        preparedCards.push({
          question: (qText || finalQImgId) ? qText : '(Сұрақсыз)',
          answer: (aText || finalAImgId) ? aText : '(Жауапсыз)',
          explanation: eText,
          subject: String(rawCard.subject || '').trim(),
          topic: String(rawCard.topic || '').trim(),
          mistakes: Number.isFinite(Number(rawCard.mistakes)) ? Number(rawCard.mistakes) : 0,
          reviewCount: Number.isFinite(Number(rawCard.reviewCount)) ? Number(rawCard.reviewCount) : 0,
          questionImageId: finalQImgId,
          answerImageId: finalAImgId,
          explanationImageIds: finalExpImgIds,
          createdAt: Number(rawCard.createdAt) || Date.now()
        });
      }

      await addCardsToDB(preparedCards);
      await loadAllImagesToObjectUrlCache();

      if (mode === 'replace') {
        filterSubject = '__ALL__';
        filterTopic = '__ALL__';
        currentSort = 'default';
      }
      selectedRoundIndex = 0;
      completedRoundsInSession.clear();
      needsFreshStudySession = true;

      await refreshAppData();

      if (failedImagesCount > 0) {
        showToast(`Импортталды: ${preparedCards.length} карточка, ${restoredImagesCount} сурет (${failedImagesCount} оқылмады).`, 'warning');
      } else {
        showToast(`Сәтті импортталды: ${preparedCards.length} карточка, ${restoredImagesCount} сурет!`, 'success');
      }
    } catch (err) {
      console.error('Импорт орындау қатесі:', err);
      showToast('Импорт кезінде қате шықты: ' + err.message, 'error');
    }
  }

  /* ============================================================================
     16. МОДАЛДАР, МӘЗІР, TOAST ЖӘНЕ XSS ҚОРҒАНЫСЫ
     ============================================================================ */
  function openModal(modalEl) {
    modalEl.classList.add('is-open');
    modalEl.setAttribute('aria-hidden', 'false');
    updateScrollLock();
  }

  function closeModal(modalEl) {
    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
    updateScrollLock();
  }

  function openImageModal(event, src) {
    if (event) event.stopPropagation();
    if (!src) return;
    el.modalImgSrc.src = src;
    openModal(el.imageModal);
  }

  function closeImageModal() {
    if (!el.imageModal.classList.contains('is-open')) return;
    closeModal(el.imageModal);
    el.modalImgSrc.removeAttribute('src');
  }

  function openOrbitSettingsModal() {
    previewCurrent = virtualIndex;
    previewTarget = virtualIndex;
    renderOrbitDots(previewDotEls, previewCurrent);
    openModal(el.orbitSettingsModal);
  }

  function closeOrbitSettingsModal() {
    closeModal(el.orbitSettingsModal);
  }

  function animatePreviewOrbit() {
    const diff = previewTarget - previewCurrent;
    if (Math.abs(diff) < 0.004) {
      previewCurrent = previewTarget;
      renderOrbitDots(previewDotEls, previewCurrent);
      previewRafId = null;
      return;
    }
    previewCurrent += diff * 0.2;
    renderOrbitDots(previewDotEls, previewCurrent);
    previewRafId = requestAnimationFrame(animatePreviewOrbit);
  }

  function spinPreviewOrbit() {
    previewTarget += 1;
    if (!previewRafId) {
      previewRafId = requestAnimationFrame(animatePreviewOrbit);
    }
  }

  function toggleDataMenu(event) {
    if (event) event.stopPropagation();
    const isNowHidden = el.dataMenuDropdown.classList.toggle('is-hidden');
    el.dataMenuBtn.setAttribute('aria-expanded', String(!isNowHidden));
  }

  function closeDataMenu() {
    el.dataMenuDropdown.classList.add('is-hidden');
    el.dataMenuBtn.setAttribute('aria-expanded', 'false');
  }

  async function clearAllCards() {
    try {
      await clearAllDataFromDB();
      closeModal(el.confirmModal);
      closeCardDetailModal();
      closeExplanationOverlay();
      filterSubject = '__ALL__';
      filterTopic = '__ALL__';
      selectedRoundIndex = 0;
      completedRoundsInSession.clear();
      needsFreshStudySession = true;
      await refreshAppData();
      if (activePageIndex === 2) {
        initStudySession();
        needsFreshStudySession = false;
      }
      showToast('Барлық карточкалар мен суреттер өшірілді', 'info');
    } catch (err) {
      console.error(err);
      showToast('Өшіру кезінде қате шықты.', 'error');
    }
  }

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast-item toast-item--${type}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => toast.remove(), 220);
    }, 2800);
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  }

  function escapeAttr(str) {
    return escapeHTML(str).replace(/"/g, '&quot;');
  }

  /* ============================================================================
     17. ОҚИҒА ТЫҢДАУШЫЛАРЫН БАЙЛАСТЫРУ
     ============================================================================ */
  function bindEvents() {
    // Тақырып және Файл мәзірі
    el.themeToggleBtn.addEventListener('click', toggleTheme);
    el.dataMenuBtn.addEventListener('click', toggleDataMenu);

    document.addEventListener('click', (e) => {
      if (!el.dataMenuWrapper.contains(e.target)) {
        closeDataMenu();
      }
    });

    el.btnExportJson.addEventListener('click', () => {
      closeDataMenu();
      exportDataToJSON();
    });

    el.btnImportJson.addEventListener('click', () => {
      closeDataMenu();
      triggerImportFile();
    });

    el.btnClearAll.addEventListener('click', () => {
      closeDataMenu();
      openModal(el.confirmModal);
    });

    el.importFileInput.addEventListener('change', handleImportFileSelected);

    // 3-беттік шексіз скролл (сенсорлық touch-қа JS кедергі жасамайды)
    el.scroller.addEventListener('touchstart', () => {
      isTouching = true;
      clearTimeout(settleTimer);
    }, { passive: true });

    el.scroller.addEventListener('touchend', () => {
      isTouching = false;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settleInfiniteScroll, 140);
    }, { passive: true });

    el.scroller.addEventListener('touchcancel', () => {
      isTouching = false;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settleInfiniteScroll, 140);
    }, { passive: true });

    el.scroller.addEventListener('scroll', () => {
      if (isRepositioning) return;
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          updateOrbit();
        });
      }
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settleInfiniteScroll, 130);
    }, { passive: true });

    if ('onscrollend' in window) {
      el.scroller.addEventListener('scrollend', () => {
        clearTimeout(settleTimer);
        settleInfiniteScroll();
      });
    }

    // Тек десктоп тінтуірі (mouse) үшін сүйреу қолдауы (8px шекті жылжумен)
    el.scroller.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (isAnyOverlayOpen()) return;
      if (e.target.closest('button, input, textarea, select, option, label, a, [contenteditable="true"], .card-scene, .no-swipe')) return;

      mouseCandidate = true;
      mouseDragging = false;
      mouseStartX = e.clientX;
      mouseStartY = e.clientY;
      mouseStartScrollLeft = el.scroller.scrollLeft;
    });

    window.addEventListener('pointermove', (e) => {
      if (!mouseCandidate && !mouseDragging) return;
      const dx = e.clientX - mouseStartX;
      const dy = e.clientY - mouseStartY;

      if (!mouseDragging) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          mouseCandidate = false;
          return;
        }
        if (Math.abs(dx) > 8) {
          mouseDragging = true;
          el.scroller.classList.add('mouse-dragging');
          document.body.classList.add('is-mouse-dragging');
          try {
            el.scroller.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
      }

      if (mouseDragging) {
        el.scroller.scrollLeft = mouseStartScrollLeft - dx;
      }
    });

    function endMouseDrag(e) {
      if (!mouseCandidate && !mouseDragging) return;
      const wasDragging = mouseDragging;
      mouseCandidate = false;
      mouseDragging = false;

      if (!wasDragging) return;

      el.scroller.classList.remove('mouse-dragging');
      document.body.classList.remove('is-mouse-dragging');
      try {
        el.scroller.releasePointerCapture(e.pointerId);
      } catch (_) {}

      const pageWidth = el.scroller.clientWidth || window.innerWidth || 1;
      const delta = el.scroller.scrollLeft - mouseStartScrollLeft;
      let targetSlot = 1;
      if (delta > pageWidth * 0.22) targetSlot = 2;
      else if (delta < -pageWidth * 0.22) targetSlot = 0;
      el.scroller.scrollTo({ left: targetSlot * pageWidth, behavior: 'smooth' });
    }

    window.addEventListener('pointerup', endMouseDrag);
    window.addEventListener('pointercancel', endMouseDrag);

    // 3 шарикті шеңбер: қысқа түрту -> келесі бет, ұзақ басу (~420ms) -> баптау модалы
    let longPressTimer = null;
    let longPressTriggered = false;
    let pressActive = false;
    let pressStartX = 0;
    let pressStartY = 0;

    function cancelOrbitPress() {
      clearTimeout(longPressTimer);
      longPressTimer = null;
      pressActive = false;
      el.mainOrbit.classList.remove('is-pressing');
    }

    el.mainOrbit.addEventListener('contextmenu', (e) => e.preventDefault());

    el.mainOrbit.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      longPressTriggered = false;
      pressActive = true;
      pressStartX = e.clientX;
      pressStartY = e.clientY;
      el.mainOrbit.classList.add('is-pressing');

      clearTimeout(longPressTimer);
      longPressTimer = setTimeout(() => {
        longPressTriggered = true;
        pressActive = false;
        el.mainOrbit.classList.remove('is-pressing');
        if (navigator.vibrate) {
          try { navigator.vibrate(15); } catch (_) {}
        }
        openOrbitSettingsModal();
      }, 420);
    });

    el.mainOrbit.addEventListener('pointermove', (e) => {
      if (!longPressTimer) return;
      if (Math.hypot(e.clientX - pressStartX, e.clientY - pressStartY) > 10) {
        cancelOrbitPress();
      }
    });

    el.mainOrbit.addEventListener('pointerup', () => {
      const shouldAdvance = pressActive && !longPressTriggered;
      cancelOrbitPress();
      if (shouldAdvance) {
        navigateToPage((activePageIndex + 1) % 3);
      }
    });

    el.mainOrbit.addEventListener('pointercancel', cancelOrbitPress);
    el.mainOrbit.addEventListener('pointerleave', cancelOrbitPress);

    el.mainOrbit.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openOrbitSettingsModal();
      }
    });

    // Шеңбер баптауы модалы
    el.previewOrbit.addEventListener('click', spinPreviewOrbit);
    el.previewOrbit.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        spinPreviewOrbit();
      }
    });

    el.dotSizeRange.addEventListener('input', () => {
      orbitSettings.dotSize = parseFloat(el.dotSizeRange.value);
      applyOrbitVisualSettings();
      saveOrbitSettings();
    });

    el.glowRange.addEventListener('input', () => {
      orbitSettings.glowLevel = parseInt(el.glowRange.value, 10);
      applyOrbitVisualSettings();
      saveOrbitSettings();
    });

    el.orbitResetBtn.addEventListener('click', () => {
      orbitSettings = { ...DEFAULT_ORBIT_SETTINGS };
      applyOrbitVisualSettings();
      saveOrbitSettings();
      showToast('Бастапқы күйге келді', 'info');
    });

    el.orbitModalClose.addEventListener('click', closeOrbitSettingsModal);
    el.orbitDoneBtn.addEventListener('click', closeOrbitSettingsModal);
    el.orbitSettingsModal.addEventListener('click', (e) => {
      if (e.target === el.orbitSettingsModal) closeOrbitSettingsModal();
    });

    // 0-бет: Қосу
    el.inputSubject.addEventListener('input', updateTopicSuggestionsForInput);
    el.selectExistingSubject.addEventListener('change', (e) => {
      if (!e.target.value) return;
      el.inputSubject.value = e.target.value;
      e.target.value = '';
      updateTopicSuggestionsForInput();
    });
    el.selectExistingTopic.addEventListener('change', (e) => {
      if (!e.target.value) return;
      el.inputTopic.value = e.target.value;
      e.target.value = '';
    });

    el.btnFillExample.addEventListener('click', fillExample);
    el.btnInsertRow.addEventListener('click', insertTemplateRow);
    el.bulkInput.addEventListener('input', validateBulkInput);
    el.bulkInput.addEventListener('paste', handleBulkTextareaPaste);
    el.btnSaveBulk.addEventListener('click', parseAndSaveCards);

    // 1-бет: Тізім сүзгілері мен сұрыптау
    el.filterSubject.addEventListener('change', (e) => {
      filterSubject = e.target.value;
      filterTopic = '__ALL__';
      selectedRoundIndex = 0;
      completedRoundsInSession.clear();
      needsFreshStudySession = true;
      updateSubjectAndTopicControls();
      renderCardsList();
      if (activePageIndex !== 2) initStudySession();
    });

    el.filterTopic.addEventListener('change', (e) => {
      filterTopic = e.target.value;
      selectedRoundIndex = 0;
      completedRoundsInSession.clear();
      needsFreshStudySession = true;
      renderCardsList();
      if (activePageIndex !== 2) initStudySession();
    });

    el.sortSelect.addEventListener('change', (e) => setSortMode(e.target.value));
    el.btnSortShuffle.addEventListener('click', () => setSortMode('random'));
    el.btnSortMistakesDesc.addEventListener('click', () => setSortMode('mistakes-desc'));

    el.btnStartStudyInline.addEventListener('click', () => navigateToPage(2));
    el.btnEmptyAdd.addEventListener('click', () => navigateToPage(0));
    el.btnEmptyImport.addEventListener('click', triggerImportFile);

    // Тізім карточкаларындағы оқиғалар (event delegation)
    el.cardsList.addEventListener('click', (e) => {
      const target = e.target;

      const delCardBtn = target.closest('[data-action="delete-card"]');
      if (delCardBtn) {
        const cardId = Number(delCardBtn.dataset.cardId);
        handleArmedDelete(e, `card:${cardId}`, delCardBtn, () => deleteCardAndAllImages(cardId));
        return;
      }

      const delImgBtn = target.closest('[data-action="delete-list-img"]');
      if (delImgBtn) {
        const cardId = Number(delImgBtn.dataset.cardId);
        const side = delImgBtn.dataset.side;
        handleArmedDelete(e, `img:${cardId}:${side}`, delImgBtn, () => removeImageFromCard(cardId, side));
        return;
      }

      const zoomImg = target.closest('[data-action="zoom-img"]');
      if (zoomImg) {
        openImageModal(e, zoomImg.src);
        return;
      }

      const openDetailBtn = target.closest('[data-action="open-detail"]');
      if (openDetailBtn) {
        openCardDetailModal(Number(openDetailBtn.dataset.cardId));
      }
    });

    el.cardsList.addEventListener('dblclick', (e) => {
      const textEl = e.target.closest('[data-list-text]');
      if (!textEl) return;
      const cardId = Number(textEl.dataset.cardId);
      const side = textEl.dataset.listText;
      const card = allCards.find((c) => c.id === cardId);
      if (!card) return;
      startInlineTextEdit(textEl, card[side]);
    });

    el.cardsList.addEventListener('focusout', (e) => {
      const textEl = e.target.closest('[data-list-text]');
      if (!textEl || textEl.getAttribute('contenteditable') !== 'true') return;
      commitInlineTextEdit(textEl, Number(textEl.dataset.cardId), textEl.dataset.listText);
    });

    el.cardsList.addEventListener('keydown', (e) => {
      const textEl = e.target.closest('[data-list-text]');
      if (!textEl || textEl.getAttribute('contenteditable') !== 'true') return;
      if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        e.stopPropagation();
        textEl.blur();
      }
    });

    el.cardsList.addEventListener('paste', async (e) => {
      const cell = e.target.closest('[data-list-cell]');
      if (!cell) return;
      const imageFile = extractImageFileFromClipboard(e);
      if (!imageFile) return;

      e.preventDefault();
      e.stopPropagation();

      const cardId = Number(cell.dataset.cardId);
      const side = cell.dataset.listCell;
      const card = allCards.find((c) => c.id === cardId);
      if (!card) return;

      try {
        const hadOld = await saveClipboardImageForCard(card, side, imageFile);
        renderCardsList();
        if (studyQueue.some((c) => c.id === cardId)) renderStudyView();
        const label = side === 'question' ? 'Сұрақ суреті' : 'Жауап суреті';
        showToast(hadOld ? `${label} алмастырылды!` : `${label} қосылды!`, 'success');
      } catch (err) {
        console.error('Сурет қою қатесі:', err);
        showToast('Суретті сақтау мүмкін болмады.', 'error');
      }
    });

    // + Карточка толық көру / өңдеу модалы
    el.detailModalClose.addEventListener('click', closeCardDetailModal);
    el.cardDetailModal.addEventListener('click', (e) => {
      if (e.target === el.cardDetailModal) closeCardDetailModal();
    });

    [el.detailQuestionText, el.detailAnswerText, el.detailExplanationText].forEach((node) => {
      node.addEventListener('dblclick', () => {
        if (activeDetailCardId == null) return;
        const card = allCards.find((c) => c.id === activeDetailCardId);
        if (!card) return;
        startInlineTextEdit(node, card[node.dataset.detailField]);
      });

      node.addEventListener('blur', () => {
        if (activeDetailCardId == null) return;
        commitInlineTextEdit(node, activeDetailCardId, node.dataset.detailField);
      });

      node.addEventListener('keydown', (e) => {
        if (node.getAttribute('contenteditable') !== 'true') return;
        if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) {
          e.preventDefault();
          e.stopPropagation();
          node.blur();
        }
      });
    });

    el.detailSectionQuestion.addEventListener('paste', (e) => handleDetailSectionPaste(e, 'question'));
    el.detailSectionAnswer.addEventListener('paste', (e) => handleDetailSectionPaste(e, 'answer'));
    el.detailSectionExplanation.addEventListener('paste', (e) => handleDetailSectionPaste(e, 'explanation'));

    // 2-бет: Жаттығу
    el.studyBackBtn.addEventListener('click', () => {
      needsFreshStudySession = true;
      navigateToPage(1);
    });

    el.btnStudyEmptyList.addEventListener('click', () => navigateToPage(1));
    el.btnStudyEmptyAdd.addEventListener('click', () => navigateToPage(0));
    el.modeBtnAll.addEventListener('click', () => setStudyMode('all'));
    el.modeBtn20.addEventListener('click', () => setStudyMode('round20'));
    el.btnRestartRound.addEventListener('click', restartCurrentRound);

    el.roundsButtons.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-round-idx]');
      if (!btn) return;
      selectRound(Number(btn.dataset.roundIdx));
    });

    el.flashcardBox.addEventListener('click', (e) => {
      const clickedText = e.target === el.cardTextDisplay || el.cardTextDisplay.contains(e.target);
      if (clickedText) {
        if (registerStudyTextTap(e, true)) return;
      } else if (studyTapCount > 0 && !e.target.closest('button, img')) {
        if (registerStudyTextTap(e, false)) return;
      } else {
        resetStudyTapState();
      }
      flipCard();
    });

    el.cardTextDisplay.addEventListener('blur', saveStudyTextEdit);
    el.cardTextDisplay.addEventListener('keydown', (e) => {
      if (el.cardTextDisplay.getAttribute('contenteditable') !== 'true') return;
      e.stopPropagation();
      if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        el.cardTextDisplay.blur();
      }
    });

    el.cardImgElement.addEventListener('click', (e) => {
      openImageModal(e, el.cardImgElement.src);
    });

    el.btnRemoveStudyImage.addEventListener('click', (e) => {
      const card = studyQueue[currentStudyIndex];
      if (!card) return;
      const side = isFlipped ? 'answer' : 'question';
      handleArmedDelete(e, `study-img:${card.id}:${side}`, el.btnRemoveStudyImage, () => removeImageFromCard(card.id, side));
    });

    el.btnStudyPrev.addEventListener('click', prevCard);
    el.btnStudyNext.addEventListener('click', nextCard);
    el.btnStudyUnknown.addEventListener('click', () => markCardAnswer(false));
    el.btnStudyKnown.addEventListener('click', () => markCardAnswer(true));

    // Толық экранды Түсіндірме беті
    el.explanationCloseBtn.addEventListener('click', closeExplanationOverlay);
    el.explanationPrevBtn.addEventListener('click', explanationGoPrev);
    el.explanationNextBtn.addEventListener('click', explanationGoNext);

    // Растау / Импорт / Сурет үлкейту модалдары
    el.confirmCancelBtn.addEventListener('click', () => closeModal(el.confirmModal));
    el.confirmOkBtn.addEventListener('click', clearAllCards);
    el.confirmModal.addEventListener('click', (e) => {
      if (e.target === el.confirmModal) closeModal(el.confirmModal);
    });

    el.importCancelBtn.addEventListener('click', () => {
      pendingImportPayload = null;
      closeModal(el.importModal);
    });
    el.importMergeBtn.addEventListener('click', () => executePendingImport('merge'));
    el.importReplaceBtn.addEventListener('click', () => executePendingImport('replace'));
    el.importModal.addEventListener('click', (e) => {
      if (e.target === el.importModal) {
        pendingImportPayload = null;
        closeModal(el.importModal);
      }
    });

    el.imageModalClose.addEventListener('click', closeImageModal);
    el.imageModal.addEventListener('click', (e) => {
      if (e.target === el.imageModal) closeImageModal();
    });

    // Жаттығу бетіндегі глобал Ctrl+V сурет қою (қақтығыссыз!)
    document.addEventListener('paste', async (e) => {
      if (activePageIndex !== 2) return;
      if (isAnyOverlayOpen()) return;
      if (studyQueue.length === 0 || isRoundCompleted) return;

      const activeEl = document.activeElement;
      const tag = activeEl ? activeEl.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const imageFile = extractImageFileFromClipboard(e);
      if (!imageFile) return;

      e.preventDefault();
      const card = studyQueue[currentStudyIndex];
      if (!card) return;

      const side = isFlipped ? 'answer' : 'question';
      try {
        const hadOld = await saveClipboardImageForCard(card, side, imageFile);
        renderStudyView();
        const label = side === 'question' ? 'Сұрақ суреті' : 'Жауап суреті';
        showToast(hadOld ? `${label} алмастырылды!` : `${label} қосылды!`, 'success');
      } catch (err) {
        console.error('Жаттығуда сурет қою қатесі:', err);
        showToast('Суретті сақтау мүмкін болмады.', 'error');
      }
    });

    // Пернетақта (keydown) — қақтығыссыз және ең үстіңгі модал басымдығымен
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (el.imageModal.classList.contains('is-open')) {
          closeImageModal();
          return;
        }
        if (!el.explanationOverlay.classList.contains('is-hidden')) {
          closeExplanationOverlay();
          return;
        }
        const activeEdit = document.activeElement;
        if (activeEdit && activeEdit.getAttribute('contenteditable') === 'true') {
          activeEdit.blur();
          return;
        }
        if (el.cardDetailModal.classList.contains('is-open')) {
          closeCardDetailModal();
          return;
        }
        if (el.orbitSettingsModal.classList.contains('is-open')) {
          closeOrbitSettingsModal();
          return;
        }
        if (el.confirmModal.classList.contains('is-open')) {
          closeModal(el.confirmModal);
          return;
        }
        if (el.importModal.classList.contains('is-open')) {
          pendingImportPayload = null;
          closeModal(el.importModal);
          return;
        }
        if (!el.dataMenuDropdown.classList.contains('is-hidden')) {
          closeDataMenu();
        }
        return;
      }

      // Сурет үлкейту немесе басқа модал ашық болса, жаттығу пернелерін бөгеу
      if (
        el.imageModal.classList.contains('is-open') ||
        el.cardDetailModal.classList.contains('is-open') ||
        el.orbitSettingsModal.classList.contains('is-open') ||
        el.confirmModal.classList.contains('is-open') ||
        el.importModal.classList.contains('is-open')
      ) {
        return;
      }

      // Толық экранды Түсіндірме беті ашық тұрғанда
      if (!el.explanationOverlay.classList.contains('is-hidden')) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          explanationGoPrev();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          explanationGoNext();
        }
        return;
      }

      // Тек Жаттығу беті белсенді болғанда (және мәтін өңделмей тұрғанда)
      if (activePageIndex !== 2 || studyQueue.length === 0 || isRoundCompleted) return;
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.getAttribute('contenteditable') === 'true' ||
          activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        flipCard();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextCard();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevCard();
      } else if (e.key === '1') {
        e.preventDefault();
        markCardAnswer(false);
      } else if (e.key === '2') {
        e.preventDefault();
        markCardAnswer(true);
      }
    });

    // Экран өлшемі өзгергенде (көлденең ені өзгерсе немесе центрінен ауытқыса) қайта центрлеу
    let lastViewportWidth = window.innerWidth;
    window.addEventListener('resize', () => {
      if (isTouching || mouseDragging) return;
      const currentW = window.innerWidth;
      if (currentW !== lastViewportWidth) {
        lastViewportWidth = currentW;
        centerScroller();
      }
    });
  }

  /* ============================================================================
     18. БАСТАПҚЫ ІСКЕ ҚОСУ (BOOT)
     ============================================================================ */
  async function boot() {
    syncThemeIcons();
    applyPageOrders();
    applyOrbitVisualSettings();
    validateBulkInput();
    bindEvents();
    centerScroller();

    try {
      await ensureDB();
      await migrateLegacyDataIfNeeded();
      await loadAllImagesToObjectUrlCache();
      await refreshAppData();
      initStudySession();
      needsFreshStudySession = false;
    } catch (err) {
      console.error('Іске қосу қатесі:', err);
      showToast('Дерекқорды ашу кезінде қате шықты.', 'error');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
