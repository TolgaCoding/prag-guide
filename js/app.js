(function () {
  'use strict';

  const DATA = window.PRAGUE_DATA;
  const ROUTES = window.PRAGUE_ROUTES || {};
  const STORAGE_KEY = 'prag_guide_state_v1';

  // -------------------- Crisp Uniform SVG Icon System --------------------
  const SVG_ICONS = {
    hotel: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>',
    classic: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M4 18h16M6 18V9m4 9V9m4 9V9m4 9V9M2 9l10-6 10 6"/></svg>',
    view: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>',
    gem: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    cafe: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>',
    food: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>',
    evening: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    heart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    heartFill: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    nav: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>',
    pin: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    clock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    walk: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M10 22l2-7 3 3v4M9 11l3-2 4 3M7 18l3-5"/></svg>',
    tram: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="15" rx="2"/><path d="M4 11h16M12 3v8M8 21l2-3M16 21l-2-3"/></svg>',
    card: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
    spark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>',
    chevLeft: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    chevRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    close: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
  };

  // -------------------- Persistent User State --------------------
  const defaultUserState = {
    favorites: ['cafe-imperial', 'bridge-tower', 'novy-svet', 'kuchyn', 'vysehrad'],
    visited: [],
    notes: {},
    customSpots: [],
    iosBannerDismissed: false
  };

  function loadUserState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultUserState);
      const p = JSON.parse(raw);
      return {
        favorites: Array.isArray(p.favorites) ? p.favorites : [],
        visited: Array.isArray(p.visited) ? p.visited : [],
        notes: p.notes && typeof p.notes === 'object' ? p.notes : {},
        customSpots: Array.isArray(p.customSpots) ? p.customSpots : [],
        iosBannerDismissed: Boolean(p.iosBannerDismissed)
      };
    } catch {
      return structuredClone(defaultUserState);
    }
  }

  function saveUserState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
    } catch {
      // ignore
    }
  }

  let userState = loadUserState();

  // -------------------- UI State --------------------
  const isAppleDevice = /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent || '') && (
    /iPad|iPhone|iPod/.test(navigator.userAgent || '') || navigator.maxTouchPoints > 1
  );

  const ui = {
    mobileTab: 'map',       // map | days | explore | guide
    desktopTab: 'days',     // days | explore | guide
    activeItineraryDay: 1,  // 1 | 2 | 3 (inside '3 Tage' segmented view)
    dayFilter: 'all',       // all | 1 | 2 | 3 | 4 (on map & explore)
    categoryFilter: 'all',
    quickFilter: 'none',    // none | indoor | walk | fav | open | nearby
    searchQuery: '',
    selectedSpotId: null,   // active spot highlighted on map (shows floating card on mobile map)
    detailSpotId: null,     // spot currently opened in full Detail view/sheet
    userLocation: null,
    gpsWatchId: null,
    pinMode: false,
    pendingPinLatLng: null,
    mapStyleIndex: 0
  };

  const TILE_STYLES = [
    {
      name: 'Stadtplan (Warm)',
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
      warmFilter: true
    },
    {
      name: 'Stadtplan (Klar)',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      attribution: '&copy; Esri, OSM',
      maxZoom: 19,
      warmFilter: false
    },
    {
      name: 'Satellit',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: '&copy; Esri, Maxar',
      maxZoom: 19,
      warmFilter: false
    }
  ];

  // -------------------- Helpers --------------------
  function isMobile() {
    return window.innerWidth < 900;
  }

  function getAllSpots() {
    return [...DATA.spots, ...userState.customSpots];
  }

  function getSpotById(id) {
    return getAllSpots().find((s) => s.id === id) || null;
  }

  function isFav(id) {
    return userState.favorites.includes(id);
  }

  function isVisited(id) {
    return userState.visited.includes(id);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function haversineMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const r = (d) => (d * Math.PI) / 180;
    const dLat = r(lat2 - lat1);
    const dLon = r(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function distanceFromRef(spot) {
    const ref = ui.userLocation || DATA.hotel;
    return haversineMeters(ref.lat, ref.lng, spot.lat, spot.lng);
  }

  function formatWalkShort(spot) {
    const refLabel = ui.userLocation ? 'von dir' : 'ab Hilton';
    const meters = distanceFromRef(spot);
    if (meters < 45) return ui.userLocation ? 'Direkt hier' : 'Startpunkt';
    const walkM = Math.round((meters * 1.22) / 10) * 10;
    const walkMin = Math.max(1, Math.round(walkM / 75));
    const dStr = walkM >= 1000 ? `${(walkM / 1000).toFixed(1).replace('.', ',')} km` : `${walkM} m`;
    return `${walkMin} Min (${dStr}) ${refLabel}`;
  }

  function appleMapsUrl(spot) {
    return `https://maps.apple.com/?daddr=${spot.lat},${spot.lng}&dirflg=w&q=${encodeURIComponent(spot.name)}`;
  }

  function googleMapsUrl(spot) {
    return `https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}&travelmode=walking`;
  }

  function primaryNav(spot) {
    return isAppleDevice
      ? { label: 'Apple Karten', url: appleMapsUrl(spot), altLabel: 'Google Maps', altUrl: googleMapsUrl(spot) }
      : { label: 'Google Maps', url: googleMapsUrl(spot), altLabel: 'Apple Karten', altUrl: appleMapsUrl(spot) };
  }

  function isIosSafariNotInstalled() {
    const ua = navigator.userAgent || '';
    const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    return isIos && !isStandalone && !userState.iosBannerDismissed;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
  }

  // -------------------- Sync Encoding --------------------
  function encodeSyncPayload() {
    const payload = { v: 1, f: userState.favorites, d: userState.visited, n: userState.notes, c: userState.customSpots };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let bin = '';
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeSyncPayload(str) {
    try {
      let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
      const p = JSON.parse(new TextDecoder().decode(bytes));
      if (!p || p.v !== 1) return null;
      return {
        favorites: Array.isArray(p.f) ? p.f : [],
        visited: Array.isArray(p.d) ? p.d : [],
        notes: p.n && typeof p.n === 'object' ? p.n : {},
        customSpots: Array.isArray(p.c) ? p.c : []
      };
    } catch {
      return null;
    }
  }

  function mergeIncomingState(incoming) {
    userState.favorites = [...new Set([...userState.favorites, ...incoming.favorites])];
    userState.visited = [...new Set([...userState.visited, ...incoming.visited])];
    Object.entries(incoming.notes).forEach(([k, v]) => {
      if (!v || !String(v).trim()) return;
      if (!userState.notes[k]) userState.notes[k] = v;
      else if (!userState.notes[k].includes(v)) userState.notes[k] = `${userState.notes[k]}\n— ${v}`;
    });
    const ids = new Set(userState.customSpots.map((s) => s.id));
    incoming.customSpots.forEach((s) => {
      if (s && s.id && !ids.has(s.id) && typeof s.lat === 'number' && typeof s.lng === 'number') {
        userState.customSpots.push(s);
      }
    });
    saveUserState();
  }

  // -------------------- Leaflet Map Setup --------------------
  const map = L.map('map', {
    center: [50.0872, 14.4192],
    zoom: 14,
    zoomControl: false,
    tapTolerance: 18
  });

  L.control.zoom({ position: 'bottomright' }).addTo(map);

  let currentTileLayer = null;
  function setTileStyle(idx) {
    ui.mapStyleIndex = idx % TILE_STYLES.length;
    const style = TILE_STYLES[ui.mapStyleIndex];
    if (currentTileLayer) map.removeLayer(currentTileLayer);
    currentTileLayer = L.tileLayer(style.url, {
      attribution: style.attribution,
      maxZoom: style.maxZoom,
      crossOrigin: true
    }).addTo(map);
    const mapEl = document.getElementById('map');
    if (mapEl) mapEl.classList.toggle('map-warm', Boolean(style.warmFilter));
  }
  setTileStyle(0);

  const routeLayer = L.layerGroup().addTo(map);
  const markersLayer = L.layerGroup().addTo(map);
  let gpsMarker = null;
  let gpsCircle = null;

  // -------------------- Spot Filtering & Ordering --------------------
  function getFilteredSpots(opts = {}) {
    const q = ui.searchQuery.trim().toLowerCase();
    const useDay = opts.ignoreDay ? 'all' : ui.dayFilter;

    let list = getAllSpots().filter((spot) => {
      if (useDay !== 'all') {
        const d = Number(useDay);
        if (spot.day !== d && spot.id !== 'hilton-atrium') return false;
      }
      if (ui.categoryFilter !== 'all' && spot.category !== ui.categoryFilter) {
        if (!(spot.id === 'hilton-atrium' && ui.categoryFilter === 'hotel')) return false;
      }
      if (ui.quickFilter === 'indoor' && !spot.indoor) return false;
      if (ui.quickFilter === 'walk' && !spot.walkFromHotel) return false;
      if (ui.quickFilter === 'open' && (isVisited(spot.id) || spot.id === 'hilton-atrium')) return false;
      if (ui.quickFilter === 'fav' && !isFav(spot.id)) return false;

      if (q) {
        const hay = `${spot.name} ${spot.czechName || ''} ${spot.district} ${spot.tagline} ${spot.description} ${spot.insiderTip || ''} ${userState.notes[spot.id] || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (ui.quickFilter === 'nearby') {
      list = [...list].sort((a, b) => distanceFromRef(a) - distanceFromRef(b));
    } else if (['1', '2', '3'].includes(String(useDay))) {
      list = [...list].sort((a, b) => {
        if (a.id === 'hilton-atrium') return -1;
        if (b.id === 'hilton-atrium') return 1;
        return (a.dayOrder || 99) - (b.dayOrder || 99);
      });
    }
    return list;
  }

  function hasActiveSubFilter() {
    return ui.categoryFilter !== 'all' || ui.quickFilter !== 'none' || Boolean(ui.searchQuery.trim());
  }

  function updateFilterDot() {
    const dot = document.getElementById('filter-active-dot');
    if (dot) dot.hidden = !hasActiveSubFilter();
  }

  // -------------------- Map Rendering (Real Street Routes + Vector Pins) --------------------
  function createPinIcon(spot, showNumber) {
    const cat = DATA.categories[spot.category] || DATA.categories.gem;
    const isSel = ui.selectedSpotId === spot.id;
    const vis = isVisited(spot.id);
    const fav = isFav(spot.id);
    const isHotel = spot.category === 'hotel';

    const bg = vis && !isHotel ? '#26704c' : cat.color;
    const inner = isHotel
      ? SVG_ICONS.hotel
      : vis
        ? SVG_ICONS.check
        : showNumber && spot.dayOrder > 0
          ? String(spot.dayOrder)
          : (SVG_ICONS[spot.category] || SVG_ICONS.gem);

    const html = `
      <div class="pin-wrap ${isHotel ? 'is-hotel' : ''} ${isSel ? 'is-selected' : ''} ${vis ? 'is-visited' : ''}">
        ${isSel ? `<div class="pin-halo" style="background:${bg};"></div>` : ''}
        <div class="pin-circle" style="background:${bg};">${inner}</div>
        ${fav && !isHotel ? '<span class="pin-fav-dot">♥</span>' : ''}
        ${isSel ? `<div class="pin-selected-label">${escapeHtml(spot.name)}</div>` : ''}
      </div>
    `;

    return L.divIcon({
      className: 'prag-marker',
      html,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });
  }

  function renderMap() {
    routeLayer.clearLayers();
    markersLayer.clearLayers();

    const spots = getFilteredSpots();
    const showDayRoute = ['1', '2', '3'].includes(String(ui.dayFilter));

    // Real street-following pedestrian route polyline
    if (showDayRoute) {
      const dayKey = String(ui.dayFilter);
      const dayMeta = DATA.days.find((d) => d.day === Number(dayKey));
      const routeObj = ROUTES[dayKey];
      const coords = routeObj && routeObj.coordinates
        ? routeObj.coordinates
        : getAllSpots()
            .filter((s) => s.day === Number(dayKey))
            .sort((a, b) => (a.dayOrder || 99) - (b.dayOrder || 99))
            .map((s) => [s.lat, s.lng]);

      if (coords.length > 1) {
        L.polyline(coords, {
          color: '#ffffff',
          weight: 7.5,
          opacity: 0.9,
          lineJoin: 'round',
          lineCap: 'round'
        }).addTo(routeLayer);

        L.polyline(coords, {
          color: dayMeta ? dayMeta.color : '#b84a2f',
          weight: 4,
          opacity: 0.92,
          lineJoin: 'round',
          lineCap: 'round'
        }).addTo(routeLayer);
      }
    }

    spots.forEach((spot) => {
      const isSel = ui.selectedSpotId === spot.id;
      const marker = L.marker([spot.lat, spot.lng], {
        icon: createPinIcon(spot, showDayRoute),
        zIndexOffset: isSel ? 1200 : spot.category === 'hotel' ? 600 : 100
      });

      if (!isSel) {
        marker.bindTooltip(escapeHtml(spot.name), {
          direction: 'top',
          offset: [0, -18],
          className: 'prag-tooltip'
        });
      }

      marker.on('click', () => {
        if (ui.pinMode) return;
        selectSpotOnMap(spot.id, { pan: true, openDesktopDetail: !isMobile() });
      });

      marker.addTo(markersLayer);
    });

    renderMapBottomDeck();
    updateFilterDot();
  }

  function fitVisibleSpots() {
    const spots = getFilteredSpots();
    if (!spots.length) return;
    const bounds = L.latLngBounds(spots.map((s) => [s.lat, s.lng]));
    map.fitBounds(bounds, {
      paddingTopLeft: [32, 74],
      paddingBottomRight: [54, ui.selectedSpotId ? 190 : 96],
      maxZoom: 15
    });
  }

  function panToSpotCleanly(spot) {
    const targetZoom = Math.max(map.getZoom(), 15);
    if (isMobile() && ui.selectedSpotId) {
      // Slightly shift center south so pin sits in the clean upper-middle area above the preview card
      const pt = map.project([spot.lat, spot.lng], targetZoom);
      const shifted = map.unproject([pt.x, pt.y + 72], targetZoom);
      map.flyTo(shifted, targetZoom, { duration: 0.45 });
    } else {
      map.flyTo([spot.lat, spot.lng], targetZoom, { duration: 0.45 });
    }
  }

  // -------------------- Bottom Floating Map Deck (Preview Card / Day Launch) --------------------
  function renderMapBottomDeck() {
    const deck = document.getElementById('map-bottom-deck');
    if (!deck) return;

    const visibleSpots = getFilteredSpots().filter((s) => s.id !== 'hilton-atrium' || ui.selectedSpotId === 'hilton-atrium');

    // Case 1: Active spot selected on map -> sleek swipeable preview card (especially awesome on mobile!)
    if (ui.selectedSpotId && (isMobile() || !ui.detailSpotId)) {
      const spot = getSpotById(ui.selectedSpotId);
      if (!spot) {
        deck.innerHTML = '';
        return;
      }

      const rawList = getFilteredSpots();
      const stepList = (['1', '2', '3'].includes(String(ui.dayFilter)) && spot.id !== 'hilton-atrium')
        ? rawList.filter((s) => s.id !== 'hilton-atrium')
        : rawList;
      const idx = stepList.findIndex((s) => s.id === spot.id);
      const cat = DATA.categories[spot.category] || DATA.categories.gem;
      const fav = isFav(spot.id);
      const vis = isVisited(spot.id);
      const nav = primaryNav(spot);
      const dayBadge = spot.day > 0 && spot.day < 4 ? `Tag ${spot.day} · #${spot.dayOrder}` : spot.day === 0 ? 'Hotel' : 'Bonus';

      deck.innerHTML = `
        <div id="map-preview-card" class="map-preview-card">
          <div class="preview-top-row">
            <span class="preview-cat-label">
              <span class="cat-dot" style="background:${cat.color};"></span>
              ${escapeHtml(cat.label)} · ${dayBadge}
            </span>
            <div class="preview-nav-group">
              ${stepList.length > 1 ? `
                <button id="btn-prev-spot" class="step-arrow-btn" title="Vorheriger Ort" aria-label="Vorheriger Ort">${SVG_ICONS.chevLeft}</button>
                <span class="preview-counter">${idx >= 0 ? idx + 1 : 1}/${stepList.length}</span>
                <button id="btn-next-spot" class="step-arrow-btn" title="Nächster Ort" aria-label="Nächster Ort">${SVG_ICONS.chevRight}</button>
              ` : ''}
              <button id="btn-close-preview" class="close-circle-btn" title="Schließen" aria-label="Vorschau schließen">${SVG_ICONS.close}</button>
            </div>
          </div>

          <div id="preview-open-detail" class="preview-body">
            <h2 class="preview-title">${vis ? '✓ ' : ''}${escapeHtml(spot.name)}</h2>
            <p class="preview-meta">${escapeHtml(spot.district)} · ${escapeHtml(formatWalkShort(spot))}${spot.reserveRecommended ? ' · Reservieren' : ''}</p>
            <p class="preview-tagline">${escapeHtml(spot.tagline)}</p>
          </div>

          <div class="preview-actions">
            <a class="preview-nav-cta" href="${nav.url}" target="_blank" rel="noopener">
              ${SVG_ICONS.nav}
              <span>${nav.label}</span>
            </a>
            <button id="btn-preview-details" class="preview-details-btn">Details</button>
            ${spot.category !== 'hotel' ? `
              <button class="round-action-btn ${fav ? 'fav-on' : ''}" data-action="fav" data-id="${spot.id}" aria-label="Favorit">
                ${fav ? SVG_ICONS.heartFill : SVG_ICONS.heart}
              </button>
              <button class="round-action-btn ${vis ? 'vis-on' : ''}" data-action="vis" data-id="${spot.id}" aria-label="Besucht">
                ${SVG_ICONS.check}
              </button>
            ` : ''}
          </div>
        </div>
      `;

      // Bind card events + horizontal swipe
      const openDet = () => openSpotDetail(spot.id);
      document.getElementById('preview-open-detail').addEventListener('click', openDet);
      document.getElementById('btn-preview-details').addEventListener('click', openDet);
      document.getElementById('btn-close-preview').addEventListener('click', () => {
        ui.selectedSpotId = null;
        renderMap();
      });

      const stepSpot = (delta) => {
        if (stepList.length < 2) return;
        const nextIdx = (idx + delta + stepList.length) % stepList.length;
        selectSpotOnMap(stepList[nextIdx].id, { pan: true, openDesktopDetail: false });
      };

      const prevBtn = document.getElementById('btn-prev-spot');
      const nextBtn = document.getElementById('btn-next-spot');
      if (prevBtn) prevBtn.addEventListener('click', () => stepSpot(-1));
      if (nextBtn) nextBtn.addEventListener('click', () => stepSpot(1));

      const cardEl = document.getElementById('map-preview-card');
      let sx = 0;
      let sy = 0;
      cardEl.addEventListener('touchstart', (e) => {
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
      }, { passive: true });
      cardEl.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          stepSpot(dx < 0 ? 1 : -1);
        }
      }, { passive: true });

      deck.querySelectorAll('[data-action="fav"]').forEach((b) => b.addEventListener('click', (e) => toggleFavorite(b.dataset.id, e)));
      deck.querySelectorAll('[data-action="vis"]').forEach((b) => b.addEventListener('click', (e) => toggleVisited(b.dataset.id, e)));
      return;
    }

    // Case 2: No spot selected, but a Day (1, 2, or 3) is active -> ultra-clean Day Route Launch Pill
    if (['1', '2', '3'].includes(String(ui.dayFilter))) {
      const dayNum = Number(ui.dayFilter);
      const dayMeta = DATA.days.find((d) => d.day === dayNum);
      const dayStops = getAllSpots().filter((s) => s.day === dayNum).sort((a, b) => (a.dayOrder || 99) - (b.dayOrder || 99));
      const done = dayStops.filter((s) => isVisited(s.id)).length;
      const nextStop = dayStops.find((s) => !isVisited(s.id)) || dayStops[0];
      const routeMeta = ROUTES[String(dayNum)];
      const kmStr = routeMeta ? `${(routeMeta.totalDistanceM / 1000).toFixed(1).replace('.', ',')} km` : '';

      deck.innerHTML = `
        <div class="route-launch-pill">
          <div class="route-launch-meta">
            <div class="route-launch-title">${escapeHtml(dayMeta.title)}</div>
            <div class="route-launch-sub">${kmStr ? `${kmStr} · ` : ''}${done}/${dayStops.length} erledigt · Nächster: ${escapeHtml(nextStop ? nextStop.name : '')}</div>
          </div>
          ${nextStop ? `
            <button id="btn-launch-next" class="route-launch-btn" style="background:${dayMeta.color};">
              ${done > 0 ? 'Weiter' : 'Starten'} ${SVG_ICONS.chevRight}
            </button>
          ` : ''}
        </div>
      `;
      const btn = document.getElementById('btn-launch-next');
      if (btn && nextStop) {
        btn.addEventListener('click', () => selectSpotOnMap(nextStop.id, { pan: true, openDesktopDetail: false }));
      }
      return;
    }

    deck.innerHTML = '';
  }

  // -------------------- Selection & Detail Actions --------------------
  function selectSpotOnMap(id, opts = {}) {
    const spot = getSpotById(id);
    if (!spot) return;
    ui.selectedSpotId = id;
    if (opts.openDesktopDetail && !isMobile()) {
      ui.detailSpotId = id;
      renderPanel();
    }
    if (opts.pan) panToSpotCleanly(spot);
    renderMap();
  }

  function openSpotDetail(id) {
    const spot = getSpotById(id);
    if (!spot) return;
    ui.selectedSpotId = id;
    ui.detailSpotId = id;

    if (isMobile()) {
      const backdrop = document.getElementById('detail-sheet-backdrop');
      const content = document.getElementById('detail-sheet-content');
      content.innerHTML = buildDetailHtml(spot, true);
      backdrop.classList.add('open');
      backdrop.setAttribute('aria-hidden', 'false');
      content.scrollTop = 0;
      bindDetailEvents(content, spot);
    } else {
      renderPanel();
      panToSpotCleanly(spot);
      renderMap();
      const pb = document.getElementById('panel-body');
      if (pb) pb.scrollTop = 0;
    }
  }

  function closeSpotDetail() {
    ui.detailSpotId = null;
    const backdrop = document.getElementById('detail-sheet-backdrop');
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    if (!isMobile()) {
      renderPanel();
      renderMap();
    }
  }

  function showSpotOnMapFromAnywhere(id) {
    const spot = getSpotById(id);
    if (!spot) return;
    closeSpotDetail();
    // Ensure spot isn't hidden by an incompatible filter
    if (ui.dayFilter !== 'all' && Number(ui.dayFilter) !== spot.day && spot.id !== 'hilton-atrium') {
      ui.dayFilter = 'all';
      syncDayPills();
    }
    if (ui.categoryFilter !== 'all' && ui.categoryFilter !== spot.category) {
      ui.categoryFilter = 'all';
    }
    if (isMobile()) switchMobileTab('map');
    ui.selectedSpotId = id;
    renderMap();
    setTimeout(() => {
      map.invalidateSize();
      panToSpotCleanly(spot);
    }, 60);
  }

  function toggleFavorite(id, ev) {
    if (ev) ev.stopPropagation();
    const idx = userState.favorites.indexOf(id);
    if (idx >= 0) {
      userState.favorites.splice(idx, 1);
      showToast('Aus Favoriten entfernt');
    } else {
      userState.favorites.push(id);
      showToast('Als Favorit gemerkt');
    }
    saveUserState();
    updateBadges();
    renderMap();
    renderPanel();
    if (ui.detailSpotId === id && isMobile()) openSpotDetail(id);
  }

  function toggleVisited(id, ev) {
    if (ev) ev.stopPropagation();
    const idx = userState.visited.indexOf(id);
    if (idx >= 0) {
      userState.visited.splice(idx, 1);
      showToast('Wieder als offen markiert');
    } else {
      userState.visited.push(id);
      showToast('Abgehakt ✓');
    }
    saveUserState();
    renderMap();
    renderPanel();
    if (ui.detailSpotId === id && isMobile()) openSpotDetail(id);
  }

  function deleteCustomSpot(id) {
    userState.customSpots = userState.customSpots.filter((s) => s.id !== id);
    userState.favorites = userState.favorites.filter((f) => f !== id);
    userState.visited = userState.visited.filter((v) => v !== id);
    delete userState.notes[id];
    if (ui.selectedSpotId === id) ui.selectedSpotId = null;
    closeSpotDetail();
    saveUserState();
    updateBadges();
    renderMap();
    renderPanel();
    showToast('Eigener Spot gelöscht');
  }

  function updateBadges() {
    const count = userState.favorites.length;
    const dBadge = document.getElementById('dtab-fav-count');
    const mBadge = document.getElementById('mnav-fav-count');
    if (dBadge) dBadge.textContent = String(count);
    if (mBadge) {
      mBadge.textContent = String(count);
      mBadge.hidden = count === 0;
    }
  }

  // -------------------- Detail View HTML & Events --------------------
  function buildDetailHtml(spot, isSheet) {
    const cat = DATA.categories[spot.category] || DATA.categories.gem;
    const fav = isFav(spot.id);
    const vis = isVisited(spot.id);
    const nav = primaryNav(spot);
    const noteText = userState.notes[spot.id] || '';
    const dayTag = spot.day > 0 && spot.day < 4 ? `Tag ${spot.day} · Stopp #${spot.dayOrder}` : spot.day === 0 ? 'Euer Hotel' : 'Bonus';

    return `
      <div class="detail-content">
        <div class="detail-nav-row">
          ${isSheet
            ? `<button class="pill-back-btn" id="btn-detail-show-map">${SVG_ICONS.pin} Auf Karte</button>`
            : `<button class="pill-back-btn" id="btn-detail-back">${SVG_ICONS.chevLeft} Zurück</button>`}
          <div style="display:flex;align-items:center;gap:6px;">
            ${spot.category !== 'hotel' ? `
              <button class="round-action-btn ${fav ? 'fav-on' : ''}" data-action="fav" data-id="${spot.id}" aria-label="Favorit">
                ${fav ? SVG_ICONS.heartFill : SVG_ICONS.heart}
              </button>
              <button class="round-action-btn ${vis ? 'vis-on' : ''}" data-action="vis" data-id="${spot.id}" aria-label="Besucht">
                ${SVG_ICONS.check}
              </button>
            ` : ''}
            ${isSheet ? `<button class="close-circle-btn" id="btn-detail-close" aria-label="Schließen">${SVG_ICONS.close}</button>` : ''}
          </div>
        </div>

        <div class="detail-header-block">
          <div class="spot-card-eyebrow">
            <span class="cat-dot" style="background:${cat.color};"></span>
            <span>${escapeHtml(cat.label)}</span>
            <span>·</span>
            <span>${dayTag}</span>
            ${spot.indoor ? '<span>· Indoor</span>' : ''}
          </div>

          <h2 class="detail-title">${escapeHtml(spot.name)}</h2>
          <p class="detail-subtitle">${escapeHtml(spot.czechName || spot.district)} · ${escapeHtml(spot.district)}</p>
          <p class="detail-desc">${escapeHtml(spot.description)}</p>

          ${spot.insiderTip ? `
            <div class="insider-callout">
              <div class="insider-label">Insider-Tipp</div>
              <p>${escapeHtml(spot.insiderTip)}</p>
            </div>
          ` : ''}

          <div class="facts-list">
            <div class="fact-line">${SVG_ICONS.pin}<div><strong>${escapeHtml(spot.address)}</strong><br/>${escapeHtml(formatWalkShort(spot))}</div></div>
            ${spot.transitFromHotel ? `<div class="fact-line">${SVG_ICONS.tram}<div>${escapeHtml(spot.transitFromHotel)}</div></div>` : ''}
            ${spot.hours ? `<div class="fact-line">${SVG_ICONS.clock}<div>${escapeHtml(spot.hours)}</div></div>` : ''}
            ${spot.bestTime ? `<div class="fact-line">${SVG_ICONS.spark}<div><strong>Beste Zeit:</strong> ${escapeHtml(spot.bestTime)}</div></div>` : ''}
            ${spot.priceHint ? `<div class="fact-line">${SVG_ICONS.card}<div>${escapeHtml(spot.priceHint)}${spot.duration ? ` · ${escapeHtml(spot.duration)}` : ''}</div></div>` : ''}
          </div>

          <div class="cta-stack">
            <a class="btn-primary btn-full" href="${nav.url}" target="_blank" rel="noopener">
              ${SVG_ICONS.nav} Route in ${nav.label} starten
            </a>
            <div class="btn-row-2">
              <a class="btn-secondary" href="${nav.altUrl}" target="_blank" rel="noopener">${nav.altLabel}</a>
              ${spot.website
                ? `<a class="btn-secondary" href="${spot.website}" target="_blank" rel="noopener">Website ↗</a>`
                : `<button class="btn-secondary" id="btn-detail-copy-addr">Adresse kopieren</button>`}
            </div>
          </div>

          <div class="note-box">
            <label for="spot-note-input">Eure gemeinsame Notiz</label>
            <textarea id="spot-note-input" class="note-textarea" placeholder="z. B. Tisch für 19:30 reserviert …">${escapeHtml(noteText)}</textarea>
          </div>

          ${spot.isCustom ? `
            <button id="btn-delete-custom" class="btn-secondary btn-full" style="margin-top:10px;color:#b83227;">Eigenen Spot löschen</button>
          ` : ''}
        </div>
      </div>
    `;
  }

  function bindDetailEvents(root, spot) {
    const back = root.querySelector('#btn-detail-back');
    if (back) back.addEventListener('click', closeSpotDetail);

    const close = root.querySelector('#btn-detail-close');
    if (close) close.addEventListener('click', closeSpotDetail);

    const showMap = root.querySelector('#btn-detail-show-map');
    if (showMap) showMap.addEventListener('click', () => showSpotOnMapFromAnywhere(spot.id));

    const copyBtn = root.querySelector('#btn-detail-copy-addr');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(`${spot.name}, ${spot.address}`);
          showToast('Adresse kopiert');
        } catch {
          showToast(spot.address);
        }
      });
    }

    const noteEl = root.querySelector('#spot-note-input');
    if (noteEl) {
      noteEl.addEventListener('input', (e) => {
        if (e.target.value.trim()) userState.notes[spot.id] = e.target.value;
        else delete userState.notes[spot.id];
        saveUserState();
      });
    }

    const delBtn = root.querySelector('#btn-delete-custom');
    if (delBtn) delBtn.addEventListener('click', () => deleteCustomSpot(spot.id));

    root.querySelectorAll('[data-action="fav"]').forEach((b) => b.addEventListener('click', (e) => toggleFavorite(b.dataset.id, e)));
    root.querySelectorAll('[data-action="vis"]').forEach((b) => b.addEventListener('click', (e) => toggleVisited(b.dataset.id, e)));
  }

  // -------------------- Panel Views (3 Tage, Orte, Guide) --------------------
  function renderDaysView() {
    const dayNum = ui.activeItineraryDay;
    const dayMeta = DATA.days.find((d) => d.day === dayNum);
    const routeObj = ROUTES[String(dayNum)];
    const stops = getAllSpots()
      .filter((s) => s.day === dayNum)
      .sort((a, b) => (a.dayOrder || 99) - (b.dayOrder || 99));

    const doneCount = stops.filter((s) => isVisited(s.id)).length;
    const pct = stops.length ? Math.round((doneCount / stops.length) * 100) : 0;
    const kmText = routeObj ? `${(routeObj.totalDistanceM / 1000).toFixed(1).replace('.', ',')} km` : '';
    const nextOpen = stops.find((s) => !isVisited(s.id)) || stops[0];

    const findLeg = (fromId, toId) => {
      if (!routeObj || !routeObj.legs) return null;
      return routeObj.legs.find((l) => l.from === fromId && l.to === toId) || null;
    };

    const originText = dayNum === 2
      ? { title: 'Anfahrt ab Hilton per Tram 22', sub: 'Metro B Florenc → Národní třída, Tram 22 bis Pražský hrad (~25 Min)' }
      : { title: 'Start: Hilton Prague Atrium', sub: 'Pobřežní 311/1 · direkt zu Fuß loslaufen' };

    return `
      <div class="seg-control" role="tablist" aria-label="Tag wählen">
        ${[1, 2, 3].map((d) => `
          <button class="seg-btn ${dayNum === d ? 'active' : ''}" data-itin-day="${d}">Tag ${d}</button>
        `).join('')}
      </div>

      <section class="day-hero">
        <h2 class="day-hero-title" style="color:${dayMeta.color};">${escapeHtml(dayMeta.title)}</h2>
        <p class="day-hero-sub">${escapeHtml(dayMeta.subtitle)}</p>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%;background:${dayMeta.color};"></div>
        </div>
        <div class="day-hero-stats">
          <span>${doneCount} von ${stops.length} erledigt</span>
          <span>${kmText ? `${kmText} Route` : ''}</span>
        </div>
        <div class="btn-row-2">
          <button id="btn-day-on-map" class="btn-primary" style="background:${dayMeta.color};height:40px;font-size:13px;">
            ${SVG_ICONS.pin} Auf Karte
          </button>
          <button id="btn-day-next" class="btn-secondary" style="height:40px;font-size:13px;">
            ${SVG_ICONS.nav} ${doneCount > 0 ? 'Nächster Stopp' : 'Route starten'}
          </button>
        </div>
      </section>

      <div class="timeline-list">
        <div class="timeline-origin" data-open-spot="hilton-atrium">
          <span class="timeline-origin-dot">${SVG_ICONS.hotel}</span>
          <div style="min-width:0;">
            <div style="font-size:13.5px;font-weight:700;">${originText.title}</div>
            <div style="font-size:12px;color:var(--text-secondary);">${originText.sub}</div>
          </div>
        </div>

        ${stops.map((s, idx) => {
          const prevId = idx === 0 ? 'hilton-atrium' : stops[idx - 1].id;
          const leg = findLeg(prevId, s.id);
          const done = isVisited(s.id);
          const cat = DATA.categories[s.category] || DATA.categories.gem;
          const legIcon = leg && leg.mode !== 'walk' ? SVG_ICONS.tram : SVG_ICONS.walk;
          const legLabel = leg
            ? leg.label
            : idx === 0 && dayNum === 2
              ? 'Tram 22 hoch zur Prager Burg (~25 Min ab Hilton)'
              : formatWalkShort(s);

          return `
            <div class="timeline-connector">
              <span class="connector-pill">${legIcon} ${escapeHtml(legLabel)}</span>
            </div>
            <div class="timeline-card ${done ? 'is-done' : ''}" data-open-spot="${s.id}">
              <button class="timeline-step-circle ${done ? 'is-done' : ''}" style="background:${dayMeta.color};" data-action="vis" data-id="${s.id}" title="Abhaken" aria-label="Stopp ${s.dayOrder} abhaken">
                ${done ? SVG_ICONS.check : s.dayOrder}
              </button>
              <div class="timeline-card-body">
                <div class="timeline-card-title">${escapeHtml(s.name)}</div>
                <div class="timeline-card-sub">${escapeHtml(cat.label)} · ${escapeHtml(s.bestTime || s.district)}${s.reserveRecommended ? ' · Reservieren' : ''}</div>
              </div>
              <span class="timeline-chevron">${SVG_ICONS.chevRight}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderSpotCard(spot) {
    const cat = DATA.categories[spot.category] || DATA.categories.gem;
    const fav = isFav(spot.id);
    const vis = isVisited(spot.id);
    const isSel = ui.selectedSpotId === spot.id;
    const dayTag = spot.day === 0 ? 'Hotel' : spot.day === 4 ? 'Bonus' : `Tag ${spot.day}`;

    return `
      <article class="spot-card ${isSel ? 'selected' : ''} ${vis ? 'is-visited' : ''}" data-open-spot="${spot.id}">
        <div class="spot-card-main">
          <div class="spot-card-eyebrow">
            <span class="cat-dot" style="background:${cat.color};"></span>
            <span>${escapeHtml(cat.label)}</span>
            <span>·</span>
            <span>${dayTag}</span>
            ${spot.indoor ? '<span>· Indoor</span>' : ''}
          </div>
          <h2 class="spot-card-title">${vis ? '✓ ' : ''}${escapeHtml(spot.name)}</h2>
          <p class="spot-card-sub">${escapeHtml(spot.tagline)}</p>
          <div class="spot-card-foot">${escapeHtml(spot.district)} · ${escapeHtml(formatWalkShort(spot))}${spot.reserveRecommended ? ' · Reservieren' : ''}</div>
        </div>
        ${spot.category !== 'hotel' ? `
          <div class="spot-card-actions">
            <button class="mini-btn ${fav ? 'fav-on' : ''}" data-action="fav" data-id="${spot.id}" aria-label="Favorit">
              ${fav ? SVG_ICONS.heartFill : SVG_ICONS.heart}
            </button>
            <button class="mini-btn ${vis ? 'vis-on' : ''}" data-action="vis" data-id="${spot.id}" aria-label="Besucht">
              ${SVG_ICONS.check}
            </button>
          </div>
        ` : ''}
      </article>
    `;
  }

  function renderExploreView() {
    const spots = getFilteredSpots({ ignoreDay: false });
    const cats = [
      { key: 'all', label: 'Alle' },
      { key: 'classic', label: 'Klassiker' },
      { key: 'view', label: 'Aussicht' },
      { key: 'gem', label: 'Geheimtipps' },
      { key: 'cafe', label: 'Cafés' },
      { key: 'food', label: 'Essen' },
      { key: 'evening', label: 'Abends' }
    ];
    const quicks = [
      { key: 'nearby', label: 'In der Nähe' },
      { key: 'indoor', label: 'Regenfest / Indoor' },
      { key: 'fav', label: 'Favoriten' },
      { key: 'walk', label: 'Ab Hilton zu Fuß' },
      { key: 'open', label: 'Noch offen' }
    ];

    return `
      <div class="search-row">
        <div class="search-wrap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input id="search-input" class="search-input" type="search" value="${escapeHtml(ui.searchQuery)}" placeholder="Suchen: Kaffee, Burg, Jazz, Aussicht …" />
          <button id="btn-search-clear" class="search-clear ${ui.searchQuery ? 'visible' : ''}" aria-label="Suche löschen">${SVG_ICONS.close}</button>
        </div>
      </div>

      <div class="chip-strip">
        ${cats.map((c) => `
          <button class="chip ${ui.categoryFilter === c.key ? 'active' : ''}" data-cat="${c.key}">
            ${c.key !== 'all' ? `<span class="cat-dot" style="background:${DATA.categories[c.key].color};"></span>` : ''}
            ${c.label}
          </button>
        `).join('')}
      </div>

      <div class="chip-strip">
        ${quicks.map((q) => `
          <button class="chip ${ui.quickFilter === q.key ? 'active' : ''}" data-quick="${q.key}">${q.label}</button>
        `).join('')}
      </div>

      <div class="list-meta-bar">
        <span><strong>${spots.length}</strong> ${spots.length === 1 ? 'Ort' : 'Orte'}</span>
        ${(ui.dayFilter !== 'all' || hasActiveSubFilter())
          ? '<button id="btn-reset-filters" class="text-action-btn">Filter zurücksetzen</button>'
          : '<button id="btn-inline-add-pin" class="text-action-btn">+ Eigenen Spot setzen</button>'}
      </div>

      <div id="explore-spot-list" class="spot-list">
        ${spots.length
          ? spots.map(renderSpotCard).join('')
          : '<div class="tip-card"><h3>Keine Treffer</h3><p style="margin:0;font-size:13px;color:var(--text-secondary);">Setze die Filter zurück oder probiere einen anderen Begriff.</p></div>'}
      </div>
    `;
  }

  function renderGuideView() {
    const all = getAllSpots().filter((s) => s.category !== 'hotel');
    const visitedCount = all.filter((s) => isVisited(s.id)).length;
    const favSpots = all.filter((s) => isFav(s.id));
    const pct = all.length ? Math.round((visitedCount / all.length) * 100) : 0;

    return `
      ${isIosSafariNotInstalled() ? `
        <div class="ios-install-note">
          <div>
            <strong>Als App aufs iPhone legen:</strong><br/>
            Unten in Safari auf <strong>Teilen</strong> tippen → <strong>„Zum Home-Bildschirm“</strong>.
          </div>
          <button id="btn-dismiss-ios" style="font-weight:700;padding:2px 6px;">×</button>
        </div>
      ` : ''}

      <section class="card">
        <h2>Euer gemeinsamer Prag-Plan</h2>
        <p class="card-sub">Synchronisiert Favoriten, besuchte Orte, Notizen und eigene Pins mit einem Klick zwischen beiden Handys.</p>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%;background:var(--accent);"></div>
        </div>
        <div class="stat-grid">
          <div class="stat-tile"><div class="stat-num">${favSpots.length}</div><div class="stat-lbl">Favoriten</div></div>
          <div class="stat-tile"><div class="stat-num">${visitedCount}/${all.length}</div><div class="stat-lbl">Besucht</div></div>
          <div class="stat-tile"><div class="stat-num">${userState.customSpots.length}</div><div class="stat-lbl">Eigene Pins</div></div>
        </div>
        <div class="btn-row-2">
          <button id="btn-guide-share" class="btn-primary" style="height:40px;font-size:13px;">Stand teilen / Sync</button>
          <button id="btn-guide-add" class="btn-secondary" style="height:40px;font-size:13px;">+ Eigener Pin</button>
        </div>
      </section>

      ${favSpots.length ? `
        <div class="list-meta-bar">
          <span><strong>Eure Favoriten (${favSpots.length})</strong></span>
          <button id="btn-favs-on-map" class="text-action-btn">Auf Karte zeigen</button>
        </div>
        <div class="spot-list" style="margin-bottom:16px;">
          ${favSpots.map(renderSpotCard).join('')}
        </div>
      ` : ''}

      <div class="list-meta-bar"><span><strong>Prag-Praxis (Stand 2026/27)</strong></span></div>
      ${DATA.practicalTips.map((t) => `
        <article class="tip-card">
          <h3>${escapeHtml(t.title)}</h3>
          <ul>${t.items.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}</ul>
        </article>
      `).join('')}

      <article class="tip-card">
        <h3>Mini-Spickzettel Tschechisch</h3>
        <div class="phrase-grid">
          ${DATA.phrases.map((p) => `
            <div class="phrase-item">
              <div class="phrase-cz">${escapeHtml(p.cz)}</div>
              <div class="phrase-de">${escapeHtml(p.de)}</div>
            </div>
          `).join('')}
        </div>
      </article>
    `;
  }

  function renderPanel() {
    const body = document.getElementById('panel-body');
    const activeTab = isMobile() ? ui.mobileTab : ui.desktopTab;

    if (!isMobile() && ui.detailSpotId) {
      const spot = getSpotById(ui.detailSpotId);
      if (spot) {
        body.innerHTML = buildDetailHtml(spot, false);
        bindDetailEvents(body, spot);
        return;
      }
    }

    if (activeTab === 'days') {
      body.innerHTML = renderDaysView();
    } else if (activeTab === 'explore') {
      body.innerHTML = renderExploreView();
    } else if (activeTab === 'guide') {
      body.innerHTML = renderGuideView();
    } else {
      // Mobile 'map' tab hides side-panel via CSS
      body.innerHTML = '';
      return;
    }

    bindPanelEvents(body);
  }

  function bindPanelEvents(body) {
    // Segmented Day Switcher inside 3-Tage view
    body.querySelectorAll('[data-itin-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.activeItineraryDay = Number(btn.dataset.itinDay);
        // Also keep desktop map synced to the day being inspected!
        if (!isMobile()) {
          ui.dayFilter = String(ui.activeItineraryDay);
          syncDayPills();
          renderMap();
          fitVisibleSpots();
        }
        renderPanel();
      });
    });

    const dayOnMap = body.querySelector('#btn-day-on-map');
    if (dayOnMap) {
      dayOnMap.addEventListener('click', () => {
        ui.dayFilter = String(ui.activeItineraryDay);
        ui.selectedSpotId = null;
        syncDayPills();
        if (isMobile()) switchMobileTab('map');
        renderMap();
        setTimeout(() => { map.invalidateSize(); fitVisibleSpots(); }, 60);
      });
    }

    const dayNext = body.querySelector('#btn-day-next');
    if (dayNext) {
      dayNext.addEventListener('click', () => {
        const stops = getAllSpots()
          .filter((s) => s.day === ui.activeItineraryDay)
          .sort((a, b) => (a.dayOrder || 99) - (b.dayOrder || 99));
        const next = stops.find((s) => !isVisited(s.id)) || stops[0];
        if (!next) return;
        ui.dayFilter = String(ui.activeItineraryDay);
        syncDayPills();
        if (isMobile()) switchMobileTab('map');
        ui.selectedSpotId = next.id;
        renderMap();
        setTimeout(() => { map.invalidateSize(); panToSpotCleanly(next); }, 60);
      });
    }

    // Search input (smooth live list update without losing focus)
    const searchInput = body.querySelector('#search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        ui.searchQuery = e.target.value;
        const clearBtn = body.querySelector('#btn-search-clear');
        if (clearBtn) clearBtn.classList.toggle('visible', Boolean(ui.searchQuery));
        const listEl = body.querySelector('#explore-spot-list');
        const filtered = getFilteredSpots();
        if (listEl) {
          listEl.innerHTML = filtered.length
            ? filtered.map(renderSpotCard).join('')
            : '<div class="tip-card"><h3>Keine Treffer</h3><p style="margin:0;font-size:13px;color:var(--text-secondary);">Anderen Suchbegriff testen.</p></div>';
          bindCardClicks(listEl);
        }
        renderMap();
      });
    }

    const clearBtn = body.querySelector('#btn-search-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        ui.searchQuery = '';
        renderMap();
        renderPanel();
      });
    }

    body.querySelectorAll('[data-cat]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.categoryFilter = b.dataset.cat;
        renderMap();
        renderPanel();
      });
    });

    body.querySelectorAll('[data-quick]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = b.dataset.quick;
        ui.quickFilter = ui.quickFilter === k ? 'none' : k;
        renderMap();
        renderPanel();
      });
    });

    const resetBtn = body.querySelector('#btn-reset-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetFilters);
    }

    const addInline = body.querySelector('#btn-inline-add-pin');
    if (addInline) addInline.addEventListener('click', enterPinMode);

    const gShare = body.querySelector('#btn-guide-share');
    if (gShare) gShare.addEventListener('click', openShareModal);

    const gAdd = body.querySelector('#btn-guide-add');
    if (gAdd) gAdd.addEventListener('click', enterPinMode);

    const favsMap = body.querySelector('#btn-favs-on-map');
    if (favsMap) {
      favsMap.addEventListener('click', () => {
        ui.dayFilter = 'all';
        ui.categoryFilter = 'all';
        ui.quickFilter = 'fav';
        syncDayPills();
        if (isMobile()) switchMobileTab('map');
        renderMap();
        setTimeout(() => { map.invalidateSize(); fitVisibleSpots(); }, 60);
      });
    }

    const disIos = body.querySelector('#btn-dismiss-ios');
    if (disIos) {
      disIos.addEventListener('click', () => {
        userState.iosBannerDismissed = true;
        saveUserState();
        renderPanel();
      });
    }

    bindCardClicks(body);
  }

  function bindCardClicks(root) {
    root.querySelectorAll('[data-open-spot]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-action]')) return;
        openSpotDetail(el.dataset.openSpot);
      });
    });
    root.querySelectorAll('[data-action="fav"]').forEach((b) => b.addEventListener('click', (e) => toggleFavorite(b.dataset.id, e)));
    root.querySelectorAll('[data-action="vis"]').forEach((b) => b.addEventListener('click', (e) => toggleVisited(b.dataset.id, e)));
  }

  function resetFilters() {
    ui.dayFilter = 'all';
    ui.categoryFilter = 'all';
    ui.quickFilter = 'none';
    ui.searchQuery = '';
    syncDayPills();
    renderMap();
    renderPanel();
    fitVisibleSpots();
  }

  // -------------------- Compact Map Filter Sheet --------------------
  function openFilterSheet() {
    const body = document.getElementById('filter-sheet-body');
    const cats = [
      { key: 'all', label: 'Alle' },
      { key: 'classic', label: 'Klassiker' },
      { key: 'view', label: 'Aussicht' },
      { key: 'gem', label: 'Geheimtipps' },
      { key: 'cafe', label: 'Cafés' },
      { key: 'food', label: 'Essen' },
      { key: 'evening', label: 'Abends & Jazz' }
    ];
    const quicks = [
      { key: 'indoor', label: 'Regenfest / Indoor' },
      { key: 'fav', label: 'Nur Favoriten' },
      { key: 'walk', label: 'Ab Hilton zu Fuß' },
      { key: 'open', label: 'Noch nicht besucht' }
    ];

    body.innerHTML = `
      <div class="filter-section-lbl">Kategorie</div>
      <div class="filter-wrap-grid">
        ${cats.map((c) => `
          <button class="chip ${ui.categoryFilter === c.key ? 'active' : ''}" data-fcat="${c.key}">
            ${c.key !== 'all' ? `<span class="cat-dot" style="background:${DATA.categories[c.key].color};"></span>` : ''}
            ${c.label}
          </button>
        `).join('')}
      </div>

      <div class="filter-section-lbl">Schnellfilter</div>
      <div class="filter-wrap-grid">
        ${quicks.map((q) => `
          <button class="chip ${ui.quickFilter === q.key ? 'active' : ''}" data-fquick="${q.key}">${q.label}</button>
        `).join('')}
      </div>

      <div class="btn-row-2" style="margin-top:18px;">
        <button id="btn-filter-reset" class="btn-secondary">Zurücksetzen</button>
        <button id="btn-filter-apply" class="btn-primary">Anwenden (${getFilteredSpots().length})</button>
      </div>
    `;

    body.querySelectorAll('[data-fcat]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.categoryFilter = b.dataset.fcat;
        renderMap();
        renderPanel();
        openFilterSheet();
      });
    });

    body.querySelectorAll('[data-fquick]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.quickFilter = ui.quickFilter === b.dataset.fquick ? 'none' : b.dataset.fquick;
        renderMap();
        renderPanel();
        openFilterSheet();
      });
    });

    body.querySelector('#btn-filter-reset').addEventListener('click', () => {
      resetFilters();
      closeFilterSheet();
    });
    body.querySelector('#btn-filter-apply').addEventListener('click', () => {
      closeFilterSheet();
      fitVisibleSpots();
    });

    const backdrop = document.getElementById('filter-sheet-backdrop');
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
  }

  function closeFilterSheet() {
    const backdrop = document.getElementById('filter-sheet-backdrop');
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
  }

  document.getElementById('btn-map-filter').addEventListener('click', openFilterSheet);
  document.getElementById('btn-close-filter').addEventListener('click', closeFilterSheet);

  // -------------------- Tab Switching (Mobile & Desktop) --------------------
  function switchMobileTab(tab) {
    ui.mobileTab = tab;
    const shell = document.getElementById('app-shell');
    shell.classList.toggle('mobile-tab-map', tab === 'map');

    document.querySelectorAll('.mnav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mtab === tab);
    });

    if (tab === 'map') {
      setTimeout(() => map.invalidateSize(), 40);
    } else {
      renderPanel();
      const pb = document.getElementById('panel-body');
      if (pb) pb.scrollTop = 0;
    }
  }

  function switchDesktopTab(tab) {
    ui.desktopTab = tab;
    ui.detailSpotId = null;
    document.querySelectorAll('.dtab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.dtab === tab);
    });
    renderPanel();
    const pb = document.getElementById('panel-body');
    if (pb) pb.scrollTop = 0;
  }

  document.querySelectorAll('.mnav-btn').forEach((b) => {
    b.addEventListener('click', () => switchMobileTab(b.dataset.mtab));
  });

  document.querySelectorAll('.dtab-btn').forEach((b) => {
    b.addEventListener('click', () => switchDesktopTab(b.dataset.dtab));
  });

  // Day Pills on Map
  function syncDayPills() {
    document.querySelectorAll('#map-day-pills .day-pill').forEach((p) => {
      p.classList.toggle('active', p.dataset.day === String(ui.dayFilter));
    });
  }

  document.querySelectorAll('#map-day-pills .day-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      ui.dayFilter = pill.dataset.day;
      ui.selectedSpotId = null;
      if (['1', '2', '3'].includes(ui.dayFilter)) {
        ui.activeItineraryDay = Number(ui.dayFilter);
      }
      syncDayPills();
      renderMap();
      renderPanel();
      fitVisibleSpots();
    });
  });

  // -------------------- Floating Map Controls --------------------
  document.getElementById('btn-hilton').addEventListener('click', () => {
    selectSpotOnMap('hilton-atrium', { pan: true, openDesktopDetail: false });
    showToast('Hilton Prague Atrium — Startpunkt');
  });

  document.getElementById('btn-map-style').addEventListener('click', () => {
    setTileStyle(ui.mapStyleIndex + 1);
    showToast(`Karte: ${TILE_STYLES[ui.mapStyleIndex].name}`);
  });

  const gpsBtn = document.getElementById('btn-gps');
  gpsBtn.addEventListener('click', () => {
    if (!('geolocation' in navigator)) {
      showToast('GPS nicht verfügbar');
      return;
    }
    if (ui.gpsWatchId !== null && ui.userLocation) {
      map.flyTo([ui.userLocation.lat, ui.userLocation.lng], 16, { duration: 0.45 });
      return;
    }

    showToast('Suche Standort …');
    gpsBtn.classList.add('active');
    ui.gpsWatchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const first = !ui.userLocation;
        ui.userLocation = { lat: latitude, lng: longitude, accuracy };

        if (!gpsMarker) {
          gpsMarker = L.marker([latitude, longitude], {
            icon: L.divIcon({ className: 'prag-marker', html: '<div class="user-gps-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }),
            zIndexOffset: 2000
          }).addTo(map);
          gpsCircle = L.circle([latitude, longitude], {
            radius: Math.min(accuracy, 200),
            color: '#1a73e8',
            fillColor: '#1a73e8',
            fillOpacity: 0.1,
            weight: 1
          }).addTo(map);
        } else {
          gpsMarker.setLatLng([latitude, longitude]);
          gpsCircle.setLatLng([latitude, longitude]).setRadius(Math.min(accuracy, 200));
        }

        if (first) {
          const inPrague = haversineMeters(latitude, longitude, 50.0875, 14.421) < 25000;
          if (inPrague) {
            map.flyTo([latitude, longitude], 15, { duration: 0.55 });
            showToast('Live-Standort in Prag aktiv');
          } else {
            showToast('GPS aktiv (aktuell außerhalb von Prag)');
          }
          renderMapBottomDeck();
          renderPanel();
        }
      },
      () => {
        gpsBtn.classList.remove('active');
        ui.gpsWatchId = null;
        showToast('Standortfreigabe nicht erlaubt');
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 12000 }
    );
  });

  // -------------------- Custom Pin Mode --------------------
  function enterPinMode() {
    ui.pinMode = true;
    ui.selectedSpotId = null;
    if (isMobile()) switchMobileTab('map');
    document.getElementById('pin-mode-banner').classList.add('visible');
    document.getElementById('btn-add-spot').classList.add('active');
    map.getContainer().style.cursor = 'crosshair';
    renderMapBottomDeck();
  }

  function exitPinMode() {
    ui.pinMode = false;
    document.getElementById('pin-mode-banner').classList.remove('visible');
    document.getElementById('btn-add-spot').classList.remove('active');
    map.getContainer().style.cursor = '';
  }

  document.getElementById('btn-add-spot').addEventListener('click', () => {
    if (ui.pinMode) exitPinMode();
    else enterPinMode();
  });
  document.getElementById('btn-cancel-pin-mode').addEventListener('click', exitPinMode);

  map.on('click', (e) => {
    if (ui.pinMode) {
      ui.pendingPinLatLng = e.latlng;
      exitPinMode();
      document.getElementById('modal-add-coords').textContent = `Position: ${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`;
      document.getElementById('form-add-spot').reset();
      document.getElementById('modal-add-spot').classList.add('open');
      setTimeout(() => document.getElementById('input-spot-name').focus(), 80);
    } else if (ui.selectedSpotId) {
      ui.selectedSpotId = null;
      renderMap();
    }
  });

  document.getElementById('btn-close-add-modal').addEventListener('click', () => {
    document.getElementById('modal-add-spot').classList.remove('open');
  });

  document.getElementById('form-add-spot').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!ui.pendingPinLatLng) return;
    const name = document.getElementById('input-spot-name').value.trim();
    const category = document.getElementById('input-spot-category').value;
    const day = Number(document.getElementById('input-spot-day').value);
    const note = document.getElementById('input-spot-note').value.trim();
    if (!name) return;

    const spot = {
      id: `custom-${Date.now()}`,
      name,
      czechName: 'Eigener Spot',
      category,
      day,
      dayOrder: 99,
      lat: Number(ui.pendingPinLatLng.lat.toFixed(6)),
      lng: Number(ui.pendingPinLatLng.lng.toFixed(6)),
      district: 'Eigener Pin',
      address: `${ui.pendingPinLatLng.lat.toFixed(5)}, ${ui.pendingPinLatLng.lng.toFixed(5)}`,
      hours: '',
      duration: '',
      priceHint: '',
      indoor: ['cafe', 'food', 'evening'].includes(category),
      walkFromHotel: haversineMeters(DATA.hotel.lat, DATA.hotel.lng, ui.pendingPinLatLng.lat, ui.pendingPinLatLng.lng) < 1700,
      reserveRecommended: false,
      bestTime: '',
      tagline: note || 'Von euch selbst auf der Karte markiert.',
      description: note || 'Eigener gespeicherter Ort für eure Prag-Reise.',
      insiderTip: '',
      transitFromHotel: '',
      isCustom: true
    };

    userState.customSpots.push(spot);
    userState.favorites.push(spot.id);
    if (note) userState.notes[spot.id] = note;
    saveUserState();
    updateBadges();
    document.getElementById('modal-add-spot').classList.remove('open');
    selectSpotOnMap(spot.id, { pan: true, openDesktopDetail: !isMobile() });
    showToast(`„${name}“ gespeichert`);
  });

  // -------------------- Share & Merge Sync Modal --------------------
  function openShareModal() {
    const shareUrl = `${window.location.href.split('#')[0]}#sync=${encodeSyncPayload()}`;
    const modal = document.getElementById('modal-sync');
    document.getElementById('modal-sync-title').textContent = 'Plan mit Jessica / Tolga teilen';
    document.getElementById('modal-sync-desc').textContent =
      'Sendet eure Favoriten, besuchten Orte, Notizen und eigenen Pins per WhatsApp/iMessage. Beim Öffnen werden beide Stände sauber zusammengeführt.';

    const body = document.getElementById('modal-sync-body');
    body.innerHTML = `
      <div class="stat-grid">
        <div class="stat-tile"><div class="stat-num">${userState.favorites.length}</div><div class="stat-lbl">Favoriten</div></div>
        <div class="stat-tile"><div class="stat-num">${userState.visited.length}</div><div class="stat-lbl">Besucht</div></div>
        <div class="stat-tile"><div class="stat-num">${userState.customSpots.length}</div><div class="stat-lbl">Eigene Pins</div></div>
      </div>
      <div class="cta-stack">
        ${navigator.share ? '<button id="btn-native-share" class="btn-primary btn-full">Per WhatsApp / iMessage teilen</button>' : ''}
        <button id="btn-copy-sync-link" class="btn-teal btn-full">Sync-Link kopieren</button>
      </div>
    `;
    modal.classList.add('open');

    const nat = document.getElementById('btn-native-share');
    if (nat) {
      nat.addEventListener('click', async () => {
        try {
          await navigator.share({ title: 'Unser Prag Guide', text: 'Hier ist unser aktueller Prag-Plan:', url: shareUrl });
          modal.classList.remove('open');
        } catch { /* canceled */ }
      });
    }
    document.getElementById('btn-copy-sync-link').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Sync-Link kopiert');
        modal.classList.remove('open');
      } catch {
        prompt('Link kopieren:', shareUrl);
      }
    });
  }

  function checkIncomingSyncHash() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#sync=')) return;
    const incoming = decodeSyncPayload(hash.slice(6));
    if (!incoming) return;

    const modal = document.getElementById('modal-sync');
    document.getElementById('modal-sync-title').textContent = 'Geteilten Plan übernehmen?';
    document.getElementById('modal-sync-desc').textContent =
      'Deine eigenen Markierungen bleiben erhalten und werden mit dem geteilten Stand zusammengeführt.';
    const body = document.getElementById('modal-sync-body');
    body.innerHTML = `
      <div class="stat-grid">
        <div class="stat-tile"><div class="stat-num">${incoming.favorites.length}</div><div class="stat-lbl">Favoriten</div></div>
        <div class="stat-tile"><div class="stat-num">${incoming.visited.length}</div><div class="stat-lbl">Besucht</div></div>
        <div class="stat-tile"><div class="stat-num">${incoming.customSpots.length}</div><div class="stat-lbl">Eigene Pins</div></div>
      </div>
      <button id="btn-confirm-merge" class="btn-primary btn-full">Jetzt zusammenführen</button>
    `;
    modal.classList.add('open');
    document.getElementById('btn-confirm-merge').addEventListener('click', () => {
      mergeIncomingState(incoming);
      history.replaceState(null, '', window.location.pathname + window.location.search);
      modal.classList.remove('open');
      updateBadges();
      renderMap();
      renderPanel();
      showToast('Euer Prag-Plan wurde zusammengeführt ✓');
    });
  }

  document.getElementById('btn-share-sync').addEventListener('click', openShareModal);
  document.getElementById('btn-close-sync-modal').addEventListener('click', () => {
    document.getElementById('modal-sync').classList.remove('open');
  });

  // Backdrop click + Escape key to close sheets/modals
  ['detail-sheet-backdrop', 'filter-sheet-backdrop', 'modal-add-spot', 'modal-sync'].forEach((id) => {
    document.getElementById(id).addEventListener('click', (e) => {
      if (e.target.id !== id) return;
      if (id === 'detail-sheet-backdrop') closeSpotDetail();
      else if (id === 'filter-sheet-backdrop') closeFilterSheet();
      else e.target.classList.remove('open');
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (ui.pinMode) exitPinMode();
    closeSpotDetail();
    closeFilterSheet();
    document.getElementById('modal-add-spot').classList.remove('open');
    document.getElementById('modal-sync').classList.remove('open');
  });

  // Keep layout responsive on resize/orientation change
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      map.invalidateSize();
      renderPanel();
      renderMapBottomDeck();
    }, 120);
  });

  // -------------------- Service Worker --------------------
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // -------------------- Boot --------------------
  updateBadges();
  renderMap();
  renderPanel();
  checkIncomingSyncHash();
  window.addEventListener('hashchange', checkIncomingSyncHash);
})();
