/* T-Lab Film: local-only content manager for a single-device first release. */
(function () {
  'use strict';

  const KEY = 'tees-lab-content-settings-v1';
  const defaults = { priceVnd: 25000, dailyExportLimit: 0, films: {} };

  function readSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      return { ...defaults, ...(saved && typeof saved === 'object' ? saved : {}), films: saved?.films || {} };
    } catch (_) {
      return { ...defaults, films: {} };
    }
  }

  function writeSettings(next) {
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  function apply(films) {
    const settings = readSettings();
    films.forEach((film) => {
      const patch = settings.films[film.id];
      if (!patch) return;
      if (typeof patch.name === 'string' && patch.name.trim()) film.name = patch.name.trim();
      if (typeof patch.subtitle === 'string' && patch.subtitle.trim()) film.subtitle = patch.subtitle.trim();
      if (Number.isFinite(Number(patch.iso)) && Number(patch.iso) >= 25 && Number(patch.iso) <= 12800) film.iso = Math.round(Number(patch.iso));
    });
  }

  function safeNumber(value, fallback, min, max) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(min, Math.min(max, Math.round(number))) : fallback;
  }

  function addStyles() {
    if (document.getElementById('contentManagerStyles')) return;
    const style = document.createElement('style');
    style.id = 'contentManagerStyles';
    style.textContent = `
      .content-manager-sheet { max-width: 520px; }
      .content-manager-copy { color:#a1aab8; font-size:11px; line-height:1.45; margin:2px 0 10px; }
      .content-manager-field { display:block; margin:9px 0; color:#cbd5e1; font-size:11px; font-weight:700; }
      .content-manager-field input, .content-manager-field select { width:100%; margin-top:4px; border:1px solid #2d3542; border-radius:8px; background:#0a0d13; color:#f3f4f6; padding:9px; font:12px var(--sans); }
      .content-manager-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
      .content-manager-rule { border:0; border-top:1px solid #29303c; margin:14px 0; }
      .content-manager-note { color:#6ee7b7; font:10px var(--mono); margin-top:8px; }
      .content-manager-actions { display:flex; gap:8px; margin-top:14px; }
      .content-manager-actions button { flex:1; }
    `;
    document.head.appendChild(style);
  }

  function makeSheet(films) {
    if (document.getElementById('contentManagerBackdrop')) return;
    const backdrop = document.createElement('div');
    backdrop.className = 'sheet-backdrop';
    backdrop.id = 'contentManagerBackdrop';
    backdrop.innerHTML = `
      <div class="sheet-card content-manager-sheet" role="dialog" aria-modal="true" aria-labelledby="contentManagerTitle">
        <div class="sheet-head"><span id="contentManagerTitle">⚙ Quản lý nội dung</span><button class="btn-pill btn-ghost" id="btnCloseContentManager" type="button" style="height:26px">✕</button></div>
        <p class="content-manager-copy">Các thay đổi chỉ lưu trong trình duyệt này. Bản đầu vẫn miễn phí; phần giá và định mức giúp bạn chuẩn bị cho giai đoạn sau.</p>
        <div class="content-manager-grid">
          <label class="content-manager-field">Giá tham khảo (VNĐ)<input id="contentPriceVnd" inputmode="numeric" type="number" min="0" step="1000"></label>
          <label class="content-manager-field">Giới hạn xuất/ngày (0 = không giới hạn)<input id="contentDailyLimit" inputmode="numeric" type="number" min="0" step="1"></label>
        </div>
        <hr class="content-manager-rule">
        <label class="content-manager-field">Chất film cần sửa<select id="contentFilmSelect"></select></label>
        <label class="content-manager-field">Tên hiển thị<input id="contentFilmName" maxlength="60"></label>
        <div class="content-manager-grid">
          <label class="content-manager-field">ISO<input id="contentFilmIso" inputmode="numeric" type="number" min="25" max="12800" step="1"></label>
          <label class="content-manager-field">Mô tả ngắn<input id="contentFilmSubtitle" maxlength="100"></label>
        </div>
        <p class="content-manager-note">✓ Lưu xong app sẽ tải lại để hiển thị đúng danh mục mới.</p>
        <div class="content-manager-actions"><button class="btn-pill btn-ghost" id="btnResetContentManager" type="button">Đặt lại</button><button class="btn-pill btn-brass" id="btnSaveContentManager" type="button">Lưu thay đổi</button></div>
      </div>`;
    document.querySelector('.app-shell')?.appendChild(backdrop);

    const select = backdrop.querySelector('#contentFilmSelect');
    films.forEach((film) => {
      const option = document.createElement('option');
      option.value = film.id;
      option.textContent = `${film.brandLabel} · ${film.name}`;
      select.appendChild(option);
    });

    const close = () => backdrop.classList.remove('open');
    const currentFilm = () => films.find((film) => film.id === select.value) || films[0];
    const fillFilm = () => {
      const film = currentFilm();
      const patch = readSettings().films[film.id] || {};
      backdrop.querySelector('#contentFilmName').value = patch.name ?? film.name;
      backdrop.querySelector('#contentFilmIso').value = patch.iso ?? film.iso;
      backdrop.querySelector('#contentFilmSubtitle').value = patch.subtitle ?? film.subtitle ?? '';
    };
    const open = () => {
      const settings = readSettings();
      backdrop.querySelector('#contentPriceVnd').value = settings.priceVnd;
      backdrop.querySelector('#contentDailyLimit').value = settings.dailyExportLimit;
      fillFilm();
      backdrop.classList.add('open');
      backdrop.querySelector('#contentPriceVnd').focus();
    };

    backdrop.querySelector('#btnCloseContentManager').addEventListener('click', close);
    backdrop.addEventListener('click', (event) => { if (event.target === backdrop) close(); });
    select.addEventListener('change', fillFilm);
    backdrop.querySelector('#btnResetContentManager').addEventListener('click', () => {
      if (!confirm('Đặt lại giá, định mức và mọi sửa đổi chất film trên thiết bị này?')) return;
      localStorage.removeItem(KEY);
      location.reload();
    });
    backdrop.querySelector('#btnSaveContentManager').addEventListener('click', () => {
      const settings = readSettings();
      const film = currentFilm();
      settings.priceVnd = safeNumber(backdrop.querySelector('#contentPriceVnd').value, defaults.priceVnd, 0, 1000000000);
      settings.dailyExportLimit = safeNumber(backdrop.querySelector('#contentDailyLimit').value, 0, 0, 100000);
      settings.films[film.id] = {
        name: backdrop.querySelector('#contentFilmName').value.trim(),
        iso: safeNumber(backdrop.querySelector('#contentFilmIso').value, film.iso, 25, 12800),
        subtitle: backdrop.querySelector('#contentFilmSubtitle').value.trim()
      };
      writeSettings(settings);
      location.reload();
    });
    return { open };
  }

  function boot() {
    const app = window.__TEES_LAB;
    if (!app?.FILM_STOCKS || document.getElementById('btnManageContent')) return;
    addStyles();
    const manager = makeSheet(app.FILM_STOCKS);
    const menu = document.getElementById('labMenuPopover');
    if (!menu || !manager) return;
    const button = document.createElement('button');
    button.className = 'topbar-menu-item';
    button.id = 'btnManageContent';
    button.type = 'button';
    button.innerHTML = '<span>⚙</span><span>Quản lý nội dung</span>';
    button.addEventListener('click', () => {
      menu.classList.remove('open');
      document.getElementById('btnLabMenu')?.setAttribute('aria-expanded', 'false');
      manager.open();
    });
    menu.appendChild(button);
  }

  window.TLabContentManager = { apply };
  document.addEventListener('DOMContentLoaded', () => {
    const timer = window.setInterval(() => {
      if (window.__TEES_LAB) { window.clearInterval(timer); boot(); }
    }, 80);
  });
})();
