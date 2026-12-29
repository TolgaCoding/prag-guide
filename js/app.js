(function () {
  'use strict';

  const DATA = window.PRAGUE_DATA;
  const STORAGE_KEY = 'prag_guide_state_v1';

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
      const parsed = JSON.parse(raw);
      return {
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
        visited: Array.isArray(parsed.visited) ? parsed.visited : [],
        notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
        customSpots: Array.isArray(parsed.customSpots) ? parsed.customSpots : [],
        iosBannerDismissed: Boolean(parsed.iosBannerDismissed)
      };
    } catch {
      return structuredClone(defaultUserState);
    }
  }

  function saveUserState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
    } catch {
      // Ignore storage quota errors in private mode
    }
  }

  let userState = loadUserState();

  // -------------------- UI State --------------------
  const ui = {
    activeTab: 'explore', // explore | days | plan | tips
    dayFilter: 'all', // all | 1 | 2 | 3 | 4
    categoryFilter: 'all',
    quickFilter: 'none', // none | indoor | walk | open | fav
    searchQuery: '',
    selectedSpotId: null,
    userLocation: null, // { lat, lng, accuracy }
    gpsWatchId: null,
    pinMode: false,
    pendingPinLatLng: null,
    mapStyleIndex: 0,
    sheetState: 'half' // peek | half | full
  };

  // -------------------- Map Tile Layers --------------------
  const TILE_STYLES = [
    {
      name: 'Stadtplan (Warm)',
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenStreetMap-Mitwirkende',
      maxZoom: 19,
      warmFilter: true
    },
    {
      name: 'Stadtplan (Esri Klar)',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      attribution: '&copy; Esri, OpenStreetMap',
      maxZoom: 19,
      warmFilter: false
    },
    {
      name: 'Satellit (Luftbild)',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: '&copy; Esri, Maxar, Earthstar Geographics',
      maxZoom: 19,
      warmFilter: false
    }
  ];

  // -------------------- Helpers --------------------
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
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function formatDistanceInfo(spot) {
    const ref = ui.userLocation || DATA.hotel;
    const refLabel = ui.userLocation ? 'von dir' : 'ab Hilton';
    const meters = haversineMeters(ref.lat, ref.lng, spot.lat, spot.lng);
    if (meters < 45) return ui.userLocation ? 'Direkt hier' : 'Startpunkt';
    // Realistic urban walking distance factor ~1.25x straight-line, ~75 m/min
    const walkMeters = Math.round((meters * 1.22) / 10) * 10;
    const walkMins = Math.max(1, Math.round(walkMeters / 75));
    const distStr = walkMeters >= 1000 ? `${(walkMeters / 1000).toFixed(1).replace('.', ',')} km` : `${walkMeters} m`;
    return `~${walkMins} Min (${distStr}) ${refLabel}`;
  }

  function appleMapsUrl(spot) {
    const q = encodeURIComponent(spot.name);
    return `https://maps.apple.com/?daddr=${spot.lat},${spot.lng}&dirflg=w&q=${q}`;
  }

  function googleMapsUrl(spot) {
    return `https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}&travelmode=walking`;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function isMobile() {
    return window.innerWidth < 860;
  }

  function setSheetState(state) {
    ui.sheetState = state;
    const panel = document.getElementById('side-panel');
    panel.classList.remove('sheet-peek', 'sheet-half', 'sheet-full');
    panel.classList.add(`sheet-${state}`);
  }

  function isIosSafariNotInstalled() {
    const ua = navigator.userAgent || '';
    const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    return isIos && !isStandalone && !userState.iosBannerDismissed;
  }

  // -------------------- Sync Encoding (Zero-Backend Two-Phone Sync) --------------------
  function encodeSyncPayload() {
    const payload = {
      v: 1,
      f: userState.favorites,
      d: userState.visited,
      n: userState.notes,
      c: userState.customSpots
    };
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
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
      const json = new TextDecoder().decode(bytes);
      const parsed = JSON.parse(json);
      if (!parsed || parsed.v !== 1) return null;
      return {
        favorites: Array.isArray(parsed.f) ? parsed.f : [],
        visited: Array.isArray(parsed.d) ? parsed.d : [],
        notes: parsed.n && typeof parsed.n === 'object' ? parsed.n : {},
        customSpots: Array.isArray(parsed.c) ? parsed.c : []
      };
    } catch {
      return null;
    }
  }

  function mergeIncomingState(incoming) {
    const favSet = new Set([...userState.favorites, ...incoming.favorites]);
    const visSet = new Set([...userState.visited, ...incoming.visited]);
    const mergedNotes = { ...userState.notes };
    Object.entries(incoming.notes).forEach(([k, v]) => {
      if (!v || !String(v).trim()) return;
      if (!mergedNotes[k]) {
        mergedNotes[k] = v;
      } else if (!mergedNotes[k].includes(v)) {
        mergedNotes[k] = `${mergedNotes[k]}\n— ${v}`;
      }
    });
    const existingCustomIds = new Set(userState.customSpots.map((s) => s.id));
    const mergedCustom = [...userState.customSpots];
    incoming.customSpots.forEach((spot) => {
      if (spot && spot.id && !existingCustomIds.has(spot.id) && typeof spot.lat === 'number' && typeof spot.lng === 'number') {
        mergedCustom.push(spot);
      }
    });

    userState.favorites = [...favSet];
    userState.visited = [...visSet];
    userState.notes = mergedNotes;
    userState.customSpots = mergedCustom;
    saveUserState();
  }

  // -------------------- Leaflet Map Setup --------------------
  const map = L.map('map', {
    center: [50.0875, 14.4195],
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

  const markersLayer = L.layerGroup().addTo(map);
  const routeLayer = L.layerGroup().addTo(map);
  let gpsMarker = null;
  let gpsAccuracyCircle = null;
  const markerMap = new Map();

  // -------------------- Filtering Logic --------------------
  function getFilteredSpots() {
    const q = ui.searchQuery.trim().toLowerCase();
    return getAllSpots().filter((spot) => {
      // Keep Hilton visible when viewing All or Hotel filter
      if (ui.dayFilter !== 'all') {
        const d = Number(ui.dayFilter);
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
  }

  // -------------------- Map Marker & Route Rendering --------------------
  function createPinIcon(spot, showNumber) {
    const cat = DATA.categories[spot.category] || DATA.categories.gem;
    const selected = ui.selectedSpotId === spot.id;
    const visited = isVisited(spot.id);
    const fav = isFav(spot.id);
    const isHotel = spot.category === 'hotel';

    const label = isHotel
      ? '★'
      : visited
        ? '✓'
        : showNumber && spot.dayOrder > 0
          ? String(spot.dayOrder)
          : cat.icon;

    const bgColor = visited && !isHotel ? '#2f7d57' : cat.color;

    const html = `
      <div class="pin-wrap ${isHotel ? 'is-hotel' : ''} ${selected ? 'is-selected' : ''} ${visited ? 'is-visited' : ''}">
        <div class="pin-dot" style="background:${bgColor};">
          <span class="pin-inner">${label}</span>
        </div>
        ${fav && !isHotel ? '<span class="pin-fav-heart">♥</span>' : ''}
      </div>
    `;

    return L.divIcon({
      className: 'prag-marker',
      html,
      iconSize: isHotel ? [38, 38] : [32, 32],
      iconAnchor: isHotel ? [19, 19] : [16, 32]
    });
  }

  function renderMap() {
    markersLayer.clearLayers();
    routeLayer.clearLayers();
    markerMap.clear();

    const spots = getFilteredSpots();
    const showDayNumber = ['1', '2', '3'].includes(String(ui.dayFilter));

    // Draw day route polyline when a specific day (1, 2, or 3) is active
    if (showDayNumber) {
      const dayNum = Number(ui.dayFilter);
      const dayMeta = DATA.days.find((d) => d.day === dayNum);
      const ordered = getAllSpots()
        .filter((s) => s.day === dayNum)
        .sort((a, b) => (a.dayOrder || 99) - (b.dayOrder || 99));

      if (ordered.length > 0) {
        const coords = [
          [DATA.hotel.lat, DATA.hotel.lng],
          ...ordered.map((s) => [s.lat, s.lng])
        ];
        // Soft casing line + crisp dashed foreground line
        L.polyline(coords, {
          color: '#ffffff',
          weight: 7,
          opacity: 0.85,
          lineJoin: 'round'
        }).addTo(routeLayer);

        L.polyline(coords, {
          color: dayMeta ? dayMeta.color : '#b84a2f',
          weight: 3.5,
          opacity: 0.9,
          dashArray: '8 7',
          lineJoin: 'round'
        }).addTo(routeLayer);
      }
    }

    spots.forEach((spot) => {
      const marker = L.marker([spot.lat, spot.lng], {
        icon: createPinIcon(spot, showDayNumber),
        zIndexOffset: ui.selectedSpotId === spot.id ? 1000 : spot.category === 'hotel' ? 500 : 0
      });

      marker.bindTooltip(escapeHtml(spot.name), {
        direction: 'top',
        offset: [0, -28],
        className: 'prag-tooltip'
      });

      marker.on('click', () => {
        if (ui.pinMode) return;
        selectSpot(spot.id, { panMap: true, openSheet: true });
      });

      marker.addTo(markersLayer);
      markerMap.set(spot.id, marker);
    });
  }

  function fitVisibleSpots(paddingBottomExtra = 0) {
    const spots = getFilteredSpots();
    if (!spots.length) return;
    const bounds = L.latLngBounds(spots.map((s) => [s.lat, s.lng]));
    map.fitBounds(bounds, {
      paddingTopLeft: [36, 78],
      paddingBottomRight: [56, isMobile() ? 180 + paddingBottomExtra : 40],
      maxZoom: 15
    });
  }

  // -------------------- Selection & User Actions --------------------
  function selectSpot(id, opts = {}) {
    ui.selectedSpotId = id;
    const spot = getSpotById(id);
    if (!spot) return;

    if (opts.openSheet && isMobile()) {
      setSheetState('half');
    }
    if (opts.panMap) {
      const targetZoom = Math.max(map.getZoom(), 15);
      if (isMobile() && ui.sheetState === 'half') {
        // Shift map center downward so the selected pin sits clearly above the half-open bottom sheet
        const projected = map.project([spot.lat, spot.lng], targetZoom);
        const offsetCenter = map.unproject([projected.x, projected.y + 150], targetZoom);
        map.flyTo(offsetCenter, targetZoom, { duration: 0.55 });
      } else {
        map.flyTo([spot.lat, spot.lng], targetZoom, { duration: 0.55 });
      }
    }

    renderMap();
    renderPanel();
    const pb = document.getElementById('panel-body');
    if (pb) pb.scrollTop = 0;
  }

  function closeDetail() {
    ui.selectedSpotId = null;
    renderMap();
    renderPanel();
    const pb = document.getElementById('panel-body');
    if (pb) pb.scrollTop = 0;
  }

  function toggleFavorite(id, ev) {
    if (ev) ev.stopPropagation();
    const idx = userState.favorites.indexOf(id);
    if (idx >= 0) {
      userState.favorites.splice(idx, 1);
      showToast('Aus Favoriten entfernt');
    } else {
      userState.favorites.push(id);
      showToast('Zu euren Favoriten hinzugefügt ♥');
    }
    saveUserState();
    updateBadges();
    renderMap();
    renderPanel();
  }

  function toggleVisited(id, ev) {
    if (ev) ev.stopPropagation();
    const idx = userState.visited.indexOf(id);
    if (idx >= 0) {
      userState.visited.splice(idx, 1);
      showToast('Wieder als offen markiert');
    } else {
      userState.visited.push(id);
      showToast('Abgehakt — stark! ✓');
    }
    saveUserState();
    renderMap();
    renderPanel();
  }

  function deleteCustomSpot(id) {
    userState.customSpots = userState.customSpots.filter((s) => s.id !== id);
    userState.favorites = userState.favorites.filter((f) => f !== id);
    userState.visited = userState.visited.filter((v) => v !== id);
    delete userState.notes[id];
    if (ui.selectedSpotId === id) ui.selectedSpotId = null;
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
      mBadge.style.display = count > 0 ? 'inline-flex' : 'none';
    }
  }

  // -------------------- Rendering Panel Views --------------------
  function renderSpotCard(spot) {
    const cat = DATA.categories[spot.category] || DATA.categories.gem;
    const fav = isFav(spot.id);
    const vis = isVisited(spot.id);
    const selected = ui.selectedSpotId === spot.id;
    const dayLabel = spot.day === 0 ? 'Hotel' : spot.day === 4 ? 'Bonus' : `Tag ${spot.day} · #${spot.dayOrder}`;

    return `
      <article class="spot-card ${selected ? 'selected' : ''} ${vis ? 'visited' : ''}" data-spot-id="${spot.id}">
        <div class="spot-card-top">
          <div style="flex:1; min-width:0;">
            <div class="spot-badge-row">
              <span class="cat-pill" style="background:${cat.color};">${cat.icon} ${escapeHtml(cat.label)}</span>
              <span class="day-tag">${dayLabel}</span>
              ${spot.indoor ? '<span class="indoor-tag">Indoor</span>' : ''}
            </div>
            <h2 class="spot-title">${vis ? '✓ ' : ''}${escapeHtml(spot.name)}</h2>
            <p class="spot-tagline">${escapeHtml(spot.tagline)}</p>
            <div class="spot-meta-row">
              <span class="spot-meta-item">📍 ${escapeHtml(spot.district)}</span>
              <span class="spot-meta-item">🚶 ${escapeHtml(formatDistanceInfo(spot))}</span>
              ${spot.reserveRecommended ? '<span class="spot-meta-item" style="color:#b84a2f;font-weight:700;">★ Reservierung empfohlen</span>' : ''}
            </div>
          </div>
          ${spot.category !== 'hotel' ? `
            <div class="spot-quick-actions">
              <button class="mini-toggle ${fav ? 'fav-active' : ''}" data-action="fav" data-id="${spot.id}" title="Favorit" aria-label="Als Favorit markieren">
                ${fav ? '♥' : '♡'}
              </button>
              <button class="mini-toggle ${vis ? 'done-active' : ''}" data-action="vis" data-id="${spot.id}" title="Besucht abhaken" aria-label="Als besucht markieren">
                ✓
              </button>
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }

  function renderDetailView(spot) {
    const cat = DATA.categories[spot.category] || DATA.categories.gem;
    const fav = isFav(spot.id);
    const vis = isVisited(spot.id);
    const noteText = userState.notes[spot.id] || '';
    const isCustom = Boolean(spot.isCustom);

    return `
      <div class="detail-view">
        <div class="detail-back-bar">
          <button id="btn-detail-back" class="back-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            Zurück zur Liste
          </button>
          <div style="display:flex;gap:6px;">
            ${spot.category !== 'hotel' ? `
              <button class="mini-toggle ${fav ? 'fav-active' : ''}" data-action="fav" data-id="${spot.id}" title="Favorit">${fav ? '♥' : '♡'}</button>
              <button class="mini-toggle ${vis ? 'done-active' : ''}" data-action="vis" data-id="${spot.id}" title="Besucht">✓</button>
            ` : ''}
          </div>
        </div>

        <div class="detail-card">
          <div class="spot-badge-row">
            <span class="cat-pill" style="background:${cat.color};">${cat.icon} ${escapeHtml(cat.label)}</span>
            ${spot.day > 0 && spot.day < 4 ? `<span class="day-tag">Tag ${spot.day} · Stopp #${spot.dayOrder}</span>` : ''}
            ${spot.indoor ? '<span class="indoor-tag">Regenfest / Indoor</span>' : ''}
            ${isCustom ? '<span class="day-tag">Eigener Pin</span>' : ''}
          </div>

          <h2 class="detail-title">${escapeHtml(spot.name)}</h2>
          ${spot.czechName ? `<p class="detail-czech">${escapeHtml(spot.czechName)} · ${escapeHtml(spot.district)}</p>` : ''}
          <p class="detail-desc">${escapeHtml(spot.description)}</p>

          ${spot.insiderTip ? `
            <div class="tip-box">
              <div class="tip-box-label">✦ Insider-Tipp</div>
              <p>${escapeHtml(spot.insiderTip)}</p>
            </div>
          ` : ''}

          <div class="detail-facts">
            <div class="fact-row"><span class="fact-icon">📍</span><div><span class="fact-label">Adresse:</span>${escapeHtml(spot.address)}</div></div>
            <div class="fact-row"><span class="fact-icon">🚶</span><div><span class="fact-label">Entfernung:</span>${escapeHtml(formatDistanceInfo(spot))}</div></div>
            ${spot.transitFromHotel ? `<div class="fact-row"><span class="fact-icon">🚇</span><div><span class="fact-label">Anfahrt:</span>${escapeHtml(spot.transitFromHotel)}</div></div>` : ''}
            ${spot.hours ? `<div class="fact-row"><span class="fact-icon">🕒</span><div><span class="fact-label">Zeiten:</span>${escapeHtml(spot.hours)}</div></div>` : ''}
            ${spot.bestTime ? `<div class="fact-row"><span class="fact-icon">✨</span><div><span class="fact-label">Beste Zeit:</span>${escapeHtml(spot.bestTime)}</div></div>` : ''}
            ${spot.priceHint ? `<div class="fact-row"><span class="fact-icon">💳</span><div><span class="fact-label">Preis:</span>${escapeHtml(spot.priceHint)} ${spot.duration ? `· ${escapeHtml(spot.duration)}` : ''}</div></div>` : ''}
          </div>

          <div class="nav-btn-grid">
            <a class="btn-primary" href="${appleMapsUrl(spot)}" target="_blank" rel="noopener">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
              Apple Karten
            </a>
            <a class="btn-teal" href="${googleMapsUrl(spot)}" target="_blank" rel="noopener">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              Google Maps
            </a>
          </div>

          ${spot.website ? `
            <a class="btn-secondary btn-full" href="${spot.website}" target="_blank" rel="noopener" style="margin-bottom:6px;">
              Offizielle Website / Reservierung ↗
            </a>
          ` : ''}

          <div class="note-section">
            <label class="note-label" for="spot-note-input">Eure gemeinsame Notiz (wird beim Teilen mitgesendet)</label>
            <textarea id="spot-note-input" class="note-textarea" data-spot-id="${spot.id}" placeholder="z. B. Tisch für Freitag 19:30 reserviert …">${escapeHtml(noteText)}</textarea>
          </div>

          ${isCustom ? `
            <button id="btn-delete-custom" class="btn-secondary btn-full" style="margin-top:10px;color:#b83227;" data-id="${spot.id}">
              Eigenen Spot löschen
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderExploreTab() {
    const spots = getFilteredSpots();
    const iosBanner = isIosSafariNotInstalled()
      ? `
        <div class="ios-banner visible">
          <div class="ios-banner-text">
            <strong>Auf dem iPhone wie eine echte App nutzen:</strong>
            Unten in Safari auf das <strong>Teilen-Symbol (↑)</strong> tippen → <strong>„Zum Home-Bildschirm“</strong> wählen.
          </div>
          <button id="btn-dismiss-ios" style="font-size:16px;color:#1f5f6b;padding:2px 6px;" aria-label="Hinweis schließen">×</button>
        </div>
      `
      : '';

    const catButtons = [
      { key: 'all', label: 'Alle', color: '#1e1b18' },
      { key: 'classic', label: 'Klassiker', color: DATA.categories.classic.color },
      { key: 'view', label: 'Aussicht', color: DATA.categories.view.color },
      { key: 'gem', label: 'Geheimtipps', color: DATA.categories.gem.color },
      { key: 'cafe', label: 'Cafés', color: DATA.categories.cafe.color },
      { key: 'food', label: 'Essen', color: DATA.categories.food.color },
      { key: 'evening', label: 'Abends', color: DATA.categories.evening.color }
    ];

    const quickButtons = [
      { key: 'indoor', label: '☂ Regenfest / Indoor' },
      { key: 'walk', label: '🚶 Ab Hilton zu Fuß' },
      { key: 'fav', label: '♥ Favoriten' },
      { key: 'open', label: '○ Noch offen' }
    ];

    return `
      ${iosBanner}
      <div class="search-wrap">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input id="search-input" class="search-input" type="search" value="${escapeHtml(ui.searchQuery)}" placeholder="Suchen: z. B. Kaffee, Burg, Jazz, Aussicht …" />
        <button id="btn-search-clear" class="search-clear ${ui.searchQuery ? 'visible' : ''}" aria-label="Suche löschen">×</button>
      </div>

      <div class="chip-row" aria-label="Kategorien">
        ${catButtons.map((c) => `
          <button class="chip ${ui.categoryFilter === c.key ? 'active' : ''}" data-cat="${c.key}">
            ${c.key !== 'all' ? `<span class="chip-dot" style="background:${c.color};"></span>` : ''}
            ${c.label}
          </button>
        `).join('')}
      </div>

      <div class="chip-row" aria-label="Schnellfilter">
        ${quickButtons.map((q) => `
          <button class="chip ${ui.quickFilter === q.key ? 'active' : ''}" data-quick="${q.key}">
            ${q.label}
          </button>
        `).join('')}
      </div>

      <div class="results-meta">
        <span><strong>${spots.length}</strong> ${spots.length === 1 ? 'Ort' : 'Orte'} auf der Karte</span>
        ${(ui.dayFilter !== 'all' || ui.categoryFilter !== 'all' || ui.quickFilter !== 'none' || ui.searchQuery)
          ? '<button id="btn-reset-filters" class="text-link-btn">Filter zurücksetzen</button>'
          : '<span>Tipp: Pin antippen für Route</span>'}
      </div>

      <div class="spot-list">
        ${spots.length
          ? spots.map(renderSpotCard).join('')
          : '<div class="info-card"><h3>Keine Treffer</h3><p>Probiere einen anderen Filter oder setze die Filter oben zurück.</p></div>'}
      </div>
    `;
  }

  function renderDaysTab() {
    const all = getAllSpots();
    return `
      <div class="summary-card" style="padding:14px 16px;">
        <h2 class="summary-title">Euer 3-Tage-Allrounder ab Hilton</h2>
        <p class="summary-sub" style="margin-bottom:0;">Jeder Tag ist geografisch so gebaut, dass ihr wenig lauft, die besten Lichtzeiten erwischt und bei Kälte jederzeit warme Cafés in der Nähe habt.</p>
      </div>
      ${DATA.days.map((d) => {
        const stops = all
          .filter((s) => s.day === d.day)
          .sort((a, b) => (a.dayOrder || 99) - (b.dayOrder || 99));
        const doneCount = stops.filter((s) => isVisited(s.id)).length;
        return `
          <section class="day-card">
            <div class="day-card-head">
              <div>
                <h3 style="color:${d.color};">${escapeHtml(d.title)}</h3>
                <p>${escapeHtml(d.subtitle)}</p>
                <p style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">${escapeHtml(d.walkingNote)} · <strong>${doneCount}/${stops.length} erledigt</strong></p>
              </div>
              <button class="day-route-btn" style="background:${d.color};" data-show-day="${d.day}">Auf Karte</button>
            </div>
            <div class="day-stops-timeline">
              ${stops.map((s) => {
                const done = isVisited(s.id);
                const cat = DATA.categories[s.category] || DATA.categories.gem;
                return `
                  <div class="timeline-step" data-spot-id="${s.id}">
                    <span class="step-num ${done ? 'done' : ''}" style="background:${d.color};">${done ? '✓' : s.dayOrder}</span>
                    <div class="step-info">
                      <div class="step-name">${escapeHtml(s.name)}</div>
                      <div class="step-sub">${cat.icon} ${escapeHtml(cat.label)} · ${escapeHtml(s.bestTime || s.district)}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        `;
      }).join('')}
    `;
  }

  function renderPlanTab() {
    const all = getAllSpots().filter((s) => s.category !== 'hotel');
    const visitedCount = all.filter((s) => isVisited(s.id)).length;
    const favSpots = all.filter((s) => isFav(s.id));
    const pct = all.length ? Math.round((visitedCount / all.length) * 100) : 0;

    return `
      <section class="summary-card">
        <h2 class="summary-title">Euer gemeinsamer Prag-Plan</h2>
        <p class="summary-sub">Hakt Orte unterwegs ab, merkt euch Favoriten und synchronisiert euren Stand per 1-Klick-Link zwischen beiden Handys.</p>
        <div class="progress-bar-track">
          <div class="progress-bar-fill" style="width:${pct}%;"></div>
        </div>
        <div class="stat-grid">
          <div class="stat-box">
            <div class="stat-val">${favSpots.length}</div>
            <div class="stat-lbl">Favoriten</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">${visitedCount}/${all.length}</div>
            <div class="stat-lbl">Besucht</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">${userState.customSpots.length}</div>
            <div class="stat-lbl">Eigene Pins</div>
          </div>
        </div>

        <div class="nav-btn-grid" style="margin-top:14px;margin-bottom:0;">
          <button id="btn-plan-share" class="btn-primary">Stand teilen / Sync</button>
          <button id="btn-plan-add-pin" class="btn-secondary">+ Eigener Spot</button>
        </div>
      </section>

      <div class="results-meta">
        <span><strong>Eure Favoriten (${favSpots.length})</strong></span>
        ${favSpots.length ? '<button id="btn-filter-favs-map" class="text-link-btn">Nur Favoriten auf Karte</button>' : ''}
      </div>

      <div class="spot-list">
        ${favSpots.length
          ? favSpots.map(renderSpotCard).join('')
          : '<div class="info-card"><h3>Noch keine Favoriten</h3><p>Tippe bei interessanten Orten auf das Herz (♡), um eure gemeinsame Merkliste zu füllen.</p></div>'}
      </div>

      ${userState.customSpots.length ? `
        <div class="results-meta" style="margin-top:16px;">
          <span><strong>Eure eigenen Spots (${userState.customSpots.length})</strong></span>
        </div>
        <div class="spot-list">
          ${userState.customSpots.map(renderSpotCard).join('')}
        </div>
      ` : ''}
    `;
  }

  function renderTipsTab() {
    return `
      <div class="summary-card" style="padding:14px 16px;">
        <h2 class="summary-title">Prag-Praxis &amp; Insider-Wissen</h2>
        <p class="summary-sub" style="margin-bottom:0;">Aktuelle Infos (Stand 2026/27) für 3 stressfreie Nächte ab dem Hilton Prague Atrium.</p>
      </div>

      ${DATA.practicalTips.map((tip) => `
        <article class="info-card">
          <h3><span>${tip.icon}</span> ${escapeHtml(tip.title)}</h3>
          <ul>
            ${tip.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </article>
      `).join('')}

      <article class="info-card">
        <h3><span>🇨🇿</span> Mini-Spickzettel Tschechisch</h3>
        <div class="phrase-grid">
          ${DATA.phrases.map((p) => `
            <div class="phrase-item">
              <div class="phrase-cz">${escapeHtml(p.cz)}</div>
              <div class="phrase-de">${escapeHtml(p.de)}</div>
            </div>
          `).join('')}
        </div>
      </article>

      <article class="info-card">
        <h3><span>📱</span> App auf iPhone &amp; Android installieren</h3>
        <ul>
          <li><strong>iPhone (Safari):</strong> Link in Safari öffnen → unten auf <strong>Teilen (↑)</strong> → <strong>„Zum Home-Bildschirm“</strong>.</li>
          <li><strong>Android (Chrome):</strong> Menü (⋮) → <strong>„App installieren“</strong> bzw. „Zum Startbildschirm hinzufügen“.</li>
          <li><strong>Offline-Bonus:</strong> Alle Spots, Routen, Notizen &amp; bereits geladene Kartenausschnitte bleiben auch ohne Empfang verfügbar.</li>
        </ul>
      </article>
    `;
  }

  function renderPanel() {
    const body = document.getElementById('panel-body');
    const selectedSpot = ui.selectedSpotId ? getSpotById(ui.selectedSpotId) : null;

    if (selectedSpot) {
      body.innerHTML = renderDetailView(selectedSpot);
    } else if (ui.activeTab === 'explore') {
      body.innerHTML = renderExploreTab();
    } else if (ui.activeTab === 'days') {
      body.innerHTML = renderDaysTab();
    } else if (ui.activeTab === 'plan') {
      body.innerHTML = renderPlanTab();
    } else {
      body.innerHTML = renderTipsTab();
    }

    bindPanelEvents();
  }

  // -------------------- Panel Event Binding --------------------
  function bindPanelEvents() {
    const body = document.getElementById('panel-body');

    // Back button from detail
    const backBtn = document.getElementById('btn-detail-back');
    if (backBtn) backBtn.addEventListener('click', closeDetail);

    // Search input
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        ui.searchQuery = e.target.value;
        renderMap();
        // Keep focus without blowing away input
        const clearBtn = document.getElementById('btn-search-clear');
        if (clearBtn) clearBtn.classList.toggle('visible', Boolean(ui.searchQuery));
        const list = body.querySelector('.spot-list');
        const meta = body.querySelector('.results-meta');
        const filtered = getFilteredSpots();
        if (list) {
          list.innerHTML = filtered.length
            ? filtered.map(renderSpotCard).join('')
            : '<div class="info-card"><h3>Keine Treffer</h3><p>Probiere einen anderen Suchbegriff.</p></div>';
        }
        if (meta) {
          meta.innerHTML = `<span><strong>${filtered.length}</strong> ${filtered.length === 1 ? 'Ort' : 'Orte'} auf der Karte</span><button id="btn-reset-filters" class="text-link-btn">Filter zurücksetzen</button>`;
        }
        bindDynamicCards();
      });
    }

    const searchClear = document.getElementById('btn-search-clear');
    if (searchClear) {
      searchClear.addEventListener('click', () => {
        ui.searchQuery = '';
        renderMap();
        renderPanel();
      });
    }

    // Category filter chips
    body.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.categoryFilter = btn.dataset.cat;
        renderMap();
        renderPanel();
      });
    });

    // Quick filter chips
    body.querySelectorAll('[data-quick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.quick;
        ui.quickFilter = ui.quickFilter === key ? 'none' : key;
        renderMap();
        renderPanel();
      });
    });

    // Day route show button inside 3-Days view
    body.querySelectorAll('[data-show-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setDayFilter(btn.dataset.showDay, true);
        if (isMobile()) setSheetState('peek');
      });
    });

    // Spot note autosave
    const noteInput = document.getElementById('spot-note-input');
    if (noteInput) {
      noteInput.addEventListener('input', (e) => {
        const id = e.target.dataset.spotId;
        const val = e.target.value;
        if (val.trim()) userState.notes[id] = val;
        else delete userState.notes[id];
        saveUserState();
      });
    }

    // Delete custom spot
    const delBtn = document.getElementById('btn-delete-custom');
    if (delBtn) {
      delBtn.addEventListener('click', () => deleteCustomSpot(delBtn.dataset.id));
    }

    // Plan tab buttons
    const planShare = document.getElementById('btn-plan-share');
    if (planShare) planShare.addEventListener('click', openShareModal);

    const planAdd = document.getElementById('btn-plan-add-pin');
    if (planAdd) planAdd.addEventListener('click', enterPinMode);

    const favMapBtn = document.getElementById('btn-filter-favs-map');
    if (favMapBtn) {
      favMapBtn.addEventListener('click', () => {
        ui.quickFilter = 'fav';
        ui.dayFilter = 'all';
        ui.categoryFilter = 'all';
        switchTab('explore');
        syncDayPills();
        renderMap();
        fitVisibleSpots();
        if (isMobile()) setSheetState('peek');
      });
    }

    const dismissIos = document.getElementById('btn-dismiss-ios');
    if (dismissIos) {
      dismissIos.addEventListener('click', () => {
        userState.iosBannerDismissed = true;
        saveUserState();
        renderPanel();
      });
    }

    bindDynamicCards();
  }

  function bindDynamicCards() {
    const body = document.getElementById('panel-body');

    const resetBtn = document.getElementById('btn-reset-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        ui.dayFilter = 'all';
        ui.categoryFilter = 'all';
        ui.quickFilter = 'none';
        ui.searchQuery = '';
        syncDayPills();
        renderMap();
        renderPanel();
        fitVisibleSpots();
      });
    }

    body.querySelectorAll('[data-spot-id]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-action]')) return;
        selectSpot(el.dataset.spotId, { panMap: true, openSheet: true });
      });
    });

    body.querySelectorAll('[data-action="fav"]').forEach((btn) => {
      btn.addEventListener('click', (e) => toggleFavorite(btn.dataset.id, e));
    });

    body.querySelectorAll('[data-action="vis"]').forEach((btn) => {
      btn.addEventListener('click', (e) => toggleVisited(btn.dataset.id, e));
    });
  }

  // -------------------- Tabs & Day Pills --------------------
  function switchTab(tab) {
    ui.activeTab = tab;
    ui.selectedSpotId = null;

    document.querySelectorAll('.tab-btn, .mnav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    if (isMobile() && ui.sheetState === 'peek') {
      setSheetState('half');
    }

    renderMap();
    renderPanel();
  }

  function syncDayPills() {
    document.querySelectorAll('#map-day-pills .map-pill').forEach((p) => {
      p.classList.toggle('active', p.dataset.day === String(ui.dayFilter));
    });
  }

  function setDayFilter(dayVal, fit = true) {
    ui.dayFilter = String(dayVal);
    ui.selectedSpotId = null;
    syncDayPills();
    renderMap();
    renderPanel();
    if (fit) fitVisibleSpots();
  }

  document.querySelectorAll('.tab-btn, .mnav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('#map-day-pills .map-pill').forEach((pill) => {
    pill.addEventListener('click', () => setDayFilter(pill.dataset.day, true));
  });

  // -------------------- Floating Map Buttons --------------------
  document.getElementById('btn-hilton').addEventListener('click', () => {
    selectSpot('hilton-atrium', { panMap: true, openSheet: false });
    showToast('Hilton Prague Atrium — eure Basis');
  });

  document.getElementById('btn-fit-all').addEventListener('click', () => {
    fitVisibleSpots();
  });

  document.getElementById('btn-map-style').addEventListener('click', () => {
    setTileStyle(ui.mapStyleIndex + 1);
    showToast(`Karte: ${TILE_STYLES[ui.mapStyleIndex].name}`);
  });

  // Live GPS Tracking
  const gpsBtn = document.getElementById('btn-gps');
  gpsBtn.addEventListener('click', () => {
    if (!('geolocation' in navigator)) {
      showToast('GPS wird in diesem Browser nicht unterstützt.');
      return;
    }

    if (ui.gpsWatchId !== null) {
      if (ui.userLocation) {
        map.flyTo([ui.userLocation.lat, ui.userLocation.lng], 16, { duration: 0.5 });
      }
      return;
    }

    showToast('Suche deinen Standort …');
    gpsBtn.classList.add('active');

    ui.gpsWatchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const firstFix = !ui.userLocation;
        ui.userLocation = { lat: latitude, lng: longitude, accuracy };

        if (!gpsMarker) {
          gpsMarker = L.marker([latitude, longitude], {
            icon: L.divIcon({
              className: 'prag-marker',
              html: '<div class="user-gps-dot"></div>',
              iconSize: [18, 18],
              iconAnchor: [9, 9]
            }),
            zIndexOffset: 2000
          }).addTo(map);
          gpsAccuracyCircle = L.circle([latitude, longitude], {
            radius: Math.min(accuracy, 200),
            color: '#1a73e8',
            fillColor: '#1a73e8',
            fillOpacity: 0.1,
            weight: 1
          }).addTo(map);
        } else {
          gpsMarker.setLatLng([latitude, longitude]);
          gpsAccuracyCircle.setLatLng([latitude, longitude]).setRadius(Math.min(accuracy, 200));
        }

        if (firstFix) {
          const distToPrague = haversineMeters(latitude, longitude, 50.0875, 14.421);
          if (distToPrague < 25000) {
            map.flyTo([latitude, longitude], 15, { duration: 0.6 });
            showToast('Live-Standort in Prag aktiv');
          } else {
            showToast('GPS aktiv (du bist aktuell noch außerhalb von Prag)');
          }
          renderPanel();
        }
      },
      () => {
        gpsBtn.classList.remove('active');
        ui.gpsWatchId = null;
        showToast('Standortfreigabe abgelehnt oder nicht verfügbar');
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 12000 }
    );
  });

  // -------------------- Add Custom Pin Mode --------------------
  function enterPinMode() {
    ui.pinMode = true;
    document.getElementById('pin-mode-banner').classList.add('visible');
    document.getElementById('btn-add-spot').classList.add('active');
    map.getContainer().style.cursor = 'crosshair';
    if (isMobile()) setSheetState('peek');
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
      document.getElementById('modal-add-coords').textContent =
        `Position: ${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`;
      document.getElementById('form-add-spot').reset();
      document.getElementById('modal-add-spot').classList.add('open');
      setTimeout(() => document.getElementById('input-spot-name').focus(), 80);
    } else if (isMobile() && ui.sheetState !== 'peek') {
      setSheetState('peek');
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

    const newSpot = {
      id: `custom-${Date.now()}`,
      name,
      czechName: 'Eigener gespeicherter Ort',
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
      indoor: category === 'cafe' || category === 'food' || category === 'evening',
      walkFromHotel: haversineMeters(DATA.hotel.lat, DATA.hotel.lng, ui.pendingPinLatLng.lat, ui.pendingPinLatLng.lng) < 1700,
      reserveRecommended: false,
      bestTime: '',
      tagline: note || 'Von euch selbst auf der Karte markiert.',
      description: note || 'Eigener gespeicherter Spot für eure Prag-Reise.',
      insiderTip: '',
      transitFromHotel: '',
      isCustom: true
    };

    userState.customSpots.push(newSpot);
    userState.favorites.push(newSpot.id);
    if (note) userState.notes[newSpot.id] = note;
    saveUserState();
    updateBadges();

    document.getElementById('modal-add-spot').classList.remove('open');
    selectSpot(newSpot.id, { panMap: true, openSheet: true });
    showToast(`„${name}“ gespeichert!`);
  });

  // -------------------- Share & Merge Sync Modal --------------------
  function buildShareUrl() {
    const base = window.location.href.split('#')[0];
    return `${base}#sync=${encodeSyncPayload()}`;
  }

  function openShareModal() {
    const shareUrl = buildShareUrl();
    const modal = document.getElementById('modal-sync');
    const body = document.getElementById('modal-sync-body');
    document.getElementById('modal-sync-title').textContent = 'Plan mit Jessica / Tolga teilen';
    document.getElementById('modal-sync-desc').textContent =
      'Dieser Link enthält alle eure aktuellen Favoriten, besuchten Orte, Notizen und eigenen Pins. Wenn die andere Person ihn öffnet, werden beide Stände sauber zusammengeführt.';

    body.innerHTML = `
      <div class="stat-grid" style="margin-bottom:14px;">
        <div class="stat-box"><div class="stat-val">${userState.favorites.length}</div><div class="stat-lbl">Favoriten</div></div>
        <div class="stat-box"><div class="stat-val">${userState.visited.length}</div><div class="stat-lbl">Besucht</div></div>
        <div class="stat-box"><div class="stat-val">${userState.customSpots.length}</div><div class="stat-lbl">Eigene Pins</div></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${navigator.share ? '<button id="btn-native-share" class="btn-primary btn-full">Per WhatsApp / iMessage teilen</button>' : ''}
        <button id="btn-copy-sync-link" class="btn-teal btn-full">Sync-Link kopieren</button>
      </div>
    `;

    modal.classList.add('open');

    const nativeBtn = document.getElementById('btn-native-share');
    if (nativeBtn) {
      nativeBtn.addEventListener('click', async () => {
        try {
          await navigator.share({
            title: 'Unser Prag Guide',
            text: 'Hier ist unser aktueller Prag-Plan mit Favoriten & Notizen:',
            url: shareUrl
          });
          modal.classList.remove('open');
        } catch {
          // User canceled share sheet
        }
      });
    }

    document.getElementById('btn-copy-sync-link').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Sync-Link kopiert — einfach per Chat senden!');
        modal.classList.remove('open');
      } catch {
        prompt('Link kopieren:', shareUrl);
      }
    });
  }

  function checkIncomingSyncHash() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#sync=')) return;
    const raw = hash.slice(6);
    const incoming = decodeSyncPayload(raw);
    if (!incoming) return;

    const modal = document.getElementById('modal-sync');
    const body = document.getElementById('modal-sync-body');
    document.getElementById('modal-sync-title').textContent = 'Geteilten Prag-Plan übernehmen?';
    document.getElementById('modal-sync-desc').textContent =
      'Jemand hat dir seinen aktuellen Prag-Stand geschickt. Deine eigenen Markierungen bleiben erhalten und werden zusammengeführt.';

    body.innerHTML = `
      <div class="stat-grid" style="margin-bottom:14px;">
        <div class="stat-box"><div class="stat-val">${incoming.favorites.length}</div><div class="stat-lbl">Favoriten</div></div>
        <div class="stat-box"><div class="stat-val">${incoming.visited.length}</div><div class="stat-lbl">Besucht</div></div>
        <div class="stat-box"><div class="stat-val">${incoming.customSpots.length}</div><div class="stat-lbl">Eigene Pins</div></div>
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
      showToast('Euer Prag-Plan wurde zusammengeführt! ✓');
    });
  }

  document.getElementById('btn-share-sync').addEventListener('click', openShareModal);
  document.getElementById('btn-close-sync-modal').addEventListener('click', () => {
    document.getElementById('modal-sync').classList.remove('open');
  });

  // Close modals when tapping backdrop
  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('open');
    });
  });

  // -------------------- Mobile Sheet Handle Drag / Tap --------------------
  const sheetHandle = document.getElementById('sheet-handle');
  let touchStartY = 0;

  sheetHandle.addEventListener('click', () => {
    if (!isMobile()) return;
    if (ui.sheetState === 'peek') setSheetState('half');
    else if (ui.sheetState === 'half') setSheetState('full');
    else setSheetState('peek');
  });

  sheetHandle.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  sheetHandle.addEventListener('touchend', (e) => {
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dy) < 28) return;
    if (dy < 0) {
      setSheetState(ui.sheetState === 'peek' ? 'half' : 'full');
    } else {
      setSheetState(ui.sheetState === 'full' ? 'half' : 'peek');
    }
  }, { passive: true });

  // -------------------- Offline Service Worker Registration --------------------
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Silently ignore if SW cannot register
      });
    });
  }

  // -------------------- Initial Render --------------------
  updateBadges();
  renderMap();
  renderPanel();
  checkIncomingSyncHash();
  window.addEventListener('hashchange', checkIncomingSyncHash);
})();
