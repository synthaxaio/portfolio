/* ============================================================
   Universe background animation
   ------------------------------------------------------------
   Use it on a website:
     <canvas id="universe"></canvas>
     <script src="universe.js"></script>
   Or make one by hand:
     const sky = createUniverse(canvas, { starCount: 900, speed: 1 });
     sky.destroy();   // stop it
   ============================================================ */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function rgba(r, g, b, a) {
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  // Very soft colour clouds. Painted once, then scaled up: cheap and smooth.
  function buildNebula(w, h) {
    var scale = 0.55;
    var c = document.createElement('canvas');
    c.width = Math.max(2, Math.round(w * scale));
    c.height = Math.max(2, Math.round(h * scale));
    var g = c.getContext('2d');

    g.fillStyle = '#05060f';
    g.fillRect(0, 0, c.width, c.height);

    var colors = [
      [64, 96, 255],
      [128, 64, 224],
      [36, 150, 220],
      [196, 74, 178],
      [70, 200, 190]
    ];
    var big = Math.max(c.width, c.height);

    // Deep space clouds.
    for (var i = 0; i < 30; i++) {
      var x = Math.random() * c.width;
      var y = Math.random() * c.height;
      var r = rand(0.14, 0.42) * big;
      var col = colors[(Math.random() * colors.length) | 0];
      var grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, rgba(col[0], col[1], col[2], 0.085));
      grad.addColorStop(0.45, rgba(col[0], col[1], col[2], 0.03));
      grad.addColorStop(1, rgba(col[0], col[1], col[2], 0));
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }

    // A little noise stops the soft gradients from banding.
    try {
      var img = g.getImageData(0, 0, c.width, c.height);
      var data = img.data;
      for (var n = 0; n < data.length; n += 4) {
        var jitter = (Math.random() - 0.5) * 6;
        data[n] += jitter;
        data[n + 1] += jitter;
        data[n + 2] += jitter;
      }
      g.putImageData(img, 0, 0);
    } catch (e) {
      /* canvas is not readable on some pages; the noise is only cosmetic */
    }

    return c;
  }

  // A tilted spiral galaxy: warm core, pink and violet arms, blue rim.
  // The disk is painted face-on once. Each frame it is turned and squashed,
  // so it spins around its own axis and not like a photo on a wall.
  function buildGalaxy(w, h) {
    var R = Math.min(w, h) * 0.34;
    var half = R * 1.16;
    var tilt = 0.5;
    var roll = -0.26;
    var px = Math.round(half * 2);

    var c = document.createElement('canvas');
    c.width = c.height = Math.max(2, px);
    var g = c.getContext('2d');
    g.translate(px / 2, px / 2);

    function armRGB(u) {
      var r;
      var gr;
      var b;
      var k;
      if (u < 0.35) {
        k = u / 0.35;
        r = 255;
        gr = Math.round(226 - k * 46);
        b = Math.round(242 - k * 22);
      } else if (u < 0.7) {
        k = (u - 0.35) / 0.35;
        r = Math.round(255 - k * 46);
        gr = Math.round(180 - k * 12);
        b = Math.round(220 + k * 35);
      } else {
        k = (u - 0.7) / 0.3;
        r = Math.round(209 - k * 69);
        gr = Math.round(168 + k * 12);
        b = 255;
      }
      return [r, gr, b];
    }

    // The line an arm follows: u = 0 at the core, 1 at the rim.
    function armAngle(phase, u) {
      return phase + Math.log(1 + u * 6.5) * 2.15;
    }

    // A speck of dust near an arm. spread is the angle it may drift from the arm.
    function dust(phase, u, spread, aMin, aMax) {
      var r = R * (0.05 + u * 0.95);
      var off = (Math.random() + Math.random() + Math.random() - 1.5) * spread;
      var ang = armAngle(phase, u) + off;
      var rgb = armRGB(u);
      g.fillStyle = rgba(rgb[0], rgb[1], rgb[2], rand(aMin, aMax) * (1.05 - u * 0.4));
      var s = Math.random() < 0.72 ? 1 : Math.random() < 0.85 ? 2 : 3;
      g.fillRect(Math.cos(ang) * r, Math.sin(ang) * r, s, s);
    }

    // Soft halo under the disk.
    var halo = g.createRadialGradient(0, 0, 0, 0, 0, half);
    halo.addColorStop(0, 'rgba(126, 132, 255, 0.2)');
    halo.addColorStop(0.55, 'rgba(96, 90, 230, 0.09)');
    halo.addColorStop(1, 'rgba(60, 60, 180, 0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(0, 0, half, 0, TAU);
    g.fill();

    // Dust first: broad, soft clouds that drift far from the arm line.
    for (var i = 0; i < 22000; i++) {
      var u = Math.pow(Math.random(), 0.75);
      dust((i % 2) * Math.PI, u, 0.14 + u * 0.46, 0.03, 0.1);
    }

    // Then the bright back of the arms, where the dust is dense.
    for (var j = 0; j < 9000; j++) {
      var ju = Math.pow(Math.random(), 0.7);
      dust((j % 2) * Math.PI, ju, 0.05 + ju * 0.1, 0.12, 0.45);
    }

    // Loose dust between the arms gives the disk some body.
    for (var f = 0; f < 5200; f++) {
      var fu = Math.pow(Math.random(), 0.9);
      var fr = R * (0.1 + fu * 0.9);
      var fa = Math.random() * TAU;
      var frgb = armRGB(fu);
      g.fillStyle = rgba(frgb[0], frgb[1], frgb[2], rand(0.025, 0.08));
      g.fillRect(Math.cos(fa) * fr, Math.sin(fa) * fr, Math.random() < 0.7 ? 1 : 2, 1);
    }

    // Bright pink knots where stars are born.
    for (var k = 0; k < 340; k++) {
      var ku = rand(0.14, 0.78);
      var ka = armAngle((k % 2) * Math.PI, ku) + rand(-0.09, 0.09);
      var kr = R * (0.05 + ku * 0.95) * (1 + rand(-0.03, 0.03));
      g.fillStyle = rgba(255, 138, 200, rand(0.2, 0.55));
      var ks = Math.random() < 0.8 ? 1 : 2;
      g.fillRect(Math.cos(ka) * kr, Math.sin(ka) * kr, ks, ks);
    }

    // The core, on top of everything else.
    var core = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.34);
    core.addColorStop(0, 'rgba(255, 252, 248, 0.95)');
    core.addColorStop(0.18, 'rgba(255, 226, 236, 0.6)');
    core.addColorStop(0.5, 'rgba(255, 178, 214, 0.22)');
    core.addColorStop(1, 'rgba(200, 150, 255, 0)');
    g.fillStyle = core;
    g.beginPath();
    g.arc(0, 0, R * 0.34, 0, TAU);
    g.fill();

    return { canvas: c, half: half, tilt: tilt, roll: roll };
  }

  function drawGalaxy(ctx, g, cx, cy, spin) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(g.roll);
    ctx.scale(1, g.tilt);
    ctx.rotate(spin);
    ctx.drawImage(g.canvas, -g.half, -g.half, g.half * 2, g.half * 2);
    ctx.restore();
  }

  function createUniverse(canvas, options) {
    if (!canvas) throw new Error('createUniverse: a canvas is needed');

    var opts = Object.assign(
      {
        starCount: 900,
        speed: 1,
        nebulaAlpha: 0.85,
        shootingStars: true,
        mouseParallax: true,
        galaxySpin: 0.05,
        drag: 7
      },
      options || {}
    );

    var ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    var width = 1;
    var height = 1;
    var dpr = 1;
    var nebula = null;
    var galaxy = null;

    var stars = [];
    var shots = [];
    var time = 0;
    var last = 0;
    var raf = 0;
    var running = false;

    var mouseX = 0;
    var mouseY = 0;
    var camX = 0;
    var camY = 0;
    var skyBoost = 0;

    var palettes = [
      [255, 255, 255],
      [196, 220, 255],
      [255, 226, 196]
    ];

    var reduceQuery = global.matchMedia
      ? global.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    var reduced = !!(reduceQuery && reduceQuery.matches);

    function buildStars() {
      var density = (width * height) / (1440 * 900);
      var count = Math.max(180, Math.round(opts.starCount * density));
      stars = [];
      for (var i = 0; i < count; i++) {
        var z = Math.pow(Math.random(), 1.6) * 0.95 + 0.05;
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          z: z,
          r: 0.25 + z * 1.25,
          a: 0.35 + z * 0.65,
          tw: rand(0.6, 2.2),
          phase: Math.random() * TAU,
          col: Math.random() < 0.72 ? 0 : Math.random() < 0.6 ? 1 : 2
        });
      }
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      var w = Math.max(1, Math.round(rect.width || global.innerWidth));
      var h = Math.max(1, Math.round(rect.height || global.innerHeight));
      dpr = Math.min(2, global.devicePixelRatio || 1);

      width = w;
      height = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildStars();
      nebula = buildNebula(w, h);
      galaxy = buildGalaxy(w, h);

      if (reduced) frame(0);
    }

    // Meteors always fall across the sky. A fast cursor only makes them faster.
    function spawnShot(boost) {
      boost = boost || 0;
      var angle = rand(0.18, 0.42) * Math.PI; // mostly downward, to the left
      var speed = rand(420, 780) * (1 + boost * 1.6);
      shots.push({
        x: rand(width * 0.15, width * 1.05),
        y: rand(-60, height * 0.55),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        fade: rand(0.55, 1.1),
        len: rand(0.09, 0.2)
      });
    }

    function draw(dt) {
      ctx.fillStyle = '#05060f';
      ctx.fillRect(0, 0, width, height);

      if (nebula) {
        ctx.globalAlpha = opts.nebulaAlpha;
        ctx.drawImage(nebula, 0, 0, width, height);
        ctx.globalAlpha = 1;
      }

      // The galaxy turns around its own tilted axis.
      if (galaxy) {
        drawGalaxy(ctx, galaxy, width * 0.74, height * 0.28, time * opts.galaxySpin);
      }

      var drift = 6 * opts.speed;
      var px = camX * 26;
      var py = camY * 18;

      // Bucket the stars by brightness and colour so we fill many at once.
      var buckets = [[], [], [], [], [], []];
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.x += drift * s.z * dt;
        if (s.x > width + 2) s.x -= width + 4;
        s.y += drift * 0.25 * s.z * dt;
        if (s.y > height + 2) s.y -= height + 4;

        var sx = (s.x + px * s.z) % width;
        if (sx < 0) sx += width;
        var sy = (s.y + py * s.z) % height;
        if (sy < 0) sy += height;

        var twinkle = 0.55 + 0.45 * Math.sin(time * s.tw + s.phase);
        var alpha = s.a * twinkle;
        var b = Math.min(5, Math.max(0, Math.floor(alpha * 6)));

        buckets[b].push(sx, sy, s.r, s.col);
      }

      for (var bi = 0; bi < 6; bi++) {
        var list = buckets[bi];
        if (!list.length) continue;
        ctx.globalAlpha = 0.14 + bi * 0.17;
        for (var ci = 0; ci < 3; ci++) {
          var path = new Path2D();
          var used = false;
          for (var k = 0; k < list.length; k += 4) {
            if (list[k + 3] !== ci) continue;
            path.moveTo(list[k] + list[k + 2], list[k + 1]);
            path.arc(list[k], list[k + 1], list[k + 2], 0, TAU);
            used = true;
          }
          if (!used) continue;
          var c = palettes[ci];
          ctx.fillStyle = 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
          ctx.fill(path);
        }
      }
      ctx.globalAlpha = 1;

      // Shooting stars. The cursor speed stretches their step.
      var speedMul = 1 + skyBoost * 1.8;
      for (var j = shots.length - 1; j >= 0; j--) {
        var sh = shots[j];
        sh.x += sh.vx * dt * speedMul;
        sh.y += sh.vy * dt * speedMul;
        sh.life -= dt * sh.fade;
        if (sh.life <= 0) {
          shots.splice(j, 1);
          continue;
        }
        var tx = sh.x - sh.vx * sh.len;
        var ty = sh.y - sh.vy * sh.len;
        var grad = ctx.createLinearGradient(sh.x, sh.y, tx, ty);
        grad.addColorStop(0, rgba(255, 255, 255, 0.95 * sh.life));
        grad.addColorStop(0.35, rgba(190, 215, 255, 0.35 * sh.life));
        grad.addColorStop(1, 'rgba(190, 215, 255, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
    }

    function frame(now) {
      if (!running && !reduced) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      time += dt;

      if (opts.mouseParallax) {
        var ease = 1 - Math.pow(0.001, dt);
        camX += (mouseX - camX) * ease;
        camY += (mouseY - camY) * ease;
      }

      // Cursor speed fades out when the pointer stops.
      var decay = Math.pow(0.02, dt);
      pointer.vx *= decay;
      pointer.vy *= decay;

      var cursorSpeed = Math.sqrt(pointer.vx * pointer.vx + pointer.vy * pointer.vy);
      var boost = Math.min(1, cursorSpeed / 1400);
      skyBoost += (boost - skyBoost) * (1 - Math.pow(0.02, dt));

      if (opts.shootingStars && dt > 0) {
        var rate = 0.22 + 1.6 * Math.pow(boost, 1.2);
        if (shots.length < 70 && Math.random() < dt * rate) spawnShot(boost);
      }

      draw(dt);
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduced) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    var pointer = { x: 0, y: 0, vx: 0, vy: 0, t: 0 };

    function onPointer(e) {
      if (e.pointerType === 'touch') return;

      var now = e.timeStamp || (global.performance ? global.performance.now() : 0);
      var gap = pointer.t ? Math.max(8, now - pointer.t) / 1000 : 0;

      if (gap) {
        pointer.vx = (e.clientX - pointer.x) / gap;
        pointer.vy = (e.clientY - pointer.y) / gap;
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.t = now;

      if (opts.mouseParallax) {
        mouseX = (e.clientX / global.innerWidth) * 2 - 1;
        mouseY = (e.clientY / global.innerHeight) * 2 - 1;
      }
    }

    function onReducedChange() {
      reduced = !!reduceQuery.matches;
      if (reduced) {
        stop();
        frame(0);
      } else {
        start();
      }
    }

    var api = {
      start: start,
      stop: stop,
      resize: function () {
        resize();
        draw(0);
      },
      destroy: function () {
        stop();
        global.removeEventListener('resize', resize);
        global.removeEventListener('pointermove', onPointer);
        document.removeEventListener('visibilitychange', onVisibility);
        if (reduceQuery && reduceQuery.removeEventListener) {
          reduceQuery.removeEventListener('change', onReducedChange);
        }
      }
    };

    resize();
    global.addEventListener('resize', resize);
    global.addEventListener('pointermove', onPointer);
    document.addEventListener('visibilitychange', onVisibility);
    if (reduceQuery && reduceQuery.addEventListener) {
      reduceQuery.addEventListener('change', onReducedChange);
    }

    if (reduced) frame(0);
    else start();

    return api;
  }

  global.createUniverse = createUniverse;

  // Auto start when a canvas with id="universe" is on the page.
  function autoInit() {
    var canvas = document.getElementById('universe');
    if (canvas) global.universe = createUniverse(canvas);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit);
  } else {
    autoInit();
  }
})(window);
