(function () {
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  var diagrams = document.querySelectorAll('.diagram');
  if (diagrams.length && 'IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('flow');
        e.target.addEventListener('animationend', function () { e.target.classList.remove('flow'); });
        seen.unobserve(e.target);
      });
    }, { threshold: 0.4 });
    diagrams.forEach(function (d) { seen.observe(d); });
  }

  pipeline(document.querySelector('.pipe'));

  var btn = document.querySelector('.nav-toggle');
  var list = document.getElementById('nav-links');
  if (btn && list) {
    var set = function (open) {
      list.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    };
    btn.addEventListener('click', function () { set(!list.classList.contains('open')); });
    list.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && list.classList.contains('open')) { set(false); btn.focus(); }
    });
  }

  // Home hero: scrolling takes scattered points to bronze rows, a silver table, then a gold dashboard.
  function pipeline(box) {
    if (!box) return;
    var canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
    var cap = box.querySelector('.pipe-cap'), pre = box.querySelector('pre');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)');
    var W = 0, H = 0, shown = -1, queued = false;
    var colors = ['#8a929c', '#e0975a', '#cfd8e3', '#ffcf4d'];
    var stages = [['1. Raw', 'Messy data from many systems'], ['2. Bronze', 'Collected in one place'], ['3. Silver', 'Cleaned and organized'], ['4. Gold', 'Ready for business decisions']];
    var lines = [[0, 0, '$ python -m pipelines.orchestrator --env dev'], [.03, 0, 'STAGE 1  parallel ingestion'], [.08, 0, '  start  ingest_erp_pos'], [.11, 0, '  start  ingest_vendor_master'], [.14, 0, '  start  ingest_market_prices'], [.22, 1, '  done   ingest_vendor_master'], [.27, 1, '  done   ingest_market_prices'], [.33, 1, '  done   ingest_erp_pos'], [.48, 0, 'STAGE 2  bronze_to_silver'], [.66, 2, '  done   silver tables'], [.76, 0, 'STAGE 3  silver_to_gold'], [.92, 3, '  done   gold tables'], [.97, 3, 'pipeline complete']];
    function rnd(i, k) { var v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }
    function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    function panels() {
      var g = 8, h = H - 18, tw = (W - 2 * g) / 3, th = h * .3, cy = th + g, ch = h - th - g, lw = (W - g) * .6;
      return [[0, 0, tw, th], [tw + g, 0, tw, th], [2 * (tw + g), 0, tw, th], [0, cy, lw, ch], [lw + g, cy, W - lw - g, ch]];
    }
    function shape(i, k) {
      var col = i % 12, row = Math.floor(i / 12);
      if (k === 0) return [rnd(i, 1) * W, rnd(i, 2) * H, 3, 3];
      if (k === 1) return [col * W / 12 + rnd(i, 3) * 14, row * H / 31 + rnd(i, 4) * 8, W / 16, 3];
      if (k === 2) return [col * W / 12, row * H / 30, W / 12 - 5, H / 30 - 3];
      var r = panels()[i % 5], c = Math.floor(i / 5);
      return [r[0] + rnd(c, i % 5 + 11) * (r[2] - 10), r[1] + rnd(c, i % 5 + 21) * (r[3] - 4), 10, 4];
    }
    function text(t, x, y, size, color, font) {
      ctx.fillStyle = color;
      ctx.font = (font ? '600 ' : '') + size + 'px ' + (font || '"Source Sans 3"') + ', sans-serif';
      ctx.fillText(t, x, y);
    }
    function dashboard(alpha) {
      var P = panels(), wide = W > 420, fs = wide ? 13 : 10;
      ctx.globalAlpha = alpha;
      P.forEach(function (r) {
        ctx.fillStyle = '#1f282c'; ctx.fillRect(r[0], r[1], r[2], r[3]);
        ctx.strokeStyle = '#38434a'; ctx.lineWidth = 1; ctx.strokeRect(r[0] + .5, r[1] + .5, r[2] - 1, r[3] - 1);
      });
      [['Total spend', '$4.2M'], ['On-time delivery', '87%'], ['Price variance', '+2.1%']].forEach(function (k, i) {
        var r = P[i];
        text(k[0], r[0] + 8, r[1] + fs + 4, fs, '#c3cbd0');
        text(k[1], r[0] + 8, r[1] + r[3] - 7, Math.min(30, r[3] * .45), '#ffcf4d', 'Sora');
      });
      var a = P[3], top = a[1] + fs + 14, hh = a[3] - fs - 22;
      text('Spend by month', a[0] + 8, a[1] + fs + 4, fs, '#c3cbd0');
      ctx.beginPath();
      [.3, .42, .38, .55, .5, .66, .6, .74, .7, .86, .82, .96].forEach(function (v, i) {
        ctx[i ? 'lineTo' : 'moveTo'](a[0] + 10 + i * (a[2] - 20) / 11, top + hh * (1 - v));
      });
      ctx.strokeStyle = '#ffcf4d'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.lineTo(a[0] + a[2] - 10, top + hh); ctx.lineTo(a[0] + 10, top + hh); ctx.closePath();
      ctx.fillStyle = 'rgba(255,207,77,.16)'; ctx.fill();
      var d = P[4], n = d[3] > 120 ? 4 : 3, rowH = (d[3] - fs - 14) / n;
      text('Top vendors', d[0] + 8, d[1] + fs + 4, fs, '#c3cbd0');
      [.92, .71, .55, .38].slice(0, n).forEach(function (v, i) {
        var yy = d[1] + fs + 11 + i * rowH;
        text(String.fromCharCode(65 + i), d[0] + 8, yy + rowH * .65, fs, '#c3cbd0');
        ctx.fillStyle = '#ffcf4d'; ctx.fillRect(d[0] + 22, yy + rowH * .2, (d[2] - 32) * v, rowH * .5);
      });
      text('Sample data', 0, H - 4, fs, '#8a929c');
      ctx.globalAlpha = 1;
    }
    // 0 at the top of the hero, 1 when the dashboard is complete
    function progress() {
      if (!box.classList.contains('live')) return 1;
      var run = (box.offsetHeight - box.firstElementChild.offsetHeight) * .9;
      return Math.max(0, Math.min(1, (69 - box.getBoundingClientRect().top) / run));
    }
    function draw() {
      queued = false;
      var p = progress(), f = p * 3, k = Math.min(2, Math.floor(f)), u = f - k, stage = Math.round(f);
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < 360; i++) {
        var e = ease(u * 1.4 - rnd(i, 7) * .4), a = shape(i, k), b = shape(i, k + 1);
        ctx.fillStyle = colors[e > .5 ? k + 1 : k];
        ctx.globalAlpha = k === 2 ? 1 - ease((u - .6) / .4) : 1;
        ctx.fillRect(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e, a[3] + (b[3] - a[3]) * e);
      }
      ctx.globalAlpha = 1;
      if (k === 2 && u > .55) dashboard(ease((u - .55) / .45));
      cap.firstChild.textContent = stages[stage][0];
      cap.lastChild.textContent = stages[stage][1];
      cap.style.color = colors[stage];
      var n = lines.filter(function (l) { return l[0] <= p; }).length;
      if (n === shown) return;
      shown = n;
      pre.textContent = '';
      lines.slice(0, n).forEach(function (l) {
        var row = document.createElement('div');
        row.textContent = l[2];
        row.style.color = ['#c3cbd0', '#e0975a', '#eef2f6', '#ffcf4d'][l[1]];
        pre.appendChild(row);
      });
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
    function size() {
      box.classList.toggle('live', !still.matches && window.innerHeight >= 600);
      var ratio = window.devicePixelRatio || 1;
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * ratio; canvas.height = H * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    }
    window.addEventListener('resize', size);
    window.addEventListener('scroll', queue, { passive: true });
    size();
    if (document.fonts) document.fonts.ready.then(size);
  }
})();
