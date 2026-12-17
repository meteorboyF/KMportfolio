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
      return `<article class="card proj reveal" data-d="${i % 3}" data-c="${p.c}" data-i="${i}" role="button" tabindex="0" aria-label="${p.n} — view details">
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
    .map((p, i) => `<a class="card grant press-card reveal" data-d="${i % 3}" href="${p.u}" ${ext}><div class="funder" style="margin-top:0">${p.a} · ${p.f}</div><h4>${p.t}</h4><div class="role">Read article ${arrow}</div></a>`)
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

  /* ---------- Project detail modal ---------- */
  const modal = $("#projModal");
  let cur = 0, lastFocus = null;
  const visible = () => $$("#projGrid .proj:not(.hide)").map((c) => +c.dataset.i);
  const fillModal = (i) => {
    cur = i;
    const p = S.projects[i], info = S.projectInfo[p.n] || { x: [], l: [] };
    const [cls, lbl] = statusName[p.s];
    $("#pmCat").className = "cat " + p.c;
    $("#pmCat").textContent = catName[p.c];
    $("#pmStatus").className = "status " + cls;
    $("#pmStatus").textContent = lbl;
    $("#pmTitle").textContent = p.n;
    $("#pmDesc").textContent = p.d;
    $("#pmNotes").innerHTML = info.x.map((x) => `<li>${x}</li>`).join("");
    $("#pmLinksWrap").hidden = !info.l.length;
    $("#pmLinks").innerHTML = info.l.map(([t, u]) => `<a href="${u}" ${ext}>${t}</a>`).join("");
  };
  const openModal = (i) => {
    lastFocus = document.activeElement;
    fillModal(i);
    modal.hidden = false;
    document.body.classList.add("locked");
    window.__lenis && window.__lenis.stop();
    $("#cursorView").classList.remove("on");
    $(".modal-close", modal).focus();
  };
  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove("locked");
    window.__lenis && window.__lenis.start();
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  const step = (d) => {
    const v = visible(), k = v.indexOf(cur);
    fillModal(v[(k + d + v.length) % v.length]);
    $(".modal-panel", modal).scrollTop = 0;
  };
  $("#projGrid").addEventListener("click", (e) => {
    const c = e.target.closest(".proj");
    if (c) openModal(+c.dataset.i);
  });
  $("#projGrid").addEventListener("keydown", (e) => {
    const c = e.target.closest(".proj");
    if (c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openModal(+c.dataset.i); }
  });
  modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
  $("#pmPrev").onclick = () => step(-1);
  $("#pmNext").onclick = () => step(1);
  addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });

  /* ---------- Split headings into words ---------- */
  const splitWords = (el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(" "));
            const w = document.createElement("span");
            w.className = "w";
            w.innerHTML = `<span style="--i:${i++}"></span>`;
            w.firstChild.textContent = part;
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR" && !n.classList.contains("phd")) walk(n);
      });
    };
    walk(el);
  };
  if (!reduce) $$(".hero h1, .section h2, .section-head h2, .feature-copy h3").forEach(splitWords);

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

  /* ---------- Nav, progress, timeline fill, to-top ---------- */
  const nav = $("#nav"), prog = $("#progress"), toTop = $("#toTop"), fill = $("#tlFill");
  const sections = $$("main section[id]");
  const links = $$(".nav-links a[href^='#']");
  const pin = $("#awardsPin"), track = $("#awardsMajor"), pinBar = $("#pinBar"), heroImg = $(".portrait img");
  let travel = 0;
  const sizePin = () => {
    if (innerWidth > 1000) {
      track.style.transform = "";
      travel = Math.max(0, track.scrollWidth - innerWidth);
      pin.style.height = $(".pin-sticky", pin).offsetHeight + travel + "px";
    } else { travel = 0; pin.style.height = ""; }
  };
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (travel) {
      const k = Math.min(1, Math.max(0, -pin.getBoundingClientRect().top / travel));
      track.style.transform = `translate3d(${-k * travel}px,0,0)`;
      pinBar.style.transform = `scaleX(${k})`;
    }
    if (!reduce && y < innerHeight * 1.2) heroImg.style.setProperty("--py", `${-Math.min(y * 0.08, 48)}px`);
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
  addEventListener("resize", () => { sizePin(); onScroll(); });
  addEventListener("load", () => { sizePin(); onScroll(); });
  sizePin();
  onScroll();

  /* ---------- Smooth scrolling (Lenis) ---------- */
  const scrollToTarget = (target) => {
    if (window.__lenis) window.__lenis.scrollTo(target, { offset: target === 0 ? 0 : -90, duration: 1.4 });
    else typeof target === "number" ? scrollTo({ top: target, behavior: "smooth" }) : target.scrollIntoView({ behavior: "smooth" });
  };
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    const t = id === "#top" ? 0 : $(id);
    if (t === null) return;
    e.preventDefault();
    setTimeout(() => scrollToTarget(t), 0);
    history.replaceState(null, "", id);
  });
  toTop.onclick = () => scrollToTarget(0);

  /* ---------- "View" cursor on project cards ---------- */
  const cv = $("#cursorView");
  if (matchMedia("(hover: hover)").matches) {
    addEventListener("pointermove", (e) => {
      cv.style.left = e.clientX + "px";
      cv.style.top = e.clientY + "px";
      cv.classList.toggle("on", !!e.target.closest(".proj") && modal.hidden);
    }, { passive: true });
  }

  const menuBtn = $("#menuBtn"), navLinks = $("#navLinks");
  menuBtn.onclick = () => navLinks.classList.toggle("open");
  links.forEach((a) => a.addEventListener("click", () => navLinks.classList.remove("open")));

})();
