/* YubeiRack 高清产品图查看器 — 点击任意 [data-zoom] 图片打开原图，
   支持缩放（滚轮/按钮/双击）、拖拽平移、上一张/下一张、下载原图、ESC 关闭。 */
(function () {
  if (window.__HDV_READY__) return;
  window.__HDV_READY__ = true;

  var css = [
    '.hdv{position:fixed;inset:0;z-index:99999;display:none;background:rgba(4,16,36,.95);backdrop-filter:blur(8px);flex-direction:column;color:#fff;font-family:inherit}',
    '.hdv.on{display:flex}',
    '.hdv-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 18px;background:rgba(6,26,54,.92);border-bottom:1px solid rgba(255,255,255,.14);min-height:62px}',
    '.hdv-title{font-size:15px;font-weight:700;color:#fff;line-height:1.35;min-width:180px;flex:1}',
    '.hdv-title small{display:block;font-size:12px;font-weight:400;color:#9dc8e8;margin-top:2px;font-family:ui-monospace,Menlo,Consolas,monospace;word-break:break-all}',
    '.hdv-ctl{display:flex;align-items:center;gap:6px}',
    '.hdv-btn{appearance:none;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;border-radius:8px;min-width:36px;height:36px;padding:0 10px;font-size:14px;font-weight:700;cursor:pointer;transition:.15s;display:inline-flex;align-items:center;justify-content:center;gap:5px;text-decoration:none;white-space:nowrap}',
    '.hdv-btn:hover{background:rgba(30,155,216,.35);border-color:#58c8ff}',
    '.hdv-btn.big{background:#E80012;border-color:#E80012}',
    '.hdv-btn.big:hover{background:#C40010}',
    '.hdv-pct{min-width:54px;text-align:center;font-size:12.5px;color:#bfe6ff;font-family:ui-monospace,Menlo,Consolas,monospace}',
    '.hdv-stage{position:relative;flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:14px 66px;cursor:zoom-in;touch-action:none}',
    '.hdv-stage.pan{cursor:grab}',
    '.hdv-stage.dragging{cursor:grabbing}',
    '.hdv-canvas{background:#fff;border-radius:10px;box-shadow:0 24px 70px rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;max-width:94vw;max-height:100%;overflow:visible;transform-origin:center center;will-change:transform}',
    '.hdv-canvas img{display:block;max-width:92vw;max-height:calc(100vh - 160px);width:auto;height:auto;object-fit:contain;border-radius:10px;user-select:none;-webkit-user-drag:none}',
    '.hdv-nav{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:64px;border-radius:10px;border:1px solid rgba(255,255,255,.22);background:rgba(6,26,54,.78);color:#fff;font-size:26px;font-weight:300;cursor:pointer;display:grid;place-items:center;transition:.15s;z-index:3}',
    '.hdv-nav:hover{background:rgba(30,155,216,.55);border-color:#58c8ff}',
    '.hdv-nav.prev{left:10px}',
    '.hdv-nav.next{right:10px}',
    '.hdv-nav:disabled{opacity:.25;cursor:default}',
    '.hdv-load{position:absolute;padding:14px 20px;border-radius:10px;background:rgba(6,26,54,.9);font-size:13.5px;color:#bfe6ff;display:none}',
    '.hdv-foot{padding:9px 18px;background:rgba(6,26,54,.9);border-top:1px solid rgba(255,255,255,.12);font-size:12px;color:#9dc8e8;display:flex;justify-content:center;gap:18px;flex-wrap:wrap;text-align:center}',
    '.hdv-foot b{color:#fff;font-weight:600}',
    '[data-zoom]{cursor:zoom-in}',
    '.thumb{transition:border-color .15s,box-shadow .15s,transform .15s}',
    '.thumb:hover{border-color:#1E9BD8;box-shadow:0 0 0 2px rgba(30,155,216,.28);transform:scale(1.03)}',
    '.gcard .gzoom{position:relative;display:block}',
    '.gcard .gzoom::after{content:"点击看高清大图";position:absolute;right:10px;bottom:10px;background:rgba(6,26,54,.82);color:#fff;font-size:11px;padding:4px 9px;border-radius:6px;opacity:0;transition:.15s;pointer-events:none}',
    '.gcard .gzoom:hover::after{opacity:1}',
    '@media(max-width:700px){.hdv-stage{padding:10px 8px}.hdv-nav{width:34px;height:50px;font-size:20px;opacity:.85}.hdv-canvas img{max-width:96vw;max-height:calc(100vh - 210px)}.hdv-title{font-size:13px}.hdv-foot{gap:8px;font-size:11px}}'
  ].join('\n');
  var st = document.createElement('style');
  st.id = 'hdv-style';
  st.textContent = css;
  document.head.appendChild(st);

  var root = document.createElement('div');
  root.className = 'hdv';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', '高清产品图查看');
  root.innerHTML =
    '<div class="hdv-bar">' +
      '<div class="hdv-title" id="hdvTitle"></div>' +
      '<div class="hdv-ctl">' +
        '<button class="hdv-btn" id="hdvOut" title="缩小">−</button>' +
        '<span class="hdv-pct" id="hdvPct">100%</span>' +
        '<button class="hdv-btn" id="hdvIn" title="放大">＋</button>' +
        '<button class="hdv-btn" id="hdvFit" title="适应窗口">适应</button>' +
        '<a class="hdv-btn" id="hdvOpen" target="_blank" rel="noopener" title="新窗口打开原图">原图</a>' +
        '<a class="hdv-btn" id="hdvDl" title="下载原图">下载</a>' +
        '<button class="hdv-btn big" id="hdvClose" title="关闭 (ESC)">✕</button>' +
      '</div>' +
    '</div>' +
    '<div class="hdv-stage" id="hdvStage">' +
      '<button class="hdv-nav prev" id="hdvPrev" title="上一张 (←)">‹</button>' +
      '<div class="hdv-canvas" id="hdvCanvas"><img id="hdvImg" alt=""></div>' +
      '<button class="hdv-nav next" id="hdvNext" title="下一张 (→)">›</button>' +
      '<div class="hdv-load" id="hdvLoad">正在加载高清原图…</div>' +
    '</div>' +
    '<div class="hdv-foot"><span><b>滚轮</b> 缩放</span><span><b>双击</b> 放大/还原</span><span><b>拖拽</b> 移动</span><span><b>← →</b> 切换图片</span><span><b>ESC</b> 关闭</span></div>';
  document.body.appendChild(root);

  var $ = function (id) { return document.getElementById(id); };
  var img = $('hdvImg'), canvas = $('hdvCanvas'), stage = $('hdvStage'), load = $('hdvLoad');
  var list = [], idx = 0, z = 1, tx = 0, ty = 0, dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
  var pinch = 0, pinchZ = 1;

  function transform() {
    canvas.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')';
    $('hdvPct').textContent = Math.round(z * 100) + '%';
    stage.classList.toggle('pan', z > 1.02);
  }
  function setZoom(v) {
    z = Math.max(0.5, Math.min(6, v));
    if (z <= 1.02) { tx = 0; ty = 0; }
    transform();
  }
  function info() {
    var it = list[idx] || {};
    $('hdvTitle').innerHTML = escapeHtml(it.title || '产品高清图') +
      (it.oe ? '<small>OE ' + escapeHtml(it.oe) + '</small>' : '') +
      (it.note ? '<small style="color:#8fb4d2">' + escapeHtml(it.note) + '</small>' : '');
    $('hdvOpen').href = it.src;
    $('hdvDl').href = it.src;
    $('hdvDl').setAttribute('download', (it.oe || 'yubeirack') + '-hd');
    $('hdvPrev').disabled = idx <= 0;
    $('hdvNext').disabled = idx >= list.length - 1;
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function show(i) {
    if (i < 0 || i >= list.length) return;
    idx = i;
    var it = list[idx];
    z = 1; tx = 0; ty = 0; transform();
    info();
    load.style.display = 'block';
    var probe = new Image();
    probe.onload = function () {
      if (list[idx] !== it) return;
      img.src = it.src;
      img.alt = it.title || '方向机高清产品图';
      load.style.display = 'none';
    };
    probe.onerror = function () {
      load.textContent = '图片加载失败，请点右上角「原图」新窗口打开';
      load.style.display = 'block';
    };
    load.textContent = '正在加载高清原图…';
    probe.src = it.src;
  }
  function open(el) {
    list = Array.prototype.slice.call(document.querySelectorAll('[data-zoom]')).filter(function (n) {
      return n.offsetParent !== null || n === el;
    }).map(function (n) {
      var im = n.tagName === 'IMG' ? n : n.querySelector('img');
      return {
        src: n.getAttribute('data-src') || (im && im.getAttribute('src')) || '',
        title: n.getAttribute('data-title') || (im && im.getAttribute('alt')) || '',
        oe: n.getAttribute('data-oe') || '',
        note: n.getAttribute('data-note') || ''
      };
    }).filter(function (o) { return !!o.src; });
    var cur = list.findIndex(function (o) {
      return o.src === (el.getAttribute('data-src') || (el.tagName === 'IMG' ? el.getAttribute('src') : (el.querySelector('img') || {}).getAttribute('src')));
    });
    if (cur < 0) cur = 0;
    root.classList.add('on');
    document.body.style.overflow = 'hidden';
    show(cur);
  }
  function close() {
    root.classList.remove('on');
    document.body.style.overflow = '';
    img.removeAttribute('src');
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('[data-zoom]');
    if (!t) return;
    ev.preventDefault();
    ev.stopPropagation();
    open(t);
  });

  $('hdvClose').addEventListener('click', close);
  $('hdvIn').addEventListener('click', function () { setZoom(z * 1.4); });
  $('hdvOut').addEventListener('click', function () { setZoom(z / 1.4); });
  $('hdvFit').addEventListener('click', function () { setZoom(1); });
  $('hdvPrev').addEventListener('click', function (e) { e.stopPropagation(); show(idx - 1); });
  $('hdvNext').addEventListener('click', function (e) { e.stopPropagation(); show(idx + 1); });
  stage.addEventListener('click', function (e) { if (e.target === stage) close(); });
  canvas.addEventListener('dblclick', function (e) {
    e.stopPropagation();
    setZoom(z > 1.5 ? 1 : 2.5);
  });

  stage.addEventListener('wheel', function (e) {
    if (!root.classList.contains('on')) return;
    e.preventDefault();
    setZoom(z * (e.deltaY < 0 ? 1.16 : 1 / 1.16));
  }, { passive: false });

  stage.addEventListener('mousedown', function (e) {
    if (e.target.closest('.hdv-nav') || z <= 1.02) return;
    dragging = true; sx = e.clientX; sy = e.clientY; ox = tx; oy = ty;
    stage.classList.add('dragging');
    e.preventDefault();
  });
  window.addEventListener('mousemove', function (e) {
    if (!dragging) return;
    tx = ox + (e.clientX - sx);
    ty = oy + (e.clientY - sy);
    transform();
  });
  window.addEventListener('mouseup', function () {
    dragging = false;
    stage.classList.remove('dragging');
  });

  stage.addEventListener('touchstart', function (e) {
    if (e.touches.length === 2) {
      pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      pinchZ = z;
    } else if (e.touches.length === 1 && z > 1.02) {
      dragging = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY; ox = tx; oy = ty;
    }
  }, { passive: true });
  stage.addEventListener('touchmove', function (e) {
    if (e.touches.length === 2 && pinch) {
      e.preventDefault();
      var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      setZoom(pinchZ * d / pinch);
    } else if (e.touches.length === 1 && dragging) {
      e.preventDefault();
      tx = ox + (e.touches[0].clientX - sx);
      ty = oy + (e.touches[0].clientY - sy);
      transform();
    }
  }, { passive: false });
  stage.addEventListener('touchend', function () { dragging = false; pinch = 0; });

  document.addEventListener('keydown', function (e) {
    if (!root.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === '+' || e.key === '=') setZoom(z * 1.3);
    else if (e.key === '-') setZoom(z / 1.3);
    else if (e.key === '0') setZoom(1);
  });
})();
