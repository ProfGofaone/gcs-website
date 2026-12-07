/* Gab Carpentry Solutions website: 3D logo in the home page hero.
   Copyright (c) 2026 Gab Carpentry Solutions (Pty) Ltd. All rights reserved.
   The GCS mark (steel roof with chimney, walnut hammer) is built from the
   logo's outline, extruded, and assembled on load. It turns with the pointer. */

(function () {
  var stage = document.getElementById("hero-3d");
  if (!stage || typeof THREE === "undefined") return;

  var test = document.createElement("canvas");
  var gl = test.getContext("webgl2") || test.getContext("webgl");
  if (!gl) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Logo outline in the logo's own pixel space, converted to scene units */
  var S = 160, CX = 1120, CY = 470;
  function shapeFrom(points) {
    var s = new THREE.Shape();
    points.forEach(function (p, i) {
      var x = (p[0] - CX) / S, y = (CY - p[1]) / S;
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    });
    s.closePath();
    return s;
  }

  var steelRoof = [[1130, 248], [1480, 690], [1290, 690], [1290, 650], [1372, 650],
                   [1130, 344], [1077, 412], [1030, 375]];
  var chimney = [[1246, 352], [1290, 352], [1290, 430], [1246, 430]];
  var chimneyCap = [[1234, 340], [1302, 340], [1302, 356], [1234, 356]];
  var handle = [[760, 690], [1258, 690], [1258, 650], [862, 650], [1012, 548], [962, 508]];
  var head = [[818, 428], [850, 414], [900, 408], [955, 414], [1000, 430], [1035, 455],
              [1058, 488], [1070, 520], [1076, 555], [1072, 585], [1052, 600], [1030, 598],
              [1018, 585], [1010, 560], [998, 540], [975, 522], [945, 505], [915, 486],
              [885, 466], [855, 452], [830, 446], [818, 440]];
  var ferruleA = [[1258, 644], [1270, 644], [1270, 696], [1258, 696]];
  var ferruleB = [[1277, 644], [1289, 644], [1289, 696], [1277, 696]];

  function extrude(points, depth, bevel) {
    var g = new THREE.ExtrudeGeometry(shapeFrom(points), {
      depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
      bevelSegments: 3, curveSegments: 8
    });
    g.translate(0, 0, -depth / 2);
    g.computeVertexNormals();
    return g;
  }

  /* Walnut texture drawn on a canvas */
  function woodTexture() {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    var x = c.getContext("2d");
    var grad = x.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#6b3a26"); grad.addColorStop(0.5, "#5a2f1e"); grad.addColorStop(1, "#6e3d28");
    x.fillStyle = grad; x.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 140; i++) {
      var y = Math.random() * 512;
      x.strokeStyle = "rgba(" + (30 + Math.random() * 40 | 0) + "," + (12 + Math.random() * 18 | 0) + ",8," + (0.15 + Math.random() * 0.3) + ")";
      x.lineWidth = 0.6 + Math.random() * 2.2;
      x.beginPath();
      x.moveTo(0, y);
      for (var px = 0; px <= 512; px += 32) x.lineTo(px, y + Math.sin(px / 60 + i) * 4 + (Math.random() - 0.5) * 2);
      x.stroke();
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(0.35, 1.4);
    t.rotation = 0.62;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  /* Brushed steel bump */
  function brushedTexture() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var x = c.getContext("2d");
    x.fillStyle = "#808080"; x.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 900; i++) {
      var v = 100 + Math.random() * 60 | 0;
      x.fillStyle = "rgba(" + v + "," + v + "," + v + ",0.35)";
      x.fillRect(Math.random() * 256, Math.random() * 256, 40 + Math.random() * 120, 1);
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    t.rotation = -0.9;
    return t;
  }

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute("aria-hidden", "true");

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.1, 8.6);

  /* Studio reflections for the steel: a navy room with bright and gold panels */
  var pmrem = new THREE.PMREMGenerator(renderer);
  var room = new THREE.Scene();
  room.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0x3a4a60, side: THREE.BackSide })));
  function panel(w, h, color, pos, rot) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: color, side: THREE.DoubleSide }));
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    room.add(m);
  }
  panel(14, 4, 0xffffff, [0, 8, 2], [Math.PI / 2, 0, 0]);
  panel(5, 12, 0xffffff, [-8, 1, 3], [0, Math.PI / 2, 0]);
  panel(3, 12, 0x10161f, [-8, 1, -4], [0, Math.PI / 2, 0]);
  panel(5, 9, 0xe2c489, [8, 0, -2], [0, -Math.PI / 2, 0]);
  panel(12, 3, 0xc8d2de, [0, 0, 9], [0, Math.PI, 0]);
  panel(10, 3, 0x0b1018, [0, -7, 2], [-Math.PI / 2, 0, 0]);
  scene.environment = pmrem.fromScene(room, 0.03).texture;

  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  var key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(-3, 4, 6);
  scene.add(key);
  var rim = new THREE.PointLight(0xe2c489, 2.2, 20);
  rim.position.set(3.5, 1.5, -3);
  scene.add(rim);

  var steel = new THREE.MeshStandardMaterial({
    color: 0xeef1f5, metalness: 1, roughness: 0.24, envMapIntensity: 1.35,
    bumpMap: brushedTexture(), bumpScale: 0.006
  });
  var wood = new THREE.MeshStandardMaterial({
    map: woodTexture(), metalness: 0, roughness: 0.48, envMapIntensity: 0.6
  });

  var mark = new THREE.Group();
  scene.add(mark);

  var roof = new THREE.Group();
  roof.add(new THREE.Mesh(extrude(steelRoof, 0.32, 0.03), steel));
  roof.add(new THREE.Mesh(extrude(chimney, 0.3, 0.02), steel));
  roof.add(new THREE.Mesh(extrude(chimneyCap, 0.38, 0.015), steel));
  mark.add(roof);

  /* The hammer swings about the bottom-left corner of the base */
  var pivotX = (760 - CX) / S, pivotY = (CY - 690) / S;
  var hammerPivot = new THREE.Group();
  hammerPivot.position.set(pivotX, pivotY, 0);
  var hammer = new THREE.Group();
  hammer.position.set(-pivotX, -pivotY, 0);
  hammer.add(new THREE.Mesh(extrude(handle, 0.3, 0.03), wood));
  hammer.add(new THREE.Mesh(extrude(head, 0.36, 0.035), wood));
  hammerPivot.add(hammer);
  mark.add(hammerPivot);

  var ferrules = new THREE.Group();
  ferrules.add(new THREE.Mesh(extrude(ferruleA, 0.38, 0.01), steel));
  ferrules.add(new THREE.Mesh(extrude(ferruleB, 0.38, 0.01), steel));
  mark.add(ferrules);

  stage.appendChild(renderer.domElement);
  stage.classList.add("is-3d");

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 520 ? 10.4 : (w / h < 0.9 ? 10.5 : 8.6);
    camera.updateProjectionMatrix();
    draw();
  }

  /* Pointer: turn the mark toward the pointer, or by dragging on touch */
  var target = { x: 0, y: 0 }, current = { x: 0, y: 0 };
  var hero = stage.closest(".hero") || document.body;
  hero.addEventListener("pointermove", function (e) {
    var r = stage.getBoundingClientRect();
    var nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    var ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    target.y = Math.max(-1, Math.min(1, nx)) * 0.55;
    target.x = Math.max(-1, Math.min(1, ny)) * 0.3;
  });
  hero.addEventListener("pointerleave", function () { target.x = 0; target.y = 0; });

  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function back(t) { var c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }

  var start = null, running = false, visible = true, raf = 0;

  function pose(elapsed) {
    var tRoof = Math.min(1, elapsed / 1100);
    var tHammer = Math.min(1, Math.max(0, (elapsed - 500) / 1000));
    var tFerrule = Math.min(1, Math.max(0, (elapsed - 1300) / 400));

    roof.position.y = (1 - ease(tRoof)) * 2.6;
    roof.rotation.z = (1 - ease(tRoof)) * -0.35;

    hammerPivot.rotation.z = (1 - back(tHammer)) * 1.5;
    hammerPivot.scale.setScalar(tHammer === 0 ? 0.001 : 1);

    ferrules.scale.set(1, Math.max(0.001, ease(tFerrule)), 1);
  }

  function draw() { renderer.render(scene, camera); }

  function frame(now) {
    if (start === null) start = now;
    var elapsed = now - start;
    pose(elapsed);

    current.x += (target.x - current.x) * 0.06;
    current.y += (target.y - current.y) * 0.06;
    var idle = elapsed / 1000;
    mark.rotation.y = current.y + Math.sin(idle * 0.45) * 0.22;
    mark.rotation.x = current.x + Math.sin(idle * 0.6) * 0.04;
    mark.position.y = Math.sin(idle * 0.9) * 0.05;

    draw();
    if (running) raf = requestAnimationFrame(frame);
  }

  function play() {
    if (running || reduce || !visible || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }
  function pause() { running = false; cancelAnimationFrame(raf); }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) play(); else pause();
    });
    io.observe(stage);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pause(); else play();
  });

  var ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();

  if (reduce) {
    pose(5000);
    mark.rotation.y = -0.25;
    draw();
  } else {
    play();
  }
})();
