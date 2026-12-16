(() => {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ext = 'target="_blank" rel="noopener"';
  const arrow = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M8 7h9v9"/></svg>';

  /* ---------- Socials ---------- */
  const icons = {
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.2c-.3 0-1.3-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3v2.2H7.5V12h2.8v10H14V12h2.8l.4-3.5z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.6 8.65 21 11.1 21 14.3V21h-4v-5.9c0-1.4 0-3.2-1.95-3.2s-2.25 1.5-2.25 3.1v6H9z"/></svg>',
    orcid: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zM8.3 17.3H6.9V8.2h1.4v9.1zM7.6 7.1a.9.9 0 110-1.8.9.9 0 010 1.8zm9.8 5.6c0 2.6-1.8 4.6-4.7 4.6H9.9V8.2h2.8c2.9 0 4.7 2 4.7 4.5zm-1.5 0c0-1.8-1.1-3.2-3.3-3.2h-1.3V16h1.3c2.2 0 3.3-1.5 3.3-3.3z"/></svg>',
    iriic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>',
  };
  const labels = { facebook: "Facebook", linkedin: "LinkedIn", orcid: "ORCID", iriic: "IRIIC profile", email: "Email" };
  const socialHTML = Object.entries(S.socials)
    .filter(([, u]) => u)
    .map(([k, u]) => `<a href="${u}" ${k === "email" ? "" : ext} aria-label="${labels[k]}" title="${labels[k]}">${icons[k]}</a>`)
    .join("");
  $$("[data-socials]").forEach((el) => (el.innerHTML = socialHTML));
  $("#yr").textContent = new Date().getFullYear();

  /* ---------- Render content ---------- */
  const catName = { genai: "Generative AI", health: "Digital Health", neuro: "BCI & Neuro", assist: "Assistive Tech", public: "Public Systems" };
  const statusName = { live: ["live", "Deployed"], comm: ["comm", "Commercializing"], rd: ["", "R&D"] };
  $("#projGrid").innerHTML = S.projects
    .map((p, i) => {
      const [cls, lbl] = statusName[p.s];
      return `<article class="card proj reveal" data-d="${i % 3}" data-c="${p.c}">
        <div class="proj-top"><span class="cat ${p.c}">${catName[p.c]}</span><span class="status ${cls}">${lbl}</span></div>
        <h4>${p.n}</h4><p>${p.d}</p></article>`;
    })
    .join("");

  const tl = $("#timeline");
  tl.insertAdjacentHTML(
    "beforeend",
    S.timeline.map((e) => `<div class="tl-item"><div class="tl-date">${e.d}</div><div class="tl-body reveal"><h4>${e.t}</h4><div class="org">${e.o}</div><p>${e.p}</p></div></div>`).join("")
  );

  const medal = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 15l-3.5 2 1-4-3-2.7 4-.3L12 6l1.5 4 4 .3-3 2.7 1 4z"/></svg>';
  $("#awardsMajor").innerHTML = S.awardsMajor
    .map((a, i) => `<div class="card award reveal" data-d="${i}"><span class="medal">${medal}</span><span class="yr">${a.y}</span><h4>${a.t}</h4><p>${a.p}</p><span class="rare">${a.r}</span></div>`)
    .join("");
  $("#awardsList").innerHTML = S.awardsOther.map(([y, t]) => `<div><b>${y}</b><span>${t}</span></div>`).join("");

  $("#pubFeat").innerHTML = S.pubFeatured
    .map((p, i) => `<article class="card pub-feat reveal" data-d="${i}"><span class="venue">${p.v}</span><h4>${p.t}</h4><p>${p.a}</p><div class="if"><span>${p.m}</span><a href="${p.u}" ${ext}>Read paper →</a></div></article>`)
    .join("");

  const years = ["All", ...new Set(S.pubs.map((p) => (p.y >= 2023 ? String(p.y) : "Earlier")))];
  $("#pubFilters").innerHTML = years.map((y, i) => `<button class="filter${i ? "" : " active"}" data-y="${y}">${y}</button>`).join("");
  let pubYear = "All";
  const PAGE = 10;
  let showAll = false;
  const renderPubs = () => {
    const q = $("#pubQuery").value.trim().toLowerCase();
    const list = S.pubs.filter((p) => {
      const yk = p.y >= 2023 ? String(p.y) : "Earlier";
      return (pubYear === "All" || yk === pubYear) && (!q || (p.t + " " + p.v).toLowerCase().includes(q));
    });
    const shown = showAll || q || pubYear !== "All" ? list : list.slice(0, PAGE);
    $("#pubList").innerHTML =
      shown
        .map(
          (p) => `<div class="pub"><span class="y">${p.y}</span><div><div class="t">${p.t}</div><div class="v">${p.v}${p.q ? ` · <span class="q">${p.q}</span>` : ""}${p.k === "book" ? ' · <span class="q">Book chapter</span>' : ""}</div></div>${p.u ? `<a class="doi" href="${p.u}" ${ext}>DOI ↗</a>` : "<span></span>"}</div>`
        )
        .join("") +
      (shown.length < list.length ? `<div class="pub-more"><button class="btn btn-ghost" id="pubMore">Show all ${list.length} selected papers</button></div>` : "") +
      (!list.length ? '<p style="color:var(--muted);padding:24px 0">No papers match your search.</p>' : "");
    const more = $("#pubMore");
    if (more) more.onclick = () => ((showAll = true), renderPubs());
  };
  $("#pubQuery").addEventListener("input", renderPubs);
  $("#pubFilters").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    $$("#pubFilters .filter").forEach((x) => x.classList.toggle("active", x === b));
    pubYear = b.dataset.y;
    renderPubs();
  });
  renderPubs();

  $("#grants").innerHTML = S.grants
    .map((g, i) => `<div class="card grant reveal" data-d="${i % 3}"><div class="amt">${g.a}</div><div class="funder">${g.f}</div><h4>${g.t}</h4><div class="role">${g.r}</div></div>`)
    .join("");
  $("#policyList").innerHTML = S.policy.map(([b, t]) => `<div class="policy-item"><span class="badge">${b}</span><p>${t}</p></div>`).join("");
  $("#talks").innerHTML = S.talks.map(([d, t, p]) => `<div class="talk"><span class="d">${d}</span><div><h5>${t}</h5><p>${p}</p></div></div>`).join("");
  $("#press-grid").innerHTML = S.press
    .map((p, i) => `<a class="card grant reveal" data-d="${i % 3}" href="${p.u}" ${ext}><div class="funder">${p.a} · ${p.f}</div><h4 style="font-family:var(--serif);font-size:21px">${p.t}</h4><div class="role" style="color:var(--gold);display:flex;gap:6px;align-items:center">Read ${arrow}</div></a>`)
    .join("");
  $("#collab").innerHTML = S.collab.map(([n, o]) => `<div><b>${n}</b><span>${o}</span></div>`).join("");

  /* ---------- Project filter ---------- */
  $("#projFilters").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    $$("#projFilters .filter").forEach((x) => x.classList.toggle("active", x === b));
    const f = b.dataset.f;
    $$("#projGrid .proj").forEach((c) => c.classList.toggle("hide", f !== "all" && c.dataset.c !== f));
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => en.isIntersecting && (en.target.classList.add("in"), io.unobserve(en.target))),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal, .tl-item").forEach((el) => io.observe(el));

  /* ---------- Counters ---------- */
  const cio = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target, end = +el.dataset.count, t0 = performance.now(), dur = 1800;
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / dur);
          el.textContent = Math.round(end * (1 - Math.pow(1 - k, 4)));
          if (k < 1) requestAnimationFrame(tick);
        };
        reduce ? (el.textContent = end) : requestAnimationFrame(tick);
        cio.unobserve(el);
      }),
    { threshold: 0.6 }
  );
  $$("[data-count]").forEach((el) => cio.observe(el));

  /* ---------- Typed roles ---------- */
  const typed = $("#typed");
  if (!reduce) {
    let ri = 0, ci = S.roles[0].length, del = true;
    const step = () => {
      const word = S.roles[ri];
      if (del) {
        ci--;
        if (ci === 0) { del = false; ri = (ri + 1) % S.roles.length; }
      } else {
        ci++;
        if (ci === S.roles[ri].length) { del = true; typed.textContent = S.roles[ri]; return setTimeout(step, 2000); }
      }
      typed.textContent = (del ? word : S.roles[ri]).slice(0, ci);
      setTimeout(step, del ? 40 : 75);
    };
    setTimeout(step, 2400);
  }

  /* ---------- Nav, progress, timeline fill, to-top ---------- */
  const nav = $("#nav"), prog = $("#progress"), toTop = $("#toTop"), fill = $("#tlFill");
  const sections = $$("main section[id]");
  const links = $$(".nav-links a[href^='#']");
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle("scrolled", y > 20);
    prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    toTop.classList.toggle("show", y > 800);
    const r = tl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
    fill.style.height = `${p * (r.height - 16)}px`;
    let cur = "";
    sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = s.id; });
    links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.onclick = () => scrollTo({ top: 0, behavior: "smooth" });

  const menuBtn = $("#menuBtn"), navLinks = $("#navLinks");
  menuBtn.onclick = () => navLinks.classList.toggle("open");
  links.forEach((a) => a.addEventListener("click", () => navLinks.classList.remove("open")));

  /* ---------- Cursor glow + card spotlight ---------- */
  const glow = $("#glow");
  addEventListener("pointermove", (e) => {
    glow.style.left = e.clientX + "px";
    glow.style.top = e.clientY + "px";
    const card = e.target.closest(".card");
    if (card) {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    }
  });

  /* ---------- Neural network canvas ---------- */
  const cv = $("#neural"), ctx = cv.getContext("2d");
  let W, H, nodes = [], mouse = { x: -999, y: -999 }, running = true;
  const DPR = Math.min(devicePixelRatio || 1, 2);
  const init = () => {
    W = cv.offsetWidth; H = cv.offsetHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.min(110, Math.floor((W * H) / 14000));
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6, g: Math.random() < 0.18,
    }));
  };
  const draw = () => {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      if (!reduce) { a.x += a.vx; a.y += a.vy; }
      if (a.x < 0 || a.x > W) a.vx *= -1;
      if (a.y < 0 || a.y > H) a.vy *= -1;
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < 160) { a.x += (a.x - mouse.x) * 0.006; a.y += (a.y - mouse.y) * 0.006; }
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) {
          ctx.strokeStyle = a.g || b.g ? `rgba(233,183,100,${(1 - d / 130) * 0.35})` : `rgba(61,214,198,${(1 - d / 130) * 0.22})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      ctx.fillStyle = a.g ? "rgba(246,217,163,.9)" : "rgba(160,235,225,.7)";
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(draw);
  };
  init();
  draw();
  addEventListener("resize", init);
  cv.parentElement.addEventListener("pointermove", (e) => {
    const r = cv.getBoundingClientRect();
    mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
  });
  new IntersectionObserver(([en]) => {
    const was = running;
    running = en.isIntersecting;
    if (running && !was) draw();
  }).observe(cv);
})();
