/*!
 * source-shot.js —— 课件原页截图灯箱
 * ---------------------------------------------------------------------------
 * 目的：让"出处"不只是一行文字。页面上任何带 data-shot 的元素，
 *       点一下就会把课件那一页的原图铺满屏幕，可以 1:1 放大核对。
 *
 * 用法（不需要写 JS，只在 HTML 上加属性）：
 *   <a class="src-link" href="#"
 *      data-shot="fig/course/w03-p122.png"
 *      data-shotcap="W03 课件 P122 · d′ 的计算">课件原页 P122</a>
 *
 *   <button class="shot-card" type="button"
 *           data-shot="fig/course/w03-p115.png"
 *           data-shotcap="W03 课件 P115 · 四种结果">
 *     <img class="shot-card__thumb" src="..." alt="" loading="lazy">
 *     <span class="shot-card__cap">…</span>
 *   </button>
 *
 * 行为：Esc 关闭、点背景关闭、按钮切换原始尺寸、关闭后焦点回到触发元素。
 *      灯箱节点在首次点开时才创建，不在 HTML 里预先占位。
 * ---------------------------------------------------------------------------
 */
(function (global, doc) {
  'use strict';

  var box = null;
  var imgEl = null;
  var capEl = null;
  var lastTrigger = null;

  function build() {
    box = doc.createElement('div');
    box.className = 'src-zoom';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', '课件原页截图');
    box.innerHTML =
      '<div class="src-zoom__bar">' +
        '<span class="src-zoom__cap"></span>' +
        '<span class="src-zoom__acts">' +
          '<button class="src-zoom__btn" type="button" data-act="actual">1:1 原始尺寸</button>' +
          '<button class="src-zoom__btn" type="button" data-act="close">关闭 Esc</button>' +
        '</span>' +
      '</div>' +
      '<img class="src-zoom__img" alt="">';
    doc.body.appendChild(box);
    imgEl = box.querySelector('.src-zoom__img');
    capEl = box.querySelector('.src-zoom__cap');

    box.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (btn) {
        var act = btn.getAttribute('data-act');
        if (act === 'close') { close(); return; }
        if (act === 'actual') {
          box.classList.toggle('is-actual');
          btn.textContent = box.classList.contains('is-actual') ? '适应屏幕' : '1:1 原始尺寸';
          return;
        }
      }
      if (e.target === box) { close(); }
    });

    doc.addEventListener('keydown', function (e) {
      if (!box || !box.classList.contains('is-open')) { return; }
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
  }

  function open(src, cap, trigger) {
    if (!src) { return; }
    if (!box) { build(); }
    lastTrigger = trigger || null;
    imgEl.src = src;
    imgEl.alt = cap || '课件原页截图';
    capEl.textContent = cap || '';
    box.classList.remove('is-actual');
    var btn = box.querySelector('[data-act="actual"]');
    if (btn) { btn.textContent = '1:1 原始尺寸'; }
    box.classList.add('is-open');
    doc.body.style.overflow = 'hidden';
    var closeBtn = box.querySelector('[data-act="close"]');
    if (closeBtn) { setTimeout(function () { closeBtn.focus(); }, 30); }
  }

  function close() {
    if (!box) { return; }
    box.classList.remove('is-open');
    box.classList.remove('is-actual');
    doc.body.style.overflow = '';
    if (lastTrigger && lastTrigger.focus) { lastTrigger.focus(); }
  }

  doc.addEventListener('click', function (e) {
    var el = e.target.closest('[data-shot]');
    if (!el) { return; }
    e.preventDefault();
    open(el.getAttribute('data-shot'), el.getAttribute('data-shotcap'), el);
  });

  global.SourceShot = { open: open, close: close };
})(window, document);
