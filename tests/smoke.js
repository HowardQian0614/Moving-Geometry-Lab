/* 零依赖冒烟测试：node tests/smoke.js */
'use strict';

global.window = {};
require('../js/problems.js');

var problems = global.window.MGL_PROBLEMS;
var failures = [];

if (!Array.isArray(problems) || problems.length === 0) {
  console.error('题库为空');
  process.exit(1);
}

problems.forEach(function (pr) {
  var required = ['id', 'title', 'tag', 'question', 'hint', 'insight', 'params', 'build'];
  required.forEach(function (k) {
    if (!pr[k]) failures.push(pr.id + ': 缺少字段 ' + k);
  });

  var p = {};
  pr.params.forEach(function (v) { p[v.key] = v.value; });

  [0, .17, .33, .5, .67, .83, 1].forEach(function (t) {
    try {
      global.window.MGL_resetMap();
      var out = pr.build(t, p);
      if (!out || typeof out.svg !== 'string' || out.svg.length < 50) throw new Error('svg 为空');
      if (!Array.isArray(out.metrics) || out.metrics.length === 0) throw new Error('metrics 为空');
      out.metrics.forEach(function (m) {
        if (!m.name || m.value === undefined || m.value === null) throw new Error('metric 不完整');
        if (String(m.value).match(/NaN|Infinity|undefined/)) throw new Error('metric 异常: ' + m.name + '=' + m.value);
      });
      if (!Array.isArray(out.trail) || out.trail.length === 0) throw new Error('trail 为空');
      out.trail.forEach(function (q) {
        if (!Array.isArray(q) || q.length !== 2 || !isFinite(q[0]) || !isFinite(q[1])) throw new Error('轨迹点非法');
        var screen = global.window.MGL_mapPoint(q);
        if (!isFinite(screen[0]) || !isFinite(screen[1])) throw new Error('投影点非法');
      });
    } catch (e) {
      failures.push(pr.id + ' @ t=' + t + ': ' + e.message);
    }
  });

  // 参数边界检查
  pr.params.forEach(function (v) {
    [v.min, v.max].forEach(function (edge) {
      var pe = Object.assign({}, p); pe[v.key] = edge;
      try {
        global.window.MGL_resetMap();
        var out = pr.build(.5, pe);
        if (String(out.svg).match(/NaN|Infinity|undefined/)) throw new Error('SVG 含非法数值');
      } catch (e) {
        failures.push(pr.id + ' @ ' + v.key + '=' + edge + ': ' + e.message);
      }
    });
  });
});

if (failures.length) {
  console.error('失败 ' + failures.length + ' 项:');
  failures.forEach(function (f) { console.error('  - ' + f); });
  process.exit(1);
}
console.log('通过：' + problems.length + ' 道题 × 7 个时间点 + 参数边界检查');
