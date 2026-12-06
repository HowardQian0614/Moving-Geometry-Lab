/* Moving Geometry Lab — 播放器与交互控制 */
(function () {
  "use strict";

  var problems = window.MGL_PROBLEMS || [];
  var $ = function (id) { return document.getElementById(id); };
  var scene = $('scene'), trailLayer = $('trail-layer');
  var listEl = $('problem-list'), paramsEl = $('params'), metricsEl = $('metrics');
  var timeSlider = $('time-slider'), timeVal = $('time-val');
  var playBtn = $('play-btn'), hintBtn = $('hint-btn'), hintBox = $('hint-box');
  var trailToggle = $('trail-toggle'), speedSelect = $('speed-select');

  var state = {
    index: 0, t: 0, playing: true, speed: 1,
    params: {}, trail: [], lastFrame: 0
  };

  function current() { return problems[state.index]; }

  function buildList() {
    listEl.innerHTML = '';
    problems.forEach(function (pr, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'problem-item' + (i === state.index ? ' active' : '');
      b.innerHTML = '<span class="num">' + String(i + 1).padStart(2, '0') + '</span><span>' + pr.title + '</span>';
      b.addEventListener('click', function () { select(i); });
      listEl.appendChild(b);
    });
    $('problem-count').textContent = problems.length + ' 个专题';
  }

  function buildParams() {
    var pr = current();
    state.params = {};
    paramsEl.innerHTML = '';
    pr.params.forEach(function (p) {
      state.params[p.key] = p.value;
      var wrap = document.createElement('div');
      wrap.className = 'param';
      wrap.innerHTML = '<div class="param-head"><label for="param-' + p.key + '">' + p.label +
        '</label><b id="val-' + p.key + '">' + p.value + p.unit + '</b></div>' +
        '<input type="range" id="param-' + p.key + '" min="' + p.min + '" max="' + p.max +
        '" step="' + p.step + '" value="' + p.value + '" />';
      var slider = wrap.querySelector('input');
      slider.addEventListener('input', function () {
        state.params[p.key] = parseFloat(slider.value);
        $('val-' + p.key).textContent = slider.value + p.unit;
        state.trail = [];
        render();
      });
      paramsEl.appendChild(wrap);
    });
  }

  function select(i) {
    state.index = i;
    state.t = 0;
    state.trail = [];
    var pr = current();
    $('p-title').textContent = pr.title;
    $('p-tag').textContent = pr.tag;
    $('p-level').textContent = pr.level + ' · ' + (i + 1) + '/' + problems.length;
    $('p-question').textContent = pr.question;
    $('p-insight').textContent = pr.insight;
    hintBox.textContent = pr.hint;
    hintBox.classList.add('hidden');
    Array.prototype.forEach.call(listEl.children, function (c, k) { c.classList.toggle('active', k === i); });
    buildParams();
    render();
  }

  function render() {
    var pr = current();
    window.MGL_resetMap();
    var out = pr.build(state.t, state.params);
    scene.innerHTML = out.svg;
    metricsEl.innerHTML = out.metrics.map(function (x, i) {
      return '<div class="metric' + (x.hi ? ' hi' : '') + '"><span>' + x.name + '</span><b>' + x.value + '</b></div>';
    }).join('');
    timeSlider.value = Math.round(state.t * 1000);
    timeVal.textContent = 't = ' + state.t.toFixed(2);
    if (out.trail && out.trail.length) {
      var last = out.trail[out.trail.length - 1];
      var v = window.MGL_mapPoint(last);
      if (state.trail.length === 0 || dist(state.trail[state.trail.length - 1], v) > 1.2) {
        state.trail.push(v);
        if (state.trail.length > 900) state.trail.shift();
      }
    }
    trailLayer.innerHTML = (trailToggle.checked && state.trail.length > 1)
      ? '<polyline class="trail" points="' + state.trail.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '"/>'
      : '';
  }

  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

  function step(now) {
    var dt = state.lastFrame ? Math.min((now - state.lastFrame) / 1000, .1) : 0;
    state.lastFrame = now;
    if (state.playing) {
      var dur = 7 / state.speed;
      var next = state.t + dt / dur;
      if (next >= 1) { next -= 1; state.trail = []; }
      state.t = next;
      render();
    }
    requestAnimationFrame(step);
  }

  function setPlaying(v) {
    state.playing = v;
    playBtn.textContent = v ? '❚❚ 暂停' : '▶ 播放';
  }

  playBtn.addEventListener('click', function () { setPlaying(!state.playing); });
  $('reset-btn').addEventListener('click', function () { state.t = 0; state.trail = []; render(); });
  hintBtn.addEventListener('click', function () { hintBox.classList.toggle('hidden'); });
  trailToggle.addEventListener('change', function () { state.trail = []; render(); });
  speedSelect.addEventListener('change', function () { state.speed = parseFloat(speedSelect.value); });
  timeSlider.addEventListener('input', function () {
    state.t = parseFloat(timeSlider.value) / 1000;
    state.trail = [];
    render();
  });

  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.code === 'Space') { e.preventDefault(); setPlaying(!state.playing); }
    else if (e.code === 'ArrowRight') { state.t = Math.min(1, state.t + .01); state.trail = []; render(); }
    else if (e.code === 'ArrowLeft') { state.t = Math.max(0, state.t - .01); state.trail = []; render(); }
    else if (e.key === 'r' || e.key === 'R') { state.t = 0; state.trail = []; render(); }
  });


  buildList();
  if (problems.length) {
    var requested = parseInt(new URLSearchParams(location.search).get('p'), 10);
    select(!isNaN(requested) && requested >= 0 && requested < problems.length ? requested : 0);
  }
  requestAnimationFrame(step);
})();
