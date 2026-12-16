/* ============================================================
   WORD OF LIFE CHURCH TAVETA — Main Script
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Scroll restoration: always land at top on navigation ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) window.scrollTo(0, 0);
  });

  /* ---------- Sticky navbar shadow ---------- */
  var navbar = document.getElementById('navbar');
  if (navbar) {
    var onScroll = function () {
      navbar.classList.toggle('scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile hamburger menu ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var navMenu = document.getElementById('nav-menu');
  if (toggle && navMenu) {
    var closeMenu = function () {
      document.body.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    };
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    // Close menu when a link inside it is clicked
    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    // Close when tapping outside the menu (e.g. on the dim overlay).
    // Note: use contains() — the event target may be the toggle's inner
    // <span> bars, which are never === the toggle button itself.
    document.addEventListener('click', function (e) {
      if (document.body.classList.contains('nav-open') &&
          !navMenu.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });
  }

  /* ---------- Highlight active nav link ---------- */
  var current = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  document.querySelectorAll('.nav-link').forEach(function (link) {
    if (link.getAttribute('href').replace(/\.html$/, '') === current) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
      var grp = link.closest('.has-sub'); if (grp) grp.querySelector('.nav-group').classList.add('active');
    }
  });

  /* ---------- Back-to-top button ---------- */
  var toTop = document.getElementById('toTop');
  if (toTop) {
    window.addEventListener('scroll', function () {
      toTop.classList.toggle('show', window.scrollY > 420);
    }, { passive: true });
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Graceful fallback for missing images (placeholders until photos are added) ---------- */
  document.querySelectorAll('.media img').forEach(function (img) {
    var hide = function () { img.style.display = 'none'; };
    if (img.complete && img.naturalWidth === 0) hide();
    else img.addEventListener('error', hide);
  });

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 0.07 + 's';
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Animate progress bars when visible ---------- */
  var bars = document.querySelectorAll('.progress-bar');
  if (bars.length) {
    var barIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.width = entry.target.getAttribute('data-progress') + '%';
          barIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    bars.forEach(function (b) { barIO.observe(b); });
  }

  /* ---------- Upcoming gatherings: always show the next real date ---------- */
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var DAYS = { sun: 0, wed: 3, fri: 5, sat1: 6, sat3: 6 };
  var nthSat = function (y, m, n) {
    var d = new Date(y, m, 1);
    while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
    d.setDate(d.getDate() + 7 * (n - 1));
    return d;
  };
  var nextDate = function (key) {
    var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (key === 'sat1' || key === 'sat3') {
      var n = key === 'sat1' ? 1 : 3;
      var d = nthSat(today.getFullYear(), today.getMonth(), n);
      if (d < today) d = nthSat(today.getFullYear(), today.getMonth() + 1, n);
      return d;
    }
    var diff = (DAYS[key] - today.getDay() + 7) % 7;
    return new Date(today.getFullYear(), today.getMonth(), today.getDate() + diff);
  };
  var evCards = Array.prototype.slice.call(document.querySelectorAll('[data-next]'));
  if (evCards.length) {
    evCards.forEach(function (c) { c._d = nextDate(c.getAttribute('data-next')); });
    evCards.sort(function (a, b) { return a._d - b._d; });
    evCards.forEach(function (c) {
      c.parentNode.appendChild(c);
      c.querySelector('.d').textContent = c._d.getDate();
      c.querySelector('.m').textContent = MONTHS[c._d.getMonth()];
    });
  }

  /* ---------- Gallery filtering ---------- */
  var filterBar = document.getElementById('filterBar');
  if (filterBar) {
    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn');
      if (!btn) return;
      filterBar.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var cat = btn.getAttribute('data-filter');
      document.querySelectorAll('.gallery-item').forEach(function (item) {
        var match = cat === 'all' || item.getAttribute('data-category').split(' ').indexOf(cat) !== -1;
        item.classList.toggle('hidden', !match);
      });
    });
  }

  /* ---------- Lightbox ---------- */
  var lightbox = document.getElementById('lightbox');
  if (lightbox) {
    var lbImg = lightbox.querySelector('img');
    var lbCap = lightbox.querySelector('figcaption');
    var closeLb = function () { lightbox.classList.remove('open'); document.body.style.overflow = ''; };
    document.querySelectorAll('.gallery-item').forEach(function (item) {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); item.click(); }
      });
      item.addEventListener('click', function () {
        var img = item.querySelector('img');
        if (!img || !img.src) return;
        lbImg.src = img.src;
        lbImg.alt = img.alt || '';
        lbCap.textContent = item.getAttribute('data-caption') || img.alt || '';
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    });
    lightbox.querySelector('.lightbox-close').addEventListener('click', closeLb);
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLb(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });
  }

  /* ---------- Contact form (mailto + WhatsApp fallback) ---------- */
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    var buildBody = function () {
      var name = (document.getElementById('cf-name') || {}).value || '';
      var email = (document.getElementById('cf-email') || {}).value || '';
      var phone = (document.getElementById('cf-phone') || {}).value || '';
      var subject = (document.getElementById('cf-subject') || {}).value || 'General Inquiry';
      var message = (document.getElementById('cf-message') || {}).value || '';
      var lines = ['Name: ' + name];
      if (email) lines.push('Email: ' + email);
      if (phone) lines.push('Phone: ' + phone);
      lines.push('Subject: ' + subject, '', message);
      return { subject: subject, body: lines.join('\n') };
    };

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('cf-name') || {}).value || '';
      var message = (document.getElementById('cf-message') || {}).value || '';
      if (!name.trim() || !message.trim()) {
        alert('Please fill in your name and message before sending.');
        return;
      }
      var data = buildBody();
      var mailto = 'mailto:info@wolctaveta.org?subject=' + encodeURIComponent('Website: ' + data.subject) +
                   '&body=' + encodeURIComponent(data.body);
      var waText = encodeURIComponent('Hello Word of Life Church Taveta!\n\n' + data.body);
      // Point both WhatsApp quick-chat links at the composed message
      ['waSend', 'waSend2'].forEach(function (id) {
        var a = document.getElementById(id);
        if (a) a.href = 'https://wa.me/254712345678?text=' + waText;
      });
      var success = document.getElementById('formSuccess');
      if (success) success.classList.add('show');
      window.location.href = mailto; // opens the user's email app
    });
  }

  /* ---------- Notifications bell (reads js/notifications.json, auto-refreshes) ---------- */
  var bell = document.getElementById('navBell');
  if (bell) {
    var badge = document.getElementById('bellBadge');
    var panel = document.getElementById('notifPanel');
    var list = document.getElementById('notifList');
    var empty = document.getElementById('notifEmpty');
    var markAllBtn = document.getElementById('notifMarkAll');
    var STORE_KEY = 'wolc_notifs_read_v1';

    var readIds = [];
    try { readIds = JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (err) { readIds = []; }

    var currentItems = [];
    var lastCount = null;

    // Fallback used when the JSON cannot be fetched (e.g. opened via file://)
    var FALLBACK = { items: [] };

    var esc = function (s) {
      var d = document.createElement('div');
      d.textContent = s || '';
      return d.innerHTML;
    };

    var saveRead = function () {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(readIds)); } catch (err) { /* private mode */ }
    };

    var renderNotifications = function (data) {
      var items = (data && data.items) || [];
      currentItems = items;
      // prune stored read-ids that no longer exist in the feed
      var ids = items.map(function (i) { return i.id; });
      readIds = readIds.filter(function (id) { return ids.indexOf(id) !== -1; });

      var unread = items.filter(function (i) { return readIds.indexOf(i.id) === -1; });
      badge.hidden = unread.length === 0;
      badge.textContent = unread.length > 9 ? '9+' : String(unread.length);

      // pop the badge when the unread count grows
      if (lastCount !== null && unread.length > lastCount) {
        badge.classList.remove('pop'); void badge.offsetWidth; badge.classList.add('pop');
      }
      lastCount = unread.length;

      list.innerHTML = '';
      if (!items.length) { empty.hidden = false; return; }
      empty.hidden = true;

      items.forEach(function (item) {
        var isUnread = readIds.indexOf(item.id) === -1;
        var el = document.createElement('div');
        el.className = 'notif-item' + (isUnread ? ' unread' : '');
        el.setAttribute('role', 'button');
        el.setAttribute('tabindex', '0');
        el.innerHTML =
          '<span class="notif-dot' + (isUnread ? '' : ' read') + '" aria-hidden="true"></span>' +
          '<div class="notif-body-wrap">' +
            '<div class="notif-title">' + esc(item.title) + '</div>' +
            (item.body ? '<p class="notif-text">' + esc(item.body) + '</p>' : '') +
            '<span class="notif-date">' + esc(item.date || '') + '</span>' +
          '</div>';
        var open = function () {
          if (isUnread) {
            readIds.push(item.id);
            saveRead();
            renderNotifications({ items: currentItems });
          }
          if (item.url) {
            window.location.href = item.url;
          } else {
            panel.classList.remove('open');
            bell.setAttribute('aria-expanded', 'false');
          }
        };
        el.addEventListener('click', open);
        el.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
        });
        list.appendChild(el);
      });
    };

    var loadNotifications = function () {
      fetch('js/notifications.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(renderNotifications)
        .catch(function () { renderNotifications(FALLBACK); });
    };

    var closePanel = function () {
      panel.classList.remove('open');
      bell.setAttribute('aria-expanded', 'false');
    };

    bell.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = panel.classList.toggle('open');
      bell.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        bell.querySelector('svg').classList.remove('bell-swing');
        void bell.querySelector('svg').offsetWidth;
        bell.querySelector('svg').classList.add('bell-swing');
      }
    });

    if (markAllBtn) {
      markAllBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        currentItems.forEach(function (i) {
          if (readIds.indexOf(i.id) === -1) readIds.push(i.id);
        });
        saveRead();
        renderNotifications({ items: currentItems });
      });
    }

    document.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !bell.contains(e.target)) {
        closePanel();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closePanel();
    });

    // Initial load, then keep checking for updates:
    //  - every 60 seconds (admin may have published a new notification)
    //  - whenever the tab becomes visible again
    loadNotifications();
    setInterval(loadNotifications, 60000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) loadNotifications();
    });
  }

  /* ---------- Grouped nav: dropdowns (desktop) / accordions (mobile) ---------- */
  var groups = document.querySelectorAll('.has-sub');
  var closeGroups = function (except) {
    groups.forEach(function (g) {
      if (g === except) return;
      g.classList.remove('open');
      g.querySelector('.nav-group').setAttribute('aria-expanded', 'false');
    });
  };
  groups.forEach(function (g) {
    var btn = g.querySelector('.nav-group');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !g.classList.contains('open');
      closeGroups(g);
      g.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-sub')) closeGroups();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var f = document.activeElement;
      if (f && f.closest && f.closest('.has-sub')) f.closest('.has-sub').querySelector('.nav-group').focus();
      closeGroups();
      if (document.activeElement && document.activeElement.blur && document.activeElement.closest('.subnav')) document.activeElement.blur();
    }
  });
  if (navMenu) navMenu.querySelectorAll('.subnav a').forEach(function (a) {
    a.addEventListener('click', function () { closeGroups(); });
  });

})();
