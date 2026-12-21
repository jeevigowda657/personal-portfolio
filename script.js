$(document).ready(function () {
  $("#year").text(new Date().getFullYear());

  // Highlight active page in navbar
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  $(".nav-links a").each(function () {
    const href = $(this).attr("href");
    if (href === currentPage) {
      $(this).addClass("active");
    }
  });

  // Mobile menu toggle
  $(".menu-toggle").on("click", function () {
    $(".nav-links").toggleClass("open");
  });

  $(".nav-links a").on("click", function () {
    $(".nav-links").removeClass("open");
  });

  // Project category filter (projects.html)
  $(".filter-btn").on("click", function () {
    const filter = $(this).data("filter");
    $(".filter-btn").removeClass("active");
    $(this).addClass("active");

    if (filter === "all") {
      $(".project-card").fadeIn(200);
    } else {
      $(".project-card").each(function () {
        const cats = String($(this).data("category") || "").split(/\s+/);
        if (cats.includes(filter)) {
          $(this).fadeIn(200);
        } else {
          $(this).fadeOut(160);
        }
      });
    }
  });

  // Bio-data declaration toggle (biodata.html)
  $("#toggleDeclBtn").on("click", function () {
    $("#declarationText").slideToggle(240);
  });

  // Print / Save Resume as PDF (resume.html)
  $("#printResumeBtn").on("click", function () {
    window.print();
  });

  // Contact form validation + $.parseJSON() demo (contact.html)
  $("#contactForm").on("submit", function (e) {
    e.preventDefault();

    const name = $("#fullName").val().trim();
    const email = $("#email").val().trim();
    const subject = $("#subject").val().trim();
    const message = $("#message").val().trim();
    let valid = true;

    $(".error-msg").hide().text("");

    if (name.length < 2) {
      $("#nameError").text("Enter at least 2 characters.").show();
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      $("#emailError").text("Enter a valid email address.").show();
      valid = false;
    }
    if (subject.length < 3) {
      $("#subjectError").text("Enter a subject.").show();
      valid = false;
    }
    if (message.length < 10) {
      $("#messageError").text("Enter at least 10 characters.").show();
      valid = false;
    }
    if (!valid) return;

    const jsonPayload = JSON.stringify({
      name,
      email,
      subject,
      message,
      submittedAt: new Date().toLocaleString()
    });

    const parsed = $.parseJSON(jsonPayload);

    $("#outName").text(parsed.name);
    $("#outEmail").text(parsed.email);
    $("#outSubject").text(parsed.subject);
    $("#outMessage").text(parsed.message);
    $("#outTime").text(parsed.submittedAt);

    if ($("#outJson").length) {
      $("#outJson").text(JSON.stringify(parsed, null, 2));
    }

    $("#formOutput").slideDown(240);
  });
});

// 3D Cube Avatar + 4D Tesseract / 3D Octahedron Canvas + Spring-Damped Card Tilt
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Upgrade standalone .profile-photo inside .profile-card to .cube-stage (skips if .cube-stage already exists)
  const heroPhoto = document.querySelector(".profile-card .profile-photo");
  if (heroPhoto && !document.querySelector(".profile-card .cube-stage")) {
    const src = heroPhoto.getAttribute("src");
    const alt = heroPhoto.getAttribute("alt") || "Profile";
    const stage = document.createElement("div");
    stage.className = "cube-stage";
    stage.innerHTML = `
      <div class="cube-3d">
        <div class="cube-face cube-front"><img src="${src}" alt="${alt}"></div>
        <div class="cube-face cube-back"><img src="${src}" alt="${alt}"></div>
        <div class="cube-face cube-right"><img src="${src}" alt="${alt}"></div>
        <div class="cube-face cube-left"><img src="${src}" alt="${alt}"></div>
        <div class="cube-face cube-top"><span>CSE</span></div>
        <div class="cube-face cube-bottom"><span>9.1</span></div>
      </div>
    `;
    heroPhoto.replaceWith(stage);
  }

  const canvas = document.createElement("canvas");
  canvas.id = "scene3d-canvas";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);
  let pointerX = 0;
  let pointerY = 0;
  let angle = 0;

  const vertices4D = [];
  for (let i = 0; i < 16; i++) {
    vertices4D.push([
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1
    ]);
  }

  const tesseractEdges = [];
  for (let i = 0; i < 16; i++) {
    for (let j = i + 1; j < 16; j++) {
      const diff = i ^ j;
      if (diff && (diff & (diff - 1)) === 0) {
        tesseractEdges.push([i, j]);
      }
    }
  }

  const octaVerts = [
    [1, 0, 0], [-1, 0, 0],
    [0, 1, 0], [0, -1, 0],
    [0, 0, 1], [0, 0, -1]
  ];
  const octaEdges = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2]
  ];

  const particles = Array.from({ length: 110 }, () => ({
    x: (Math.random() - 0.5) * 2.2,
    y: (Math.random() - 0.5) * 2.2,
    z: Math.random() * 2.2 + 0.25,
    s: Math.random() * 2 + 0.6,
    hue: Math.random() > 0.5 ? "16, 185, 129" : "245, 158, 11"
  }));

  window.addEventListener("resize", () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  window.addEventListener("pointermove", (e) => {
    pointerX = (e.clientX / w - 0.5) * 2;
    pointerY = (e.clientY / h - 0.5) * 2;
  }, { passive: true });

  window.addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    document.documentElement.style.setProperty("--scroll-p", progress.toFixed(4));
  }, { passive: true });

  const rotXW = (p, t) => {
    const c = Math.cos(t), s = Math.sin(t);
    return [p[0] * c - p[3] * s, p[1], p[2], p[0] * s + p[3] * c];
  };

  const rotYZ = (p, t) => {
    const c = Math.cos(t), s = Math.sin(t);
    return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c, p[3]];
  };

  const rot3D = ([x, y, z], ax, ay) => {
    const cy = Math.cos(ay), sy = Math.sin(ay);
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const cx = Math.cos(ax), sx = Math.sin(ax);
    return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
  };

  const render = () => {
    ctx.clearRect(0, 0, w, h);
    angle += 0.009;

    for (const pt of particles) {
      pt.z -= 0.006;
      if (pt.z <= 0.15) pt.z = 2.35;
      const px = ((pt.x + pointerX * 0.24) / pt.z) * Math.min(w, h) * 0.55 + w * 0.5;
      const py = ((pt.y + pointerY * 0.24) / pt.z) * Math.min(w, h) * 0.55 + h * 0.5;
      const r = Math.max(0.6, (2.45 - pt.z) * pt.s);
      ctx.fillStyle = `rgba(${pt.hue}, ${Math.min(0.85, (2.4 - pt.z) * 0.34)})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tScale = Math.min(w, h) * 0.175;
    const tProj = vertices4D.map((v) => {
      let p = rotXW(v, angle + pointerX * 0.75);
      p = rotYZ(p, angle * 0.72 + pointerY * 0.75);
      const wf = 2.25 / (2.25 - p[3]);
      const zf = 3.5 / (3.5 - p[2] * wf);
      return [p[0] * wf * zf * tScale + w * 0.76, p[1] * wf * zf * tScale + h * 0.36];
    });
    ctx.strokeStyle = "rgba(168, 85, 247, 0.44)";
    ctx.lineWidth = 1.4;
    for (const [a, b] of tesseractEdges) {
      ctx.beginPath();
      ctx.moveTo(tProj[a][0], tProj[a][1]);
      ctx.lineTo(tProj[b][0], tProj[b][1]);
      ctx.stroke();
    }

    const oScale = Math.min(w, h) * 0.12;
    const oProj = octaVerts.map((v) => {
      const [x, y, z] = rot3D(v, -angle * 1.25 + pointerY, angle * 1.1 + pointerX);
      const f = 3.2 / (3.2 - z);
      return [x * f * oScale + w * 0.22, y * f * oScale + h * 0.68];
    });
    ctx.strokeStyle = "rgba(16, 185, 129, 0.48)";
    ctx.lineWidth = 1.5;
    for (const [a, b] of octaEdges) {
      ctx.beginPath();
      ctx.moveTo(oProj[a][0], oProj[a][1]);
      ctx.lineTo(oProj[b][0], oProj[b][1]);
      ctx.stroke();
    }

    requestAnimationFrame(render);
  };
  render();

  // Spring-damped 3D card tilt
  document.querySelectorAll(".card, .profile-card").forEach((el) => {
    let curRx = 0, curRy = 0, curTz = 0;
    let tgtRx = 0, tgtRy = 0, tgtTz = 0;
    let frame = null;

    const tick = () => {
      curRx += (tgtRx - curRx) * 0.18;
      curRy += (tgtRy - curRy) * 0.18;
      curTz += (tgtTz - curTz) * 0.18;
      el.style.setProperty("--rx", `${curRx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${curRy.toFixed(2)}deg`);
      el.style.setProperty("--tz", `${curTz.toFixed(1)}px`);

      if (
        Math.abs(tgtRx - curRx) > 0.05 ||
        Math.abs(tgtRy - curRy) > 0.05 ||
        Math.abs(tgtTz - curTz) > 0.2
      ) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = null;
      }
    };

    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      tgtRy = nx * 20;
      tgtRx = -ny * 18;
      tgtTz = 28;
      if (!frame) frame = requestAnimationFrame(tick);
    });

    el.addEventListener("pointerleave", () => {
      tgtRx = 0;
      tgtRy = 0;
      tgtTz = 0;
      if (!frame) frame = requestAnimationFrame(tick);
    });
  });
})();