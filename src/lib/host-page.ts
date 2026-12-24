import { getAppInfo } from '@/lib/app-info';
import { faviconMark } from '@/lib/favicon';
import { HOST_PAGE_CSS, STATUS_PAGE_CSS } from '@/lib/host-page-style';

function statusPageHtml(title: string, copy: string, extra = ''): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2" />
  <style>${STATUS_PAGE_CSS}
  </style>
</head>
<body>
  <div class="card">
    <div class="logo">${faviconMark(56)}</div>
    <h1 id="title">${title}</h1>
    <p id="copy">${copy}</p>
    ${extra}
  </div>
</body>
</html>`;
}

export function pinErrorPageHtml(providedPin = ''): string {
  const safePin = providedPin.replace(/\D/g, '').slice(0, 8);
  const missing = !safePin;
  const extra = `<form id="pin-form">
      <input id="pin-input" name="pin" aria-label="PIN" inputmode="numeric" autocomplete="one-time-code" maxlength="8" value="${safePin}" />
      <button class="button primary" type="submit">Connect</button>
    </form>
    <script>
      var form = document.getElementById('pin-form');
      var input = document.getElementById('pin-input');
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var value = (input.value || '').replace(/\\s+/g, '');
        if (!value) {
          input.focus();
          return;
        }
        location.assign('/?pin=' + encodeURIComponent(value));
      });
      input.focus();
      input.select();
    </script>`;
  return statusPageHtml(
    missing ? 'PIN required' : 'Invalid PIN',
    missing
      ? 'Enter the PIN shown on the phone, or open the full link from Music Player.'
      : 'That PIN is wrong or has expired. Check the PIN on the phone and try again.',
    extra,
  );
}

export function waitingPageHtml(pin: string, requestId: string): string {
  return statusPageHtml(
    'Tap Accept on your phone',
    'If the request does not appear right away, keep Music Player open on the phone and wait a moment.',
    `<script>
    const pin = ${JSON.stringify(pin)};
    const requestId = ${JSON.stringify(requestId)};
    var stopped = false;
    var misses = 0;

    function setMessage(title, copy) {
      document.getElementById('title').textContent = title;
      document.getElementById('copy').textContent = copy;
    }

    async function poll() {
      if (stopped) return;
      try {
        var res = await fetch('/api/access?pin=' + encodeURIComponent(pin) + '&id=' + encodeURIComponent(requestId), { cache: 'no-store' });
        if (!res.ok) throw new Error('offline');
        var data = await res.json();
        misses = 0;
        if (data.status === 'accepted' && data.token) {
          var next = new URL(location.href);
          next.searchParams.set('pin', pin);
          next.searchParams.set('access', data.token);
          location.replace(next.toString());
          return;
        }
        if (data.status === 'declined') {
          stopped = true;
          setMessage('Connection declined', 'The phone declined this computer. You can close this page.');
          return;
        }
        if (data.status === 'disconnected') {
          location.replace('/?pin=' + encodeURIComponent(pin));
          return;
        }
      } catch (e) {
        misses += 1;
        if (misses >= 3) {
          stopped = true;
          setMessage('Sharing stopped', 'The phone stopped sharing. This page is no longer connected.');
          return;
        }
      }
      setTimeout(poll, 800);
    }
    poll();
  </script>`,
  );
}

export function hostPageHtml(pin: string, access = ''): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Music Player</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2" />
  <link rel="icon" type="image/png" sizes="256x256" href="/favicon.png?v=2" />
  <link rel="apple-touch-icon" href="/favicon.png?v=2" />
  <style>${HOST_PAGE_CSS}
  </style>
</head>
<body data-view="home">
  <div class="app">
    <nav class="sidebar" aria-label="Sections">
      <button class="nav app-logo" id="about-btn" type="button" aria-haspopup="dialog">${faviconMark(32)}<span>Music Player</span></button>
      <button class="nav active" data-view="home" type="button" aria-current="page">${iconHome()}<span>Home</span></button>
      <button class="nav" data-view="photos" type="button">${iconImage()}<span>Photos</span></button>
      <button class="nav" data-view="videos" type="button">${iconVideo()}<span>Videos</span></button>
      <button class="nav" data-view="music" type="button">${iconMusic()}<span>Music</span></button>
      <button class="nav" data-view="documents" type="button">${iconDoc()}<span>Documents</span></button>
      <button class="nav power-btn" type="button" aria-haspopup="dialog">${iconPower()}<span>Disconnect</span></button>
    </nav>
    <main class="main">
      <header class="toolbar view on-home">
        <h1>Home</h1>
        <button class="button" id="copy-link" type="button">${iconLink()} Copy Link</button>
      </header>
      <header class="toolbar view on-music">
        <h1>Music</h1>
        <button class="icon-btn" id="refresh" type="button" title="Refresh" aria-label="Refresh">${iconRefresh()}</button>
        <button class="icon-btn" id="download" type="button" title="Download selected" aria-label="Download selected" disabled>${iconDownload()}</button>
        <button class="icon-btn" id="remove" type="button" title="Delete selected" aria-label="Delete selected" disabled>${iconTrash()}</button>
        <button class="button primary" id="upload" type="button">${iconUpload()} Upload Music</button>
        <input id="file" type="file" accept="audio/mpeg,.mp3" multiple />
        <input id="home-file" type="file" multiple />
      </header>
      <header class="toolbar view on-documents">
        <h1>Documents</h1>
        <button class="icon-btn" id="doc-refresh" type="button" title="Refresh" aria-label="Refresh">${iconRefresh()}</button>
        <button class="icon-btn" id="doc-download" type="button" title="Download selected" aria-label="Download selected" disabled>${iconDownload()}</button>
        <button class="icon-btn" id="doc-remove" type="button" title="Delete selected" aria-label="Delete selected" disabled>${iconTrash()}</button>
        <button class="button primary" id="doc-upload" type="button">${iconUpload()} Upload Files</button>
        <input id="doc-file" type="file" multiple />
      </header>
      <header class="toolbar view on-photos on-videos">
        <h1 id="gallery-title">Photos</h1>
        <div class="seg" role="group" aria-label="Source">
          <button type="button" id="photos-tab-camera">Camera</button>
          <button type="button" id="photos-tab-gallery" class="on">Gallery</button>
        </div>
        <button class="icon-btn" id="photo-refresh" type="button" title="Refresh" aria-label="Refresh">${iconRefresh()}</button>
        <button class="icon-btn" id="photo-download" type="button" title="Download selected" aria-label="Download selected" disabled>${iconDownload()}</button>
        <button class="icon-btn" id="photo-remove" type="button" title="Delete selected" aria-label="Delete selected" disabled>${iconTrash()}</button>
      </header>
      <div class="home-content view on-home">
        <div class="drop" id="dropzone">
          <div class="drop-icon">${iconUpload(48)}</div>
          <h2>Drop Files Here</h2>
          <p>MP3s go to Music. Everything else goes to Documents.</p>
          <button class="button primary" id="choose-files" type="button">Choose Files…</button>
        </div>
        <div class="device">
          <div class="group device-card">
            <h2 id="device-name">iPhone</h2>
            <div class="home-os" id="device-os">iOS</div>
            <div class="storage" aria-hidden="true"><div class="storage-fill" id="storage-fill"></div></div>
            <div class="storage-label" id="storage-label">Storage: —</div>
          </div>
          <div class="group">
            <button class="cat" data-view="photos" type="button">${iconImage()}<span>Photos</span><span class="cat-count" id="count-photos">0</span></button>
            <button class="cat" data-view="videos" type="button">${iconVideo()}<span>Videos</span><span class="cat-count" id="count-videos">0</span></button>
            <button class="cat" data-view="music" type="button">${iconMusic()}<span>Music</span><span class="cat-count" id="count-music">0</span></button>
            <button class="cat" data-view="documents" type="button">${iconDoc()}<span>Documents</span><span class="cat-count" id="count-documents">0</span></button>
          </div>
        </div>
      </div>
      <div class="photos-content view on-photos on-videos" id="photos-content">
        <div class="album-list" id="album-list"></div>
        <div class="photo-grid-wrap" id="photo-grid">
          <div class="photos-empty">Loading photos…</div>
        </div>
      </div>
      <div class="content view on-documents">
        <table>
          <thead>
            <tr>
              <th class="check"><input id="doc-select-all" type="checkbox" aria-label="Select all" /></th>
              <th>Name</th>
              <th class="extra">Format</th>
              <th>Size</th>
            </tr>
          </thead>
          <tbody id="doc-rows"></tbody>
        </table>
        <div class="empty" id="doc-empty" hidden>No documents yet. Upload files to keep them on the phone.</div>
      </div>
      <div class="content view on-music">
        <table>
          <thead>
            <tr>
              <th class="check"><input id="select-all" type="checkbox" aria-label="Select all" /></th>
              <th>Name</th>
              <th class="extra">Artist</th>
              <th>Duration</th>
              <th class="extra">Format</th>
              <th class="extra">Size</th>
            </tr>
          </thead>
          <tbody id="tracks"></tbody>
        </table>
        <div class="empty" id="empty" hidden>No songs yet. Upload MP3s to add them to the phone.</div>
      </div>
      <footer class="player view on-music">
        <div class="now">
          <div class="now-icon">${iconMusic()}</div>
          <div class="now-text">
            <div class="now-title" id="now-title">Nothing Playing</div>
            <div class="now-artist" id="now-artist"></div>
          </div>
        </div>
        <div class="controls">
          <button class="round" id="prev" type="button" title="Previous" aria-label="Previous">${iconPrev()}</button>
          <button class="round play" id="play" type="button" title="Play" aria-label="Play">${iconPlay()}</button>
          <button class="round" id="next" type="button" title="Next" aria-label="Next">${iconNext()}</button>
        </div>
        <div class="tools">
          <div class="time" id="time">00:00 / 00:00</div>
          <button class="icon-btn" id="loop" type="button" title="Repeat this track" aria-label="Repeat this track" aria-pressed="false">${iconRepeat()}</button>
          ${iconVolume()}
          <input class="vol" id="volume" type="range" min="0" max="1" step="0.01" value="1" aria-label="Volume" />
        </div>
      </footer>
    </main>
  </div>
  <div class="notices">
    <div class="toast" id="progress-wrap">
      <div id="progress-label">Uploading…</div>
      <div class="bar"><div class="bar-fill" id="progress-fill"></div></div>
    </div>
    <div class="toast" id="notice" role="status"></div>
  </div>
  <div class="gone" id="gone" role="alert">
    <div>
      <h2>Sharing Stopped</h2>
      <p>The phone stopped sharing. This page is no longer connected.</p>
    </div>
  </div>
  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Preview">
    <button class="lightbox-close" id="lightbox-close" type="button" aria-label="Close">&times;</button>
    <img id="lightbox-img" alt="" />
    <video id="lightbox-video" controls playsinline preload="metadata"></video>
  </div>
  <div class="modal-backdrop" id="quit-modal">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="quit-title">
      <h2 id="quit-title">Disconnect This Computer?</h2>
      <p>Reload the page to connect again.</p>
      <div class="modal-actions">
        <button type="button" class="button" id="quit-cancel">Cancel</button>
        <button type="button" class="button destructive" id="quit-confirm">Disconnect</button>
      </div>
    </div>
  </div>
  <div class="modal-backdrop" id="about-modal">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="about-title">
      <div class="modal-logo">${faviconMark(72)}</div>
      <h2 id="about-title">Music Player</h2>
      <p>Version ${getAppInfo().version}<br/>LAN transfer for this phone</p>
      <div class="modal-actions">
        <button type="button" class="button" id="about-close">Close</button>
      </div>
    </div>
  </div>
  <script>
    const pin = ${JSON.stringify(pin)};
    const access = ${JSON.stringify(access)};
    const headers = { 'X-Pin': pin, 'X-Access': access };
    function authQ() {
      return 'pin=' + encodeURIComponent(pin) + '&access=' + encodeURIComponent(access);
    }
    // Music / Documents deletes need ONE "Allow deletes" tap on the phone per connection (grant lasts until
    // 30 min without contact). First delete: ask the phone, wait for the tap, then retry; later deletes go straight through.
    async function deleteWithGrant(path, names) {
      async function send() {
        return fetch(path + '?' + authQ(), { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, headers), body: JSON.stringify({ filenames: names }) });
      }
      var res = await send();
      if (res.status !== 403) return res;
      var ask = await fetch('/api/delete-grant?' + authQ(), { method: 'POST', headers: Object.assign({ 'X-Client-Name': 'Browser' }, headers) });
      var g = {};
      try { g = await ask.json(); } catch (e) {}
      var t0 = Date.now();
      while (!g.granted && g.id && Date.now() - t0 < 120000) {
        await new Promise(function (r) { setTimeout(r, 1000); });
        try { g = Object.assign({ id: g.id }, await (await fetch('/api/delete-grant?id=' + encodeURIComponent(g.id) + '&' + authQ(), { headers: headers })).json()); } catch (e) {}
        if (g.request === 'denied') break;
      }
      return g.granted ? send() : res;
    }
    const uploadButton = document.getElementById('upload');
    const fileInput = document.getElementById('file');
    const homeFileInput = document.getElementById('home-file');
    const docUploadButton = document.getElementById('doc-upload');
    const docFileInput = document.getElementById('doc-file');
    const docDownloadBtn = document.getElementById('doc-download');
    const docRemoveBtn = document.getElementById('doc-remove');
    const progressWrap = document.getElementById('progress-wrap');
    const progressLabel = document.getElementById('progress-label');
    const progressFill = document.getElementById('progress-fill');
    const downloadBtn = document.getElementById('download');
    const removeBtn = document.getElementById('remove');
    const playBtn = document.getElementById('play');
    const loopBtn = document.getElementById('loop');
    const audio = new Audio();
    audio.preload = 'metadata';
    let tracks = [];
    var documents = [];
    let currentIndex = -1;
    let looping = false;
    var galleryKind = 'photos';
    var galleries = {
      photos: { albums: [], assets: [], albumId: 'recents', lastAlbumId: 'recents', mode: 'gallery', loaded: false },
      videos: { albums: [], assets: [], albumId: 'recents', lastAlbumId: 'recents', mode: 'gallery', loaded: false }
    };
    var photosContent = document.getElementById('photos-content');
    var albumListEl = document.getElementById('album-list');
    var photoGridEl = document.getElementById('photo-grid');
    var photoDownloadBtn = document.getElementById('photo-download');
    var photoRemoveBtn = document.getElementById('photo-remove');
    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxVideo = document.getElementById('lightbox-video');
    var kicked = false;
    var heartbeatMisses = 0;
    var heartbeatTimer = null;

    function kickOut(title, copy) {
      if (kicked) return;
      kicked = true;
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      closeLightbox();
      try {
        audio.pause();
        audio.removeAttribute('src');
      } catch (e) {}
      if (title) document.querySelector('#gone h2').textContent = title;
      if (copy) document.querySelector('#gone p').textContent = copy;
      document.getElementById('gone').classList.add('open');
    }

    async function heartbeat() {
      if (kicked) return;
      try {
        var controller = new AbortController();
        var timer = setTimeout(function () { controller.abort(); }, 2500);
        var res = await fetch('/api/ping?' + authQ(), {
          headers: headers,
          cache: 'no-store',
          signal: controller.signal
        });
        clearTimeout(timer);
        if (res.status === 401) {
          kickOut();
          return;
        }
        heartbeatMisses = res.ok ? 0 : heartbeatMisses + 1;
      } catch (e) {
        heartbeatMisses += 1;
      }
      if (heartbeatMisses >= 2) kickOut();
    }

    var noticeEl = document.getElementById('notice');
    var noticeTimer = null;
    function notify(message) {
      noticeEl.textContent = message;
      noticeEl.classList.add('visible');
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(function () { noticeEl.classList.remove('visible'); }, 6000);
    }

    function setPlayIcon(playing) {
      playBtn.innerHTML = playing ? ${JSON.stringify(iconPause())} : ${JSON.stringify(iconPlay())};
      playBtn.title = playing ? 'Pause' : 'Play';
      playBtn.setAttribute('aria-label', playBtn.title);
    }

    function gallery() {
      return galleries[galleryKind];
    }

    function mediaNoun(plural) {
      if (galleryKind === 'videos') return plural ? 'videos' : 'video';
      return plural ? 'photos' : 'photo';
    }

    function mediaThumbUrl(id) {
      return '/' + galleryKind + '/thumb?' + authQ() + '&id=' + encodeURIComponent(id);
    }

    function mediaFileUrl(id, download) {
      return '/' + galleryKind + '/file?' + authQ() + '&id=' + encodeURIComponent(id) + (download ? '&download=1' : '');
    }

    function showView(view) {
      document.body.setAttribute('data-view', view);
      document.querySelectorAll('.nav').forEach(function (el) {
        var current = el.getAttribute('data-view') === view;
        el.classList.toggle('active', current);
        if (current) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
      });
      if (view === 'photos' || view === 'videos') {
        if (galleryKind !== view) closeLightbox();
        galleryKind = view;
        document.getElementById('gallery-title').textContent = view === 'videos' ? 'Videos' : 'Photos';
        applyGalleryModeUi();
        loadGallery(false);
        return;
      }
      closeLightbox();
      if (view === 'documents') loadDocuments();
    }

    function photoDateKey(ms) {
      var d = new Date(ms);
      if (!isFinite(d.getTime()) || d.getTime() <= 0) return 'Unknown';
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function selectedPhotoIds() {
      return Array.from(document.querySelectorAll('.thumb-check:checked')).map(function (el) {
        return el.value;
      });
    }

    function updatePhotoActions() {
      var n = selectedPhotoIds().length;
      photoDownloadBtn.disabled = n === 0;
      photoRemoveBtn.disabled = n === 0;
    }

    function closeLightbox() {
      lightbox.classList.remove('open', 'video-mode');
      lightboxImg.removeAttribute('src');
      lightboxVideo.pause();
      lightboxVideo.removeAttribute('src');
      lightboxVideo.load();
    }

    function openLightbox(id) {
      if (galleryKind === 'videos') {
        lightbox.classList.add('video-mode');
        lightboxImg.removeAttribute('src');
        lightboxVideo.preload = 'metadata';
        lightboxVideo.src = mediaFileUrl(id, false);
        lightbox.classList.add('open');
        var playResult = lightboxVideo.play();
        if (playResult && playResult.catch) playResult.catch(function () {});
        return;
      }
      lightbox.classList.remove('video-mode');
      lightboxVideo.pause();
      lightboxVideo.removeAttribute('src');
      lightboxImg.src = mediaFileUrl(id, false);
      lightbox.classList.add('open');
    }

    function applyGalleryModeUi() {
      var mode = gallery().mode;
      photosContent.classList.toggle('camera-mode', mode === 'camera');
      document.getElementById('photos-tab-camera').classList.toggle('on', mode === 'camera');
      document.getElementById('photos-tab-gallery').classList.toggle('on', mode === 'gallery');
      document.getElementById('photos-tab-camera').setAttribute('aria-pressed', String(mode === 'camera'));
      document.getElementById('photos-tab-gallery').setAttribute('aria-pressed', String(mode === 'gallery'));
    }

    function setPhotosMode(mode) {
      var state = gallery();
      if (state.mode === 'gallery') state.lastAlbumId = state.albumId;
      state.mode = mode;
      state.albumId = mode === 'camera' ? 'camera' : state.lastAlbumId;
      applyGalleryModeUi();
      renderAlbums();
      loadPhotoAssets();
    }

    function renderAlbums() {
      var state = gallery();
      if (!state.albums.length) {
        albumListEl.innerHTML = '<div class="photos-empty">No albums</div>';
        return;
      }
      albumListEl.innerHTML = state.albums.map(function (album) {
        var cover = album.coverId
          ? '<img class="album-cover" src="' + mediaThumbUrl(album.coverId) + '" alt="" />'
          : '<div class="album-cover"></div>';
        return '<button type="button" class="album-item' + (album.id === state.albumId ? ' on' : '') + '" data-id="' + escapeHtml(album.id) + '">' +
          cover +
          '<div class="album-meta"><div class="album-title">' + escapeHtml(album.title) + '</div>' +
          '<div class="album-count">' + escapeHtml(String(album.count)) + '</div></div></button>';
      }).join('');
    }

    function groupPhotosByDate(assets) {
      var groups = [];
      var map = {};
      assets.forEach(function (asset) {
        var key = photoDateKey(asset.createdAt);
        if (!map[key]) {
          map[key] = { key: key, assets: [] };
          groups.push(map[key]);
        }
        map[key].assets.push(asset);
      });
      return groups;
    }

    function renderPhotoGrid() {
      var state = gallery();
      if (!state.assets.length) {
        photoGridEl.innerHTML = '<div class="photos-empty">No ' + mediaNoun(true) + ' on this phone yet.</div>';
        updatePhotoActions();
        return;
      }
      var html = '';
      groupPhotosByDate(state.assets).forEach(function (group) {
        html += '<div class="date-row"><input type="checkbox" class="date-check" aria-label="Select all from ' + escapeHtml(group.key) + '" data-date="' + escapeHtml(group.key) + '" /><span>' + escapeHtml(group.key) + '</span></div>';
        html += '<div class="thumbs" data-date="' + escapeHtml(group.key) + '">';
        group.assets.forEach(function (asset) {
          html += '<div class="thumb" tabindex="0" role="button" aria-label="Open ' + mediaNoun(false) + '" data-id="' + escapeHtml(asset.id) + '">';
          html += '<input type="checkbox" class="thumb-check" aria-label="Select ' + mediaNoun(false) + '" value="' + escapeHtml(asset.id) + '" />';
          html += '<img src="' + mediaThumbUrl(asset.id) + '" alt="" />';
          if (galleryKind === 'videos') {
            html += '<span class="thumb-play">' + formatTime(asset.duration) + '</span>';
          }
          html += '</div>';
        });
        html += '</div>';
      });
      photoGridEl.innerHTML = html;
      updatePhotoActions();
    }

    async function fetchAllPhotos(albumId) {
      var assets = [];
      var after = '';
      while (true) {
        var url = '/api/' + galleryKind + '?' + authQ() + '&albumId=' + encodeURIComponent(albumId);
        if (after) url += '&after=' + encodeURIComponent(after);
        var res = await fetch(url, { headers: headers });
        if (res.status === 403) {
          throw new Error('Allow Photos access on the phone, then refresh.');
        }
        if (!res.ok) throw new Error('Could not load ' + mediaNoun(true) + '.');
        var data = await res.json();
        assets = assets.concat(data.assets || []);
        if (!data.hasNextPage || !data.endCursor) break;
        after = data.endCursor;
        if (assets.length >= 2000) break;
      }
      return assets;
    }

    async function loadPhotoAssets() {
      photoGridEl.innerHTML = '<div class="photos-empty">Loading ' + mediaNoun(true) + '…</div>';
      updatePhotoActions();
      var state = gallery();
      try {
        state.assets = await fetchAllPhotos(state.albumId);
        renderPhotoGrid();
      } catch (error) {
        state.assets = [];
        photoGridEl.innerHTML = '<div class="photos-empty">' + escapeHtml(error.message || 'Could not load ' + mediaNoun(true) + '.') + '</div>';
        updatePhotoActions();
      }
    }

    async function loadGallery(force) {
      var state = gallery();
      if (state.loaded && !force) {
        applyGalleryModeUi();
        renderAlbums();
        renderPhotoGrid();
        return;
      }
      photoGridEl.innerHTML = '<div class="photos-empty">Loading ' + mediaNoun(true) + '…</div>';
      try {
        var res = await fetch('/api/' + galleryKind + '/albums?' + authQ(), { headers: headers });
        if (res.status === 403) {
          state.loaded = false;
          albumListEl.innerHTML = '';
          photoGridEl.innerHTML = '<div class="photos-empty">Allow Photos access on the phone, then refresh.</div>';
          updatePhotoActions();
          return;
        }
        if (!res.ok) throw new Error('Could not load albums.');
        var data = await res.json();
        state.albums = data.albums || [];
        state.loaded = true;
        if (state.mode === 'camera') {
          state.albumId = 'camera';
        } else if (!state.albums.some(function (album) { return album.id === state.albumId; })) {
          state.albumId = state.albums[0] ? state.albums[0].id : 'recents';
        }
        if (state.mode === 'gallery') state.lastAlbumId = state.albumId;
        applyGalleryModeUi();
        renderAlbums();
        await loadPhotoAssets();
        await loadDevice();
      } catch (error) {
        state.loaded = false;
        photoGridEl.innerHTML = '<div class="photos-empty">' + escapeHtml(error.message || 'Could not load ' + mediaNoun(true) + '.') + '</div>';
      }
    }

    function formatGb(bytes) {
      var gb = bytes / (1024 * 1024 * 1024);
      if (!isFinite(gb) || gb < 0) return '0 GB';
      return (gb >= 100 ? gb.toFixed(1) : gb.toFixed(2)) + ' GB';
    }

    async function loadDevice() {
      var res = await fetch('/api/device?' + authQ(), { headers: headers });
      if (res.status === 401) { kickOut(); return; }
      var info = await res.json();
      document.getElementById('device-name').textContent = info.name || 'iPhone';
      document.getElementById('device-os').textContent = info.os || '';
      document.getElementById('count-photos').textContent = String(info.counts && info.counts.photos || 0);
      document.getElementById('count-videos').textContent = String(info.counts && info.counts.videos || 0);
      document.getElementById('count-music').textContent = String(info.counts && info.counts.music || 0);
      document.getElementById('count-documents').textContent = String(info.counts && info.counts.documents || 0);
      var used = Number(info.usedBytes) || 0;
      var total = Number(info.totalBytes) || 0;
      var pct = total > 0 ? Math.min(100, (used / total) * 100) : 0;
      document.getElementById('storage-fill').style.width = pct + '%';
      document.getElementById('storage-label').textContent =
        formatGb(used) + ' of ' + formatGb(total) + ' used';
    }

    function isMp3File(file) {
      return /audio\\/(mpeg|mp3)/.test(file.type) || /\\.mp3$/i.test(file.name);
    }

    function escapeHtml(value) {
      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function formatSize(bytes) {
      if (!bytes) return '0 MB';
      return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    function formatTime(seconds) {
      if (!seconds || !isFinite(seconds) || seconds < 0) return '00:00';
      var total = Math.floor(seconds);
      var m = Math.floor(total / 60);
      var s = total % 60;
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    function fileUrl(filename, download) {
      var url = '/files/' + encodeURIComponent(filename) + '?' + authQ();
      return download ? url + '&download=1' : url;
    }

    function selectedNames() {
      return Array.from(document.querySelectorAll('.row-check:checked')).map(function (el) { return el.value; });
    }

    function updateSelection() {
      var names = selectedNames();
      downloadBtn.disabled = names.length === 0;
      removeBtn.disabled = names.length === 0;
      var all = document.querySelectorAll('.row-check');
      document.getElementById('select-all').checked = all.length > 0 && names.length === all.length;
    }

    function setProgress(visible, label, ratio) {
      progressWrap.classList.toggle('visible', visible);
      if (!visible) return;
      var pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
      progressLabel.textContent = label;
      progressFill.style.width = pct + '%';
    }

    function renderTracks() {
      var body = document.getElementById('tracks');
      var empty = document.getElementById('empty');
      if (!tracks.length) {
        body.innerHTML = '';
        empty.hidden = false;
        updateSelection();
        return;
      }
      empty.hidden = true;
      body.innerHTML = tracks.map(function (track, index) {
        var playing = index === currentIndex ? ' playing' : '';
        return '<tr class="track-row' + playing + '" data-index="' + index + '" tabindex="0">' +
          '<td class="check"><input class="row-check" type="checkbox" aria-label="Select ' + escapeHtml(track.title || track.filename) + '" value="' + escapeHtml(track.filename) + '" /></td>' +
          '<td class="name">' + escapeHtml(track.title || track.filename) + '</td>' +
          '<td class="extra">' + escapeHtml(track.artist || '—') + '</td>' +
          '<td>' + (track.duration ? formatTime(track.duration) : '') + '</td>' +
          '<td class="extra">' + escapeHtml(track.format || 'mp3') + '</td>' +
          '<td class="extra">' + formatSize(track.size) + '</td>' +
          '</tr>';
      }).join('');
      updateSelection();
    }

    function setNowPlaying() {
      var track = tracks[currentIndex];
      document.getElementById('now-title').textContent = track ? (track.title || track.filename) : 'Nothing Playing';
      document.getElementById('now-artist').textContent = track ? (track.artist || 'Unknown artist') : '';
      Array.from(document.querySelectorAll('.track-row')).forEach(function (row) {
        row.classList.toggle('playing', Number(row.getAttribute('data-index')) === currentIndex);
      });
    }

    function playIndex(index) {
      if (index < 0 || index >= tracks.length) return;
      currentIndex = index;
      audio.src = fileUrl(tracks[index].filename, false);
      audio.play();
      setPlayIcon(true);
      setNowPlaying();
    }

    async function loadTracks() {
      var res = await fetch('/api/tracks?' + authQ(), { headers: headers });
      if (res.status === 401) { kickOut(); return; }
      var data = await res.json();
      tracks = data.tracks || [];
      if (currentIndex >= tracks.length) currentIndex = tracks.length ? 0 : -1;
      renderTracks();
      setNowPlaying();
      await loadDevice();
    }

    function docUrl(filename, download) {
      return '/documents/file?' + authQ() + '&name=' + encodeURIComponent(filename) + (download ? '&download=1' : '');
    }

    function selectedDocNames() {
      return Array.from(document.querySelectorAll('.doc-check:checked')).map(function (el) { return el.value; });
    }

    function updateDocSelection() {
      var names = selectedDocNames();
      docDownloadBtn.disabled = names.length === 0;
      docRemoveBtn.disabled = names.length === 0;
      var all = document.querySelectorAll('.doc-check');
      document.getElementById('doc-select-all').checked = all.length > 0 && names.length === all.length;
    }

    function fileExt(name) {
      var i = String(name).lastIndexOf('.');
      return i > 0 ? String(name).slice(i + 1).toLowerCase() : '';
    }

    function renderDocuments() {
      var body = document.getElementById('doc-rows');
      var empty = document.getElementById('doc-empty');
      if (!documents.length) {
        body.innerHTML = '';
        empty.hidden = false;
        updateDocSelection();
        return;
      }
      empty.hidden = true;
      body.innerHTML = documents.map(function (file) {
        return '<tr>' +
          '<td class="check"><input class="doc-check" type="checkbox" aria-label="Select ' + escapeHtml(file.filename) + '" value="' + escapeHtml(file.filename) + '" /></td>' +
          '<td class="name">' + escapeHtml(file.filename) + '</td>' +
          '<td class="extra">' + escapeHtml(fileExt(file.filename) || 'file') + '</td>' +
          '<td>' + formatSize(file.size) + '</td>' +
          '</tr>';
      }).join('');
      updateDocSelection();
    }

    async function loadDocuments() {
      var res = await fetch('/api/documents?' + authQ(), { headers: headers });
      if (res.status === 401) { kickOut(); return; }
      if (!res.ok) {
        documents = [];
        renderDocuments();
        return;
      }
      var data = await res.json();
      documents = data.files || [];
      renderDocuments();
    }

    function uploadFile(path, file, onProgress) {
      return new Promise(function (resolve, reject) {
        var xhr = new XMLHttpRequest();
        var url = path + '?' + authQ() + '&filename=' + encodeURIComponent(file.name);
        xhr.open('POST', url);
        xhr.setRequestHeader('X-Pin', pin);
        xhr.setRequestHeader('X-Access', access);
        xhr.setRequestHeader('Content-Type', 'application/octet-stream');
        xhr.upload.onprogress = function (event) {
          if (event.lengthComputable) onProgress(event.loaded / event.total);
        };
        xhr.onload = function () {
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else reject(new Error('Upload failed (' + xhr.status + ')'));
        };
        xhr.onerror = function () { reject(new Error('Upload failed')); };
        xhr.send(file);
      });
    }

    function splitUploadFiles(files, kind) {
      var musicFiles = [];
      var docFiles = [];
      Array.from(files || []).forEach(function (file) {
        if (kind === 'documents') docFiles.push(file);
        else if (kind === 'music') {
          if (isMp3File(file)) musicFiles.push(file);
        } else if (isMp3File(file)) musicFiles.push(file);
        else docFiles.push(file);
      });
      return { musicFiles: musicFiles, docFiles: docFiles };
    }

    async function startUpload(files, kind) {
      var split = splitUploadFiles(files, kind || 'auto');
      var queue = split.musicFiles.map(function (file) {
        return { file: file, path: '/upload' };
      }).concat(split.docFiles.map(function (file) {
        return { file: file, path: '/documents/upload' };
      }));
      if (!queue.length) {
        notify(kind === 'music' ? 'Choose MP3 files.' : 'Drop MP3s or other files to transfer.');
        return;
      }
      uploadButton.disabled = true;
      docUploadButton.disabled = true;
      setProgress(true, 'Starting upload…', 0);
      var uploaded = 0;
      try {
        for (var i = 0; i < queue.length; i++) {
          await uploadFile(queue[i].path, queue[i].file, function (fileRatio) {
            setProgress(true, 'Uploading ' + (i + 1) + ' of ' + queue.length + ': ' + queue[i].file.name, (i + fileRatio) / queue.length);
          });
          uploaded += 1;
          setProgress(true, 'Uploaded ' + (i + 1) + ' of ' + queue.length, (i + 1) / queue.length);
        }
        var parts = [];
        if (split.musicFiles.length) parts.push(split.musicFiles.length === 1 ? '1 MP3' : split.musicFiles.length + ' MP3s');
        if (split.docFiles.length) parts.push(split.docFiles.length === 1 ? '1 file' : split.docFiles.length + ' files');
        notify('Upload complete. ' + parts.join(' and ') + ' saved on the phone.');
        fileInput.value = '';
        homeFileInput.value = '';
        docFileInput.value = '';
        await loadTracks();
        await loadDocuments();
        await loadDevice();
      } catch (error) {
        notify(error.message || 'Upload failed');
      } finally {
        try {
          await fetch('/api/upload-batch-complete?' + authQ() + '&fail=' + (queue.length - uploaded), {
            method: 'POST',
            headers: headers
          });
        } catch (e) {}
        uploadButton.disabled = false;
        docUploadButton.disabled = false;
        setProgress(false, '', 0);
      }
    }

    uploadButton.addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function () {
      startUpload(Array.from(fileInput.files || []), 'music');
    });
    docUploadButton.addEventListener('click', function () { docFileInput.click(); });
    docFileInput.addEventListener('change', function () {
      startUpload(Array.from(docFileInput.files || []), 'documents');
    });
    document.getElementById('refresh').addEventListener('click', function () { loadTracks(); });
    document.getElementById('doc-refresh').addEventListener('click', function () { loadDocuments(); });
    homeFileInput.addEventListener('change', function () {
      startUpload(Array.from(homeFileInput.files || []), 'auto');
    });
    document.getElementById('photo-refresh').addEventListener('click', function () { loadGallery(true); });
    document.getElementById('photos-tab-camera').addEventListener('click', function () { setPhotosMode('camera'); });
    document.getElementById('photos-tab-gallery').addEventListener('click', function () { setPhotosMode('gallery'); });
    albumListEl.addEventListener('click', function (event) {
      var item = event.target.closest('.album-item');
      if (!item) return;
      var state = gallery();
      state.albumId = item.getAttribute('data-id');
      state.lastAlbumId = state.albumId;
      renderAlbums();
      loadPhotoAssets();
    });
    photoGridEl.addEventListener('change', function (event) {
      var target = event.target;
      if (target.classList.contains('date-check')) {
        var date = target.getAttribute('data-date');
        photoGridEl.querySelectorAll('.thumbs[data-date="' + date + '"] .thumb-check').forEach(function (el) {
          el.checked = target.checked;
        });
      }
      if (target.classList.contains('thumb-check')) {
        var thumbs = target.closest('.thumbs');
        var dateCheck = photoGridEl.querySelector('.date-check[data-date="' + thumbs.getAttribute('data-date') + '"]');
        var boxes = thumbs.querySelectorAll('.thumb-check');
        dateCheck.checked = boxes.length > 0 && Array.from(boxes).every(function (el) { return el.checked; });
      }
      updatePhotoActions();
    });
    photoGridEl.addEventListener('click', function (event) {
      if (event.target.closest('input')) return;
      var thumb = event.target.closest('.thumb');
      if (!thumb) return;
      openLightbox(thumb.getAttribute('data-id'));
    });
    document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) closeLightbox();
    });
    photoDownloadBtn.addEventListener('click', function () {
      selectedPhotoIds().forEach(function (id, i) {
        setTimeout(function () {
          var link = document.createElement('a');
          link.href = mediaFileUrl(id, true);
          link.download = galleryKind === 'videos' ? 'video.mp4' : 'photo.jpg';
          document.body.appendChild(link);
          link.click();
          link.remove();
        }, i * 350);
      });
    });
    photoRemoveBtn.addEventListener('click', async function () {
      var ids = selectedPhotoIds();
      if (!ids.length) return;
      var noun = mediaNoun(ids.length !== 1);
      if (!confirm('Delete ' + ids.length + ' selected ' + noun + ' from the phone gallery? Confirm the deletion on the phone if iOS asks.')) return;
      var res = await fetch('/api/' + galleryKind + '/delete?' + authQ(), {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
        body: JSON.stringify({ ids: ids })
      });
      if (!res.ok) {
        notify(res.status === 403
          ? 'Allow Photos access on the phone, then try again.'
          : 'Could not delete ' + noun + '. Keep the app open and confirm on the phone.');
        return;
      }
      var data = {};
      try { data = await res.json(); } catch (e) {}
      if (!data.ok) {
        notify('Deletion was cancelled on the phone.');
      }
      closeLightbox();
      await loadGallery(true);
    });
    var quitModal = document.getElementById('quit-modal');
    function closeQuit() { quitModal.classList.remove('open'); }
    document.querySelectorAll('.power-btn').forEach(function (el) {
      el.addEventListener('click', function () {
        quitModal.classList.add('open');
        document.getElementById('quit-cancel').focus();
      });
    });
    document.getElementById('quit-cancel').addEventListener('click', closeQuit);
    quitModal.addEventListener('click', function (event) {
      if (event.target === quitModal) closeQuit();
    });
    document.getElementById('quit-confirm').addEventListener('click', async function () {
      try {
        await fetch('/api/disconnect?' + authQ(), { method: 'POST', headers: headers });
      } catch (e) {}
      closeQuit();
      kickOut('Disconnected', 'Reload this page to connect again.');
      try { window.close(); } catch (e) {}
    });
    document.getElementById('copy-link').addEventListener('click', async function () {
      try {
        await navigator.clipboard.writeText(location.href);
        notify('Link copied');
      } catch (e) {
        // Browsers only offer the clipboard API on HTTPS, and this page is plain HTTP on the LAN.
        var field = document.createElement('textarea');
        field.value = location.href;
        document.body.appendChild(field);
        field.select();
        var copied = document.execCommand('copy');
        field.remove();
        notify(copied ? 'Link copied' : 'Copy this link: ' + location.href);
      }
    });
    document.querySelectorAll('.nav[data-view], .cat').forEach(function (el) {
      el.addEventListener('click', function () {
        showView(el.getAttribute('data-view'));
      });
    });
    var aboutModal = document.getElementById('about-modal');
    function closeAbout() { aboutModal.classList.remove('open'); }
    document.getElementById('about-btn').addEventListener('click', function () {
      aboutModal.classList.add('open');
      document.getElementById('about-close').focus();
    });
    document.getElementById('about-close').addEventListener('click', closeAbout);
    aboutModal.addEventListener('click', function (event) {
      if (event.target === aboutModal) closeAbout();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeLightbox();
        closeQuit();
        closeAbout();
      }
      // Rows and thumbnails open with Return, like a click.
      if (event.key === 'Enter' && event.target.matches('.track-row, .thumb')) event.target.click();
    });
    var dropzone = document.getElementById('dropzone');
    dropzone.addEventListener('click', function () { homeFileInput.click(); });
    ['dragenter', 'dragover'].forEach(function (name) {
      dropzone.addEventListener(name, function (event) {
        event.preventDefault();
        dropzone.classList.add('drag');
      });
    });
    ['dragleave', 'drop'].forEach(function (name) {
      dropzone.addEventListener(name, function (event) {
        event.preventDefault();
        dropzone.classList.remove('drag');
      });
    });
    dropzone.addEventListener('drop', function (event) {
      var files = Array.from((event.dataTransfer && event.dataTransfer.files) || []);
      startUpload(files, 'auto');
    });
    document.getElementById('select-all').addEventListener('change', function (event) {
      var checked = event.target.checked;
      document.querySelectorAll('.row-check').forEach(function (el) { el.checked = checked; });
      updateSelection();
    });
    document.getElementById('tracks').addEventListener('change', function (event) {
      if (event.target.classList.contains('row-check')) updateSelection();
    });
    document.getElementById('tracks').addEventListener('click', function (event) {
      if (event.target.classList.contains('row-check')) return;
      var row = event.target.closest('.track-row');
      if (!row) return;
      playIndex(Number(row.getAttribute('data-index')));
    });
    document.getElementById('doc-select-all').addEventListener('change', function (event) {
      var checked = event.target.checked;
      document.querySelectorAll('.doc-check').forEach(function (el) { el.checked = checked; });
      updateDocSelection();
    });
    document.getElementById('doc-rows').addEventListener('change', function (event) {
      if (event.target.classList.contains('doc-check')) updateDocSelection();
    });
    docDownloadBtn.addEventListener('click', function () {
      selectedDocNames().forEach(function (name) {
        var link = document.createElement('a');
        link.href = docUrl(name, true);
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
      });
    });
    docRemoveBtn.addEventListener('click', async function () {
      var names = selectedDocNames();
      if (!names.length) return;
      if (!confirm('Delete ' + names.length + ' selected ' + (names.length === 1 ? 'file' : 'files') + ' from the phone?')) return;
      var res = await deleteWithGrant('/api/documents/delete', names);
      var data = {};
      try { data = await res.json(); } catch (e) {}
      if (!res.ok || !data.ok) {
        notify('Could not delete files.');
        return;
      }
      await loadDocuments();
      await loadDevice();
    });
    downloadBtn.addEventListener('click', function () {
      selectedNames().forEach(function (name) {
        var link = document.createElement('a');
        link.href = fileUrl(name, true);
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
      });
    });
    removeBtn.addEventListener('click', async function () {
      var names = selectedNames();
      if (!names.length) return;
      if (!confirm('Delete ' + names.length + ' selected ' + (names.length === 1 ? 'track' : 'tracks') + ' from the phone?')) return;
      var res = await deleteWithGrant('/api/delete', names);
      var data = {};
      try { data = await res.json(); } catch (e) {}
      if (!res.ok || !data.ok) {
        notify('Could not delete tracks.');
        return;
      }
      if (currentIndex >= 0 && names.indexOf(tracks[currentIndex].filename) !== -1) {
        audio.pause();
        audio.removeAttribute('src');
        currentIndex = -1;
        setPlayIcon(false);
      }
      await loadTracks();
    });
    playBtn.addEventListener('click', function () {
      if (currentIndex < 0 && tracks.length) {
        playIndex(0);
        return;
      }
      if (audio.paused) {
        audio.play();
        setPlayIcon(true);
      } else {
        audio.pause();
        setPlayIcon(false);
      }
    });
    document.getElementById('prev').addEventListener('click', function () {
      if (!tracks.length) return;
      playIndex((currentIndex - 1 + tracks.length) % tracks.length);
    });
    document.getElementById('next').addEventListener('click', function () {
      if (!tracks.length) return;
      playIndex((currentIndex + 1) % tracks.length);
    });
    loopBtn.addEventListener('click', function () {
      looping = !looping;
      audio.loop = looping;
      loopBtn.setAttribute('aria-pressed', String(looping));
    });
    document.getElementById('volume').addEventListener('input', function (event) {
      audio.volume = Number(event.target.value);
    });
    audio.addEventListener('timeupdate', function () {
      document.getElementById('time').textContent = formatTime(audio.currentTime) + ' / ' + formatTime(audio.duration);
    });
    audio.addEventListener('ended', function () {
      if (looping || !tracks.length) return;
      playIndex((currentIndex + 1) % tracks.length);
    });
    loadTracks();
    loadDevice();
    heartbeatTimer = setInterval(heartbeat, 1000);
    heartbeat();
  </script>
</body>
</html>`;
}

function iconHome(): string {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg>`;
}
function iconLink(): string {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.07 0l1.41-1.41a5 5 0 0 0-7.07-7.07L10 5.93"/><path d="M14 11a5 5 0 0 0-7.07 0L5.5 12.41a5 5 0 0 0 7.07 7.07L14 18.07"/></svg>`;
}
function iconImage(): string {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 16-5-5-9 9"/></svg>`;
}
function iconVideo(): string {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/></svg>`;
}
function iconMusic(): string {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M9 18V6l12-2v12"/><circle cx="7" cy="18" r="3"/><circle cx="19" cy="16" r="3"/></svg>`;
}
function iconDoc(): string {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v6h6"/></svg>`;
}
function iconUpload(size = 16): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 19V6"/><path d="m7 10 5-5 5 5"/></svg>`;
}
function iconDownload(): string {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v8"/><path d="m8.5 12.5 3.5 3.5 3.5-3.5"/></svg>`;
}
function iconRefresh(): string {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 5v5h-5"/></svg>`;
}
function iconTrash(): string {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M7 7l1 13h8l1-13"/></svg>`;
}
function iconPower(): string {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v8"/><path d="M7 6.5a7 7 0 1 0 10 0"/></svg>`;
}
function iconPrev(): string {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h2v14H6zM18 5v14L9 12z"/></svg>`;
}
function iconNext(): string {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M16 5h2v14h-2zM6 5v14l9-7z"/></svg>`;
}
function iconPlay(): string {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l12-7z"/></svg>`;
}
function iconPause(): string {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>`;
}
function iconVolume(): string {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9.5a4 4 0 0 1 0 5"/></svg>`;
}
function iconRepeat(): string {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`;
}
