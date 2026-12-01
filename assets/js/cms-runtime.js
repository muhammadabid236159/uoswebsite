/* University of Swat - CMS Runtime Applier & IndexedDB Media Helper */
(function () {
  'use strict';

  var SECTIONS_KEY = 'uos_cms_sections_v1';
  var THEME_KEY = 'uos_cms_theme_v1';
  var PAGES_KEY = 'uos_cms_pages';
  var DB_NAME = 'uos_cms_media_db';
  var STORE_NAME = 'media';

  function openMediaDB() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB not supported'));
        return;
      }
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = function (e) { resolve(e.target.result); };
      req.onerror = function (e) { reject(e.target.error); };
    });
  }

  function getAllMedia() {
    return openMediaDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, 'readonly');
        var store = tx.objectStore(STORE_NAME);
        var req = store.getAll();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { reject(req.error); };
      });
    }).catch(function () { return []; });
  }

  function saveMediaItem(item) {
    return openMediaDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(item);
        tx.oncomplete = function () { resolve(item); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  function deleteMediaItem(id) {
    return openMediaDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  function applyTheme(theme) {
    if (!theme) return;
    var root = document.documentElement;
    if (theme.primary) {
      root.style.setProperty('--g', theme.primary);
      root.style.setProperty('--green-900', theme.primary);
    }
    if (theme.gold) {
      root.style.setProperty('--gold', theme.gold);
      root.style.setProperty('--gold-400', theme.gold);
    }
    if (theme.bg && theme.mode !== 'dark') {
      root.style.setProperty('--bg', theme.bg);
      document.body.style.backgroundColor = theme.bg;
    } else if (theme.mode === 'dark') {
      document.body.style.backgroundColor = '';
    }
    if (theme.text && theme.mode !== 'dark') {
      root.style.setProperty('--ink', theme.text);
    }
    if (theme.font) {
      var fontStack = "'" + theme.font + "', 'Inter', system-ui, sans-serif";
      root.style.setProperty('--font-sans', fontStack);
      document.body.style.fontFamily = fontStack;
    }
    if (theme.fontSize) {
      root.style.fontSize = theme.fontSize + 'px';
    }
    if (theme.lineHeight) {
      document.body.style.lineHeight = String(theme.lineHeight);
    }
    root.setAttribute('data-uos-theme', theme.mode === 'dark' ? 'dark' : 'light');
  }

  function deriveSectionId(sec, idx) {
    if (sec.getAttribute('data-cms-id')) return sec.getAttribute('data-cms-id');
    if (sec.id) return 'sec-' + sec.id;
    var cls = (sec.className || '').split(/\s+/).filter(Boolean)[0] || 'section';
    return 'sec-' + cls + '-' + idx;
  }

  function deriveSectionLabel(sec, idx) {
    var h = sec.querySelector('h1, h2, h3');
    if (h && h.textContent.trim()) return h.textContent.trim().slice(0, 48);
    if (sec.getAttribute('aria-label')) return sec.getAttribute('aria-label');
    return 'Section ' + (idx + 1);
  }

  function applySectionsConfig(mediaMap) {
    var main = document.getElementById('main');
    if (!main) return;

    var domSections = Array.prototype.slice.call(main.children).filter(function (el) {
      return el.tagName === 'SECTION';
    });

    var sectionMap = {};
    domSections.forEach(function (sec, idx) {
      var cid = deriveSectionId(sec, idx);
      sec.setAttribute('data-cms-id', cid);
      if (!sec.getAttribute('data-cms-label')) {
        sec.setAttribute('data-cms-label', deriveSectionLabel(sec, idx));
      }
      sectionMap[cid] = sec;
    });

    var savedRaw = localStorage.getItem(SECTIONS_KEY);
    if (!savedRaw) return;

    var saved;
    try { saved = JSON.parse(savedRaw); } catch (e) { return; }
    if (!Array.isArray(saved) || !saved.length) return;

    // Reorder & insert custom sections
    saved.forEach(function (cfg) {
      var el = sectionMap[cfg.id];
      if (!el && cfg.isCustom && cfg.customHtml) {
        var wrapper = document.createElement('div');
        wrapper.innerHTML = cfg.customHtml.trim();
        el = wrapper.firstElementChild;
        if (el) {
          el.setAttribute('data-cms-id', cfg.id);
          el.setAttribute('data-cms-custom', '1');
          sectionMap[cfg.id] = el;
        }
      }
      if (!el) return;

      main.appendChild(el);

      // Visibility
      el.style.display = cfg.visible === false ? 'none' : '';
      el.classList.toggle('cms-hide-desktop', !!cfg.hideDesktop);
      el.classList.toggle('cms-hide-tablet', !!cfg.hideTablet);
      el.classList.toggle('cms-hide-mobile', !!cfg.hideMobile);

      // Animation
      if (cfg.animation && cfg.animation !== 'none') {
        el.setAttribute('data-cms-anim', cfg.animation);
      } else {
        el.removeAttribute('data-cms-anim');
      }

      // Element overrides (text, html, href, src, bg, color)
      if (cfg.overrides && typeof cfg.overrides === 'object') {
        Object.keys(cfg.overrides).forEach(function (key) {
          var ov = cfg.overrides[key];
          var target = el.querySelector('[data-cms-el="' + key + '"]');
          if (!target) {
            // Fallback by tag+index key like "h2:0" or "img:1"
            var parts = key.split(':');
            if (parts.length === 2) {
              var candidates = el.querySelectorAll(parts[0]);
              target = candidates[parseInt(parts[1], 10)];
            }
          }
          if (!target || !ov) return;
          if (ov.html !== undefined) target.innerHTML = ov.html;
          else if (ov.text !== undefined) target.textContent = ov.text;
          if (ov.href !== undefined && target.tagName === 'A') target.setAttribute('href', ov.href);
          if (ov.src !== undefined && target.tagName === 'IMG') {
            if (ov.mediaId && mediaMap[ov.mediaId]) {
              target.setAttribute('src', mediaMap[ov.mediaId]);
            } else {
              target.setAttribute('src', ov.src);
            }
          }
          if (ov.btnBg) target.style.backgroundColor = ov.btnBg;
          if (ov.btnColor) target.style.color = ov.btnColor;
        });
      }
    });

    initScrollAnimations();
  }

  function initScrollAnimations() {
    var animEls = document.querySelectorAll('[data-cms-anim]');
    if (!animEls.length) return;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('cms-anim-in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      animEls.forEach(function (el) { io.observe(el); });
    } else {
      animEls.forEach(function (el) { el.classList.add('cms-anim-in'); });
    }
  }

  function enableVisualEditBridge() {
    if (window.location.search.indexOf('cms_edit=1') === -1) return;
    document.documentElement.classList.add('uos-visual-edit-mode');

    var main = document.getElementById('main');
    if (!main) return;

    // Assign stable data-cms-el keys inside each section for editable elements
    function tagEditableElements() {
      main.querySelectorAll('section').forEach(function (sec) {
        var counts = {};
        sec.querySelectorAll('h1, h2, h3, h4, p, a.btn, a.link-arrow, a.story-tile, img, figcaption strong, figcaption span, .eyebrow, .lead, .lead-mut').forEach(function (el) {
          var tag = el.tagName.toLowerCase();
          counts[tag] = (counts[tag] || 0);
          var key = tag + ':' + counts[tag];
          counts[tag]++;
          if (!el.getAttribute('data-cms-el')) {
            el.setAttribute('data-cms-el', key);
          }
        });
      });
    }
    tagEditableElements();

    var selectedEl = null;
    main.addEventListener('click', function (e) {
      var editable = e.target.closest('[data-cms-el]');
      var section = e.target.closest('section[data-cms-id]');
      if (!section) return;
      e.preventDefault();
      e.stopPropagation();

      if (selectedEl) selectedEl.classList.remove('uos-cms-selected');
      selectedEl = editable || section;
      selectedEl.classList.add('uos-cms-selected');

      var payload = {
        type: 'UOS_CMS_SELECT',
        sectionId: section.getAttribute('data-cms-id'),
        sectionLabel: section.getAttribute('data-cms-label') || section.getAttribute('data-cms-id'),
        elKey: editable ? editable.getAttribute('data-cms-el') : null,
        tag: editable ? editable.tagName.toLowerCase() : 'section',
        text: editable ? editable.textContent.trim() : '',
        html: editable ? editable.innerHTML : '',
        href: editable && editable.tagName === 'A' ? editable.getAttribute('href') : '',
        src: editable && editable.tagName === 'IMG' ? editable.getAttribute('src') : ''
      };
      window.parent.postMessage(payload, '*');
    }, true);

    window.addEventListener('message', function (e) {
      if (!e.data || e.data.type !== 'UOS_CMS_REFRESH') return;
      window.location.reload();
    });
  }

  function init() {
    try {
      var themeRaw = localStorage.getItem(THEME_KEY);
      if (themeRaw) applyTheme(JSON.parse(themeRaw));
    } catch (e) {}

    getAllMedia().then(function (items) {
      var mediaMap = {};
      items.forEach(function (it) {
        if (it && it.id && it.dataUrl) mediaMap[it.id] = it.dataUrl;
      });
      applySectionsConfig(mediaMap);
      enableVisualEditBridge();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.UOS_CMS = {
    SECTIONS_KEY: SECTIONS_KEY,
    THEME_KEY: THEME_KEY,
    PAGES_KEY: PAGES_KEY,
    getAllMedia: getAllMedia,
    saveMediaItem: saveMediaItem,
    deleteMediaItem: deleteMediaItem,
    applyTheme: applyTheme
  };
})();
