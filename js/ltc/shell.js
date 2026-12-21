'use strict';

document.querySelector('#deck').insertAdjacentHTML('beforebegin', `
  <header class="toolbar">
    <a class="brand" href="#1" aria-label="First slide">LTC <span>C/C++</span></a>
    <div class="tools">
      <a id="languageToggle" class="library-link" href="?lang=en" lang="en" hreflang="en" aria-label="Switch to English" title="Switch to English">EN</a>
      <a class="library-link" href="ltc.html" title="Chọn bài thuyết trình" aria-label="Chọn bài thuyết trình">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
          <path d="m3 10 9-7 9 7v11h-6v-7H9v7H3Z"/>
        </svg>
      </a>
      <button id="remoteBtn" type="button" title="Điều khiển từ xa" aria-label="Điều khiển từ xa">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="6" y="2" width="12" height="20" rx="2"/>
          <path d="M10 18h4"/>
        </svg>
      </button>
      <button id="laserBtn" title="Laser pointer (L)" aria-pressed="false" aria-label="Laser pointer (L)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="3"/>
          <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>
        </svg>
      </button>
      <button id="penBtn" aria-keyshortcuts="P" title="Pen (P)" aria-pressed="false" aria-label="Pen (P)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m4 16-1 5 5-1L20 8l-4-4L4 16Zm10-10 4 4M4 16l4 4"/>
        </svg>
      </button>
      <button id="clearInkBtn" title="Clear drawing on this slide" aria-label="Clear drawing on this slide">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m3 14 9-10a2 2 0 0 1 3 0l6 6a2 2 0 0 1 0 3l-7 8H9l-6-6a1 1 0 0 1 0-1Zm4-4 10 9M14 21h8"/>
        </svg>
      </button>
      <button id="overviewBtn" title="Slide overview (O)" aria-label="Slide overview (O)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1"/>
          <rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/>
          <rect x="14" y="14" width="7" height="7" rx="1"/>
        </svg>
      </button>
      <button id="notesBtn" title="Speaker notes (N)" aria-pressed="false" aria-label="Speaker notes (N)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 3h16v14l-5 4H4V3Zm11 18v-5h5M8 7h8M8 11h8M8 15h3"/>
        </svg>
      </button>
      <button id="fullBtn" title="Fullscreen (F)" aria-label="Fullscreen (F)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>
        </svg>
      </button>
    </div>
  </header>
`);
document.body.insertAdjacentHTML('beforeend', `
  <aside id="notesPanel" hidden aria-label="Speaker notes">
    <div class="notes-header">
      <strong>Speaker notes</strong>
      <span id="slideTime"></span>
      <button id="closeNotes" aria-label="Close notes">×</button>
    </div>
    <p id="noteText"></p>
  </aside>
  <div id="overview" hidden role="dialog" aria-modal="true" aria-label="Slide overview">
    <div class="overview-head">
      <h2>Slide overview</h2>
      <button id="closeOverview">Close ×</button>
    </div>
    <div id="overviewGrid"></div>
  </div>
  <footer class="controls">
    <span id="sectionLabel"></span>
    <div>
      <button id="prevBtn" aria-label="Previous slide">←</button>
      <span id="counter" aria-live="polite"></span>
      <button id="nextBtn" aria-label="Next slide">→</button>
    </div>
    <span class="keyboard-hint">← → navigate <span>·</span> N notes <span>·</span> F fullscreen</span>
  </footer>
  <div class="progress" aria-hidden="true">
    <div id="progressFill"></div>
  </div>
  <canvas id="annotationCanvas" aria-label="Slide annotations"></canvas>
  <div id="laserPointer" hidden aria-hidden="true"></div>
  <dialog id="remoteDialog" class="remote-login-dialog">
    <button id="remoteClose" aria-label="Đóng">×</button>
    <div id="remoteInternal" hidden>
      <h2>Điều khiển từ xa</h2>
      <div id="remoteSetup">
        <label for="databaseUrl">Firebase Database URL</label>
        <input id="databaseUrl" type="url">
        <button id="remoteStart">Kết nối lại</button>
      </div>
      <div id="remoteConnection" hidden>
        <label for="remoteLink">Liên kết dùng trên điện thoại hoặc máy tính</label>
        <input id="remoteLink" readonly>
        <button id="remoteCopy">Sao chép liên kết</button>
        <a id="remoteOpen" target="_blank" rel="noopener">Mở điều khiển trên máy tính</a>
        <button id="remoteStop">Ngắt kết nối</button>
      </div>
      <p id="remoteStatus" role="status"></p>
    </div>
  </dialog>
`);
