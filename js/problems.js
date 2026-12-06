/* Moving Geometry Lab — 题库与几何引擎
 * 每道题只需实现 build(t, p)，返回 { svg, metrics, trail }。
 * 坐标 world (x 向右, y 向上) 经 MAP 投影到屏幕；题目可用 setMap 自定义投影。
 */
(function () {
  "use strict";

  var CX = 400, CY = 268, S = 42;
  var MAP = function (x, y) { return [CX + x * S, CY - y * S]; };
  function resetMap() { MAP = function (x, y) { return [CX + x * S, CY - y * S]; }; }
  function setMap(fn) { MAP = fn; }
  window.MGL_resetMap = resetMap;
  window.MGL_setMap = setMap;
  window.MGL_mapPoint = function (q) { return P(q[0], q[1]); };

  function P(x, y) { return MAP(x, y); }
  function s(v) { return Number(v).toFixed(1); }
  function line(a, b, cls, extra) {
    var A = P(a[0], a[1]), B = P(b[0], b[1]);
    return '<line x1="' + s(A[0]) + '" y1="' + s(A[1]) + '" x2="' + s(B[0]) + '" y2="' + s(B[1]) +
      '" class="' + (cls || 'ln') + '" ' + (extra || '') + '/>';
  }
  function path(points, cls, extra) {
    var d = points.map(function (q, i) { var v = P(q[0], q[1]); return (i ? 'L' : 'M') + s(v[0]) + ' ' + s(v[1]); }).join(' ');
    return '<path d="' + d + '" class="' + (cls || 'curve') + '" ' + (extra || '') + '/>';
  }
  function closed(points, cls, extra) {
    return path(points.concat([points[0]]), cls, extra);
  }
  function dot(q, cls, r) {
    var v = P(q[0], q[1]);
    return '<circle cx="' + s(v[0]) + '" cy="' + s(v[1]) + '" r="' + (r || 6) + '" class="' + (cls || 'dot') + '"/>';
  }
  function label(q, str, cls, extra) {
    var v = P(q[0], q[1]);
    return '<text x="' + s(v[0] + 9) + '" y="' + s(v[1] - 9) + '" class="' + (cls || 'txt') + '" ' + (extra || '') + '>' + str + '</text>';
  }
  function circlePoly(cx, cy, r, n, a0, a1) {
    var out = [], i, a;
    a0 = a0 === undefined ? 0 : a0;
    a1 = a1 === undefined ? Math.PI * 2 : a1;
    n = n || 90;
    for (i = 0; i <= n; i++) {
      a = a0 + (a1 - a0) * i / n;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return out;
  }
  function angleAt(v, a, b) {
    var u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]];
    var cos = (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(w[0], w[1]));
    return Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
  }
  function m(name, value, hi) { return { name: name, value: value, hi: !!hi }; }
  function param(key, label, min, max, step, value, unit) {
    return { key: key, label: label, min: min, max: max, step: step, value: value, unit: unit || '' };
  }

  var D2R = Math.PI / 180;

  var PROBLEMS = [
    /* 1 -------------------------------------------------------------- */
    {
      id: 'right-foot', title: '斜边上的动点：垂线段最短', tag: '三角形', level: '入门',
      question: 'P 在直角三角形 ABC 的斜边 AB 上移动。CP 什么时候最短？最短长度是多少？',
      hint: '点到直线的所有线段中，垂线段最短。把「找最短」变成「找垂足」。',
      insight: '长度先减后增，最低点恰好是 C 到斜边的垂足。这个 U 形变化是很多最值题的原型。',
      params: [param('a', '直角边 AC', 2, 6, .5, 4), param('b', '直角边 BC', 2, 6, .5, 3)],
      build: function (t, p) {
        var a = +p.a, b = +p.b, A = [-a, 0], B = [0, b], C = [0, 0];
        var Q = [-a + a * t, b * t];
        var s0 = a * a / (a * a + b * b), F = [-a + a * s0, b * s0];
        var d = Math.hypot(Q[0], Q[1]), dmin = a * b / Math.hypot(a, b);
        var svg = closed([A, B, C], 'ln') +
          line(C, Q, 'ln-accent') + line(C, F, 'ln-dash') +
          dot(A) + dot(B) + dot(C) + dot(Q, 'dot-red') + dot(F, 'dot-good') +
          label(A, 'A') + label(B, 'B') + label(C, 'C') +
          label(Q, 'P', 'txt-accent') + label(F, '垂足 H', 'txt-sm') +
          path([[-.32, 0], [-.32, .32], [0, .32]], 'ln-thin') +
          label([-a / 2, b / 2 + .35], 'CP = ' + d.toFixed(2), 'txt-accent');
        return { svg: svg, trail: [Q], metrics: [
          m('CP 当前长度', d.toFixed(3), true), m('最短长度', dmin.toFixed(3)),
          m('距垂足参数', Math.abs(t - s0).toFixed(3))
        ] };
      }
    },

    /* 2 -------------------------------------------------------------- */
    {
      id: 'river', title: '将军饮马：轴对称求最短路径', tag: '最值', level: '经典',
      question: 'A、B 在直线 l 同侧，P 在 l 上移动。PA + PB 何时最小？',
      hint: '把 B 关于 l 对称为 B′，则 PB = PB′，折线 A—P—B 变成直线 A—P—B′。',
      insight: '最短路径的判定条件是「入射角 = 反射角」。动画里 P* 是理论最优点，拖动 P 看总长如何偏离。',
      params: [param('hA', 'A 到 l 的距离', 1, 4, .2, 2.2), param('hB', 'B 到 l 的距离', 1, 4, .2, 1.6)],
      build: function (t, p) {
        var hA = +p.hA, hB = +p.hB, A = [-3, hA], B = [3, hB], Bp = [3, -hB];
        var Q = [-5 + 10 * t, 0];
        var u = hA / (hA + hB), Qstar = [-3 + 6 * u, 0];
        var sum = Math.hypot(Q[0] + 3, hA) + Math.hypot(Q[0] - 3, hB);
        var best = Math.hypot(6, hA + hB);
        var svg = line([-5, 0], [5, 0], 'ln') +
          line(A, Bp, 'ln-dash') + line(A, Q, 'ln-accent') + line(B, Q, 'ln-accent') +
          line(B, Bp, 'ln-dash') +
          dot(A) + dot(B) + dot(Bp, 'dot-good') + dot(Q, 'dot-red') + dot(Qstar, 'dot-good') +
          label(A, 'A') + label(B, 'B') + label(Bp, "B′", 'txt-sm') +
          label(Q, 'P', 'txt-accent') + label(Qstar, 'P*', 'txt-sm') +
          label([-5, .25], 'l', 'txt-sm') +
          label([-1, (hA + .3)], 'PA + PB = ' + sum.toFixed(2), 'txt-accent');
        return { svg: svg, trail: [Q], metrics: [
          m('PA + PB', sum.toFixed(3), true), m('理论最小值 |AB′|', best.toFixed(3)),
          m('超出最小值', (sum - best).toFixed(3))
        ] };
      }
    },

    /* 3 -------------------------------------------------------------- */
    {
      id: 'circle-extreme', title: '圆外定点到圆上动点：距离最值', tag: '圆', level: '入门',
      question: 'A 在圆 O 外，P 在圆上绕行。AP 的最大值和最小值在哪里取得？',
      hint: '连结 AO 并延长，与圆的两个交点就是取最值的位置。',
      insight: 'AP ∈ [d − r, d + r]。这条「过圆心的直线」是所有圆上最值题的通用抓手。',
      params: [param('r', '圆半径 r', 1, 2.5, .1, 2), param('d', 'OA 距离 d', 3, 5, .1, 4)],
      build: function (t, p) {
        var r = +p.r, d = +p.d, A = [d, 0], O = [0, 0];
        var th = 2 * Math.PI * t, Q = [r * Math.cos(th), r * Math.sin(th)];
        var dist = Math.hypot(Q[0] - d, Q[1]);
        var svg = path(circlePoly(0, 0, r), 'curve') +
          line(O, A, 'ln-dash') + line(A, Q, 'ln-accent') +
          dot(O) + dot(A) + dot([r, 0], 'dot-good') + dot([-r, 0], 'dot-good') + dot(Q, 'dot-red') +
          label(O, 'O') + label(A, 'A') + label([r, 0], '最近', 'txt-sm') +
          label([-r, 0], '最远', 'txt-sm') + label(Q, 'P', 'txt-accent') +
          label([d / 2, .4], 'd = ' + d.toFixed(1), 'txt-sm');
        return { svg: svg, trail: [Q], metrics: [
          m('AP 当前', dist.toFixed(3), true), m('最小值 d − r', (d - r).toFixed(3)),
          m('最大值 d + r', (d + r).toFixed(3))
        ] };
      }
    },

    /* 4 -------------------------------------------------------------- */
    {
      id: 'inscribed', title: '圆周角定理：同弧所对角不变', tag: '圆', level: '经典',
      question: 'A、B 固定，P 在大弧 AB 上移动，∠APB 会变吗？它和圆心 ∠AOB 是什么关系？',
      hint: '同弧所对的圆周角等于圆心角的一半。P 走的是「不含弧 AB 的那一段」。',
      insight: 'P 的位置在变，角度读数却纹丝不动——这正是圆周角定理最直观的证据。',
      params: [param('half', '圆心角的一半 (°)', 35, 80, 1, 60)],
      build: function (t, p) {
        var R = 3, half = +p.half * D2R;
        var A = [R * Math.cos(half), R * Math.sin(half)];
        var B = [R * Math.cos(half), -R * Math.sin(half)];
        var eps = .04;
        var phi = half + eps + (2 * Math.PI - 2 * half - 2 * eps) * t;
        var Q = [R * Math.cos(phi), R * Math.sin(phi)];
        var ang = angleAt(Q, A, B), central = 2 * +p.half;
        var svg = path(circlePoly(0, 0, R), 'curve') +
          line(A, B, 'ln-thin') + line([0, 0], A, 'ln-dash') + line([0, 0], B, 'ln-dash') +
          line(Q, A, 'ln-accent') + line(Q, B, 'ln-accent') +
          dot([0, 0]) + dot(A) + dot(B) + dot(Q, 'dot-red') +
          label([0, 0], 'O', 'txt-sm') + label(A, 'A') + label(B, 'B') + label(Q, 'P', 'txt-accent') +
          label([.4, .6], '∠AOB = ' + central.toFixed(0) + '°', 'txt-sm') +
          label([Q[0] - 1.4, Q[1]], '∠APB = ' + ang.toFixed(1) + '°', 'txt-accent');
        return { svg: svg, trail: [Q], metrics: [
          m('∠APB', ang.toFixed(2) + '°', true), m('∠AOB', central.toFixed(1) + '°'),
          m('∠AOB / 2', (central / 2).toFixed(1) + '°')
        ] };
      }
    },

    /* 5 -------------------------------------------------------------- */
    {
      id: 'cyclic', title: '圆内接四边形：对角互补', tag: '圆', level: '经典',
      question: 'A、B、C 固定，D 在弧上移动。∠B + ∠D 是多少？为什么？',
      hint: '对角都对着同一条弦 AC 的两段弧，两段弧合起来是整圆 360°。',
      insight: '无论 D 走到哪里，两个对角一个变大另一个就变小，和恒为 180°——这就是「互补」。',
      params: [param('arc', 'D 的起点角 (°)', 200, 240, 1, 210)],
      build: function (t, p) {
        var R = 3;
        var A = pol(150), B = pol(80), C = pol(10);
        var a0 = +p.arc * D2R, D = [R * Math.cos(a0 + (100 * D2R) * t), R * Math.sin(a0 + (100 * D2R) * t)];
        function pol(deg) { return [R * Math.cos(deg * D2R), R * Math.sin(deg * D2R)]; }
        var angB = angleAt(B, A, C), angD = angleAt(D, A, C);
        var svg = path(circlePoly(0, 0, R), 'curve') +
          closed([A, B, C, D], 'ln') + line(A, C, 'ln-dash') +
          dot(A) + dot(B) + dot(C) + dot(D, 'dot-red') +
          label(A, 'A') + label(B, 'B') + label(C, 'C') + label(D, 'D', 'txt-accent') +
          label([B[0] - .7, B[1] + .3], '∠B = ' + angB.toFixed(1) + '°', 'txt-sm') +
          label([D[0] - .7, D[1] - .5], '∠D = ' + angD.toFixed(1) + '°', 'txt-accent');
        return { svg: svg, trail: [D], metrics: [
          m('∠ABC', angB.toFixed(2) + '°'), m('∠ADC', angD.toFixed(2) + '°', true),
          m('两角之和', (angB + angD).toFixed(2) + '°')
        ] };
      }
    },

    /* 6 -------------------------------------------------------------- */
    {
      id: 'ellipse', title: '椭圆：到两焦点距离之和恒定', tag: '圆锥曲线', level: '进阶',
      question: 'P 在椭圆上运动，PF₁ + PF₂ 是否保持不变？改变 a、c 会怎样？',
      hint: '椭圆的定义就是「到两定点距离之和等于常数 2a」。',
      insight: '两段长度此消彼长，和锁定在 2a。把 c 调大，椭圆变扁，但和依旧不变。',
      params: [param('a', '长半轴 a', 2.6, 4.2, .1, 3.4), param('c', '焦距 c', .5, 2.2, .1, 1.5)],
      build: function (t, p) {
        var a = +p.a, c = Math.min(+p.c, a - .3), b = Math.sqrt(a * a - c * c);
        var th = 2 * Math.PI * t, Q = [a * Math.cos(th), b * Math.sin(th)];
        var F1 = [-c, 0], F2 = [c, 0];
        var d1 = Math.hypot(Q[0] + c, Q[1]), d2 = Math.hypot(Q[0] - c, Q[1]);
        var curve = [];
        for (var i = 0; i <= 120; i++) { var u = 2 * Math.PI * i / 120; curve.push([a * Math.cos(u), b * Math.sin(u)]); }
        var svg = path(curve, 'curve') + line(F1, F2, 'ln-dash') +
          line(F1, Q, 'ln-accent') + line(F2, Q, 'ln-warm') +
          dot(F1) + dot(F2) + dot(Q, 'dot-red') +
          label(F1, 'F₁') + label(F2, 'F₂') + label(Q, 'P', 'txt-accent') +
          label([0, b + .4], 'PF₁ + PF₂ = ' + (d1 + d2).toFixed(2), 'txt-accent');
        return { svg: svg, trail: [Q], metrics: [
          m('PF₁', d1.toFixed(3)), m('PF₂', d2.toFixed(3)),
          m('PF₁ + PF₂', (d1 + d2).toFixed(3), true), m('理论值 2a', (2 * a).toFixed(3))
        ] };
      }
    },

    /* 7 -------------------------------------------------------------- */
    {
      id: 'hyperbola', title: '双曲线：到两焦点距离之差恒定', tag: '圆锥曲线', level: '进阶',
      question: 'P 在双曲线右支上运动，|PF₁ − PF₂| 是否恒定？它等于什么？',
      hint: '双曲线定义：到两定点距离之差的绝对值是常数 2a。',
      insight: '与椭圆只差一个字（和 → 差），但轨迹从封闭的圈变成开口的两支。',
      params: [param('a', '实半轴 a', .8, 1.8, .1, 1.2), param('b', '虚半轴 b', .8, 2, .1, 1.4)],
      build: function (t, p) {
        var a = +p.a, b = +p.b, c = Math.hypot(a, b);
        var u = -.95 + 1.9 * t, Q = [a * Math.cosh(u), b * Math.sinh(u)];
        var F1 = [-c, 0], F2 = [c, 0];
        var d1 = Math.hypot(Q[0] + c, Q[1]), d2 = Math.hypot(Q[0] - c, Q[1]);
        var right = [], left = [], i, v;
        for (i = 0; i <= 100; i++) { v = -1.05 + 2.1 * i / 100; right.push([a * Math.cosh(v), b * Math.sinh(v)]); left.push([-a * Math.cosh(v), b * Math.sinh(v)]); }
        var svg = path(right, 'curve') + path(left, 'curve') +
          line(F1, F2, 'ln-dash') + line(F1, Q, 'ln-accent') + line(F2, Q, 'ln-warm') +
          dot(F1) + dot(F2) + dot(Q, 'dot-red') +
          label(F1, 'F₁') + label(F2, 'F₂') + label(Q, 'P', 'txt-accent') +
          label([Q[0] - .4, Q[1] - .5], '|PF₁ − PF₂| = ' + (d1 - d2).toFixed(2), 'txt-accent');
        return { svg: svg, trail: [Q], metrics: [
          m('PF₁', d1.toFixed(3)), m('PF₂', d2.toFixed(3)),
          m('|PF₁ − PF₂|', Math.abs(d1 - d2).toFixed(3), true), m('理论值 2a', (2 * a).toFixed(3))
        ] };
      }
    },

    /* 8 -------------------------------------------------------------- */
    {
      id: 'parabola', title: '抛物线：到焦点与准线等距', tag: '圆锥曲线', level: '进阶',
      question: 'P 在抛物线上，PF 与 P 到准线的距离谁大？拖动 P 验证定义。',
      hint: '抛物线上每一点到焦点 F 的距离，等于它到准线的垂直距离。',
      insight: '两条线段永远一样长。改变 p，抛物线开口随之宽窄变化，但等距性质不变。',
      params: [param('p', '焦参数 p', .6, 1.5, .1, 1)],
      build: function (t, p) {
        var pp = +p.p, x = -2.6 * pp + 5.2 * pp * t, y = x * x / (4 * pp);
        var Q = [x, y], F = [0, pp], foot = [x, -pp];
        var curve = [], i, xx;
        for (i = 0; i <= 120; i++) { xx = -2.8 * pp + 5.6 * pp * i / 120; curve.push([xx, xx * xx / (4 * pp)]); }
        var pf = Math.hypot(x, y - pp), pd = y + pp;
        var svg = path(curve, 'curve') + line([-2.8 * pp, -pp], [2.8 * pp, -pp], 'ln-dash') +
          line(F, Q, 'ln-accent') + line(Q, foot, 'ln-warm') +
          dot(F) + dot(Q, 'dot-red') + dot(foot, 'dot-good') +
          label(F, 'F') + label(Q, 'P', 'txt-accent') + label(foot, 'H', 'txt-sm') +
          label([0, -pp - .45], '准线 y = −' + pp.toFixed(1), 'txt-sm') +
          label([x + .5, y + .7], 'PF = ' + pf.toFixed(2), 'txt-accent');
        return { svg: svg, trail: [Q], metrics: [
          m('PF', pf.toFixed(3), true), m('P 到准线距离', pd.toFixed(3)),
          m('差值', Math.abs(pf - pd).toFixed(4))
        ] };
      }
    },

    /* 9 -------------------------------------------------------------- */
    {
      id: 'area-linear', title: '动点与面积：线性变化', tag: '面积', level: '入门',
      question: 'P 沿 BC 从 B 走到 C，△ABP 的面积怎样变化？什么时候最大？',
      hint: '同顶点 A、底边在同一直线上，高固定，面积与底边 BP 成正比。',
      insight: '底边 BP 从 0 线性增到 BC，面积也线性增长——这是「动点面积」题最常用的模型。',
      params: [param('h', '顶点 A 的高度', 2, 5, .2, 3.8)],
      build: function (t, p) {
        var h = +p.h, A = [-1, h], B = [-3.6, 0], C = [3.6, 0];
        var Q = [B[0] + (C[0] - B[0]) * t, 0];
        function area(X, Y, Z) { return Math.abs((Y[0] - X[0]) * (Z[1] - X[1]) - (Z[0] - X[0]) * (Y[1] - X[1])) / 2; }
        var ar = area(A, B, Q), total = area(A, B, C);
        var frac = total ? ar / total : 0;
        var svg = closed([A, B, C], 'ln') +
          '<polygon points="' + [A, B, Q].map(function (v) { var q = P(v[0], v[1]); return s(q[0]) + ',' + s(q[1]); }).join(' ') + '" class="fill-soft"/>' +
          line(A, Q, 'ln-accent') + line(B, Q, 'ln-warm') +
          dot(A) + dot(B) + dot(C) + dot(Q, 'dot-red') +
          label(A, 'A') + label(B, 'B') + label(C, 'C') + label(Q, 'P', 'txt-accent') +
          line([-3.6, -.9], [-3.6 + 7.2 * frac, -.9], 'ln-good', 'style="stroke-width:8;stroke-linecap:round"') +
          label([-3.6, -1.35], '面积占整三角形 ' + (frac * 100).toFixed(1) + '%', 'txt-sm');
        return { svg: svg, trail: [Q], metrics: [
          m('△ABP 面积', ar.toFixed(3), true), m('△ABC 面积', total.toFixed(3)),
          m('BP / BC', (t * 100).toFixed(1) + '%')
        ] };
      }
    },

    /* 10 ------------------------------------------------------------- */
    {
      id: 'cycloid', title: '滚动圆上的点：摆线轨迹', tag: '轨迹', level: '进阶',
      question: '圆沿直线无滑动地滚动，圆周上一点 P 走过的路径是什么形状？',
      hint: '无滑动意味着圆心前进的距离 = 半径 × 转过的角度。',
      insight: 'P 在接触地面时速度为 0（尖点），在最高点最快。看似复杂的曲线只由一个角度决定。',
      params: [param('r', '圆半径 r', .7, 1.2, .1, 1), param('turns', '滚动圈数', 1, 3, 1, 2)],
      build: function (t, p) {
        var r = +p.r, turns = +p.turns, th = 2 * Math.PI * turns * t;
        var x0 = r * Math.PI * turns;
        setMap(function (x, y) { return [CX + (x - x0) * S, CY - (y - 1) * S]; });
        var O = [r * th, r], Q = [r * (th - Math.sin(th)), r * (1 - Math.cos(th))];
        var speed = Math.hypot(r * (1 - Math.cos(th)), r * Math.sin(th));
        var svg = line([0, 0], [2 * x0, 0], 'ln') +
          path(circlePoly(O[0], O[1], r), 'curve') +
          line(O, Q, 'ln-accent') + line(O, [O[0], 0], 'ln-dash') +
          dot(O) + dot(Q, 'dot-red') + dot([O[0], 0], 'dot-good') +
          label(O, 'O', 'txt-sm') + label(Q, 'P', 'txt-accent') +
          label([Q[0] + .3, Q[1] + .5], 'θ = ' + (th / Math.PI).toFixed(2) + 'π', 'txt-accent');
        return { svg: svg, trail: [Q], metrics: [
          m('转过角度 θ', (th / Math.PI).toFixed(2) + 'π', true),
          m('圆心前进', O[0].toFixed(2)),
          m('P 的瞬时速率', (speed * 10).toFixed(2))
        ] };
      }
    },

    /* 11 ------------------------------------------------------------- */
    {
      id: 'unfold', title: '长方体表面最短路径：展开成直线', tag: '空间', level: '进阶',
      question: '蚂蚁沿长方体表面从一角爬到对角顶点。哪种展开方式路径最短？',
      hint: '把相邻的两个面展开成同一个平面，「曲面上的最短线」就变成平面上的直线。',
      insight: '三种展开给出三个直角三角形，斜边最短者获胜。空间直觉不够时，展开图就是可靠的翻译器。',
      params: [
        param('L', '长 L', 2, 5, .2, 4), param('W', '宽 W', 1, 3, .2, 2),
        param('H', '高 H', 1, 4, .2, 3), param('scheme', '展开方案 (1/2/3)', 1, 3, 1, 1)
      ],
      build: function (t, p) {
        var L = +p.L, W = +p.W, H = +p.H, sc = +p.scheme;
        var opts = [
          { w1: L, w2: W, h: H, val: Math.hypot(L + W, H), name: '前面 + 右面' },
          { w1: L, w2: H, h: W, val: Math.hypot(L + H, W), name: '前面 + 上面' },
          { w1: W, w2: H, h: L, val: Math.hypot(W + H, L), name: '侧面 + 上面' }
        ];
        var o = opts[sc - 1], total = o.w1 + o.w2;
        var scale = Math.min(85, 470 / total);
        setMap(function (x, y) { return [170 + x * scale, 390 - y * scale]; });
        var Q = [total * t, o.h * t], len = Math.hypot(Q[0], Q[1]);
        var svg = closed([[0, 0], [total, 0], [total, o.h], [0, o.h]], 'ln') +
          line([o.w1, 0], [o.w1, o.h], 'ln-dash') +
          line([0, 0], [total, o.h], 'ln-warm') +
          line([0, 0], Q, 'ln-accent') +
          dot([0, 0]) + dot([total, o.h]) + dot(Q, 'dot-red') +
          label([0, 0], 'A', 'txt-sm') + label([total, o.h], 'B', 'txt-sm') +
          label(Q, '蚂蚁', 'txt-accent') +
          label([o.w1 / 2, o.h / 2], o.name, 'txt-sm') +
          label([total * .5, o.h + .5], '直线长 = ' + len.toFixed(2), 'txt-accent');
        return { svg: svg, trail: [Q], metrics: [
          m('方案 1', opts[0].val.toFixed(3)), m('方案 2', opts[1].val.toFixed(3)),
          m('方案 3', opts[2].val.toFixed(3)), m('当前路径', len.toFixed(3), true)
        ] };
      }
    },

    /* 12 ------------------------------------------------------------- */
    {
      id: 'similar', title: '平行线截比例：相似三角形中的动点', tag: '相似', level: '入门',
      question: 'P 在 AC 上、Q 在 AB 上，且 PQ ∥ BC。AP:AC 变化时，PQ 怎么变？',
      hint: '△APQ ∽ △ABC，对应边成比例：PQ / BC = AP / AC。',
      insight: '这是「动点 + 相似」的万能模板：先写出比例式，再把动点位置代进去。',
      params: [param('h', '三角形高', 2, 5, .2, 4), param('base', '底边半长', 2, 4.5, .2, 3.4)],
      build: function (t, p) {
        var h = +p.h, bb = +p.base, A = [0, h], B = [-bb, 0], C = [bb, 0];
        var Q = [A[0] + t * (C[0] - A[0]), A[1] + t * (C[1] - A[1])];
        var R = [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])];
        var pq = Math.abs(Q[0] - R[0]), bc = 2 * bb;
        var svg = closed([A, B, C], 'ln') +
          line(Q, R, 'ln-accent') + line(A, Q, 'ln-warm') + line(A, R, 'ln-warm') +
          dot(A) + dot(B) + dot(C) + dot(Q, 'dot-red') + dot(R, 'dot-red') +
          label(A, 'A') + label(B, 'B') + label(C, 'C') + label(Q, 'P', 'txt-accent') + label(R, 'Q', 'txt-accent') +
          label([0, (A[1] + R[1]) / 2 + .25], 'AP/AC = ' + t.toFixed(2), 'txt-sm') +
          label([0, R[1] - .45], 'PQ = ' + pq.toFixed(2), 'txt-accent');
        return { svg: svg, trail: [Q], metrics: [
          m('AP / AC', t.toFixed(3), true), m('PQ 长度', pq.toFixed(3)),
          m('BC 长度', bc.toFixed(3)), m('PQ / BC', (pq / bc).toFixed(3))
        ] };
      }
    }
  ];

  window.MGL_PROBLEMS = PROBLEMS;
})();
