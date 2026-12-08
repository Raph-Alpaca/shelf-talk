/*
 * 발표 사이트 동작
 * - data.js 값으로 화면을 채운다 (비어 있으면 "준비 중", 또는 그 줄을 숨긴다)
 * - 부 정보(parts)로 표지 띠, 오늘의 순서, 부 여는 장면 머리, 맺음말 띠, 진행 표시 이름을 만든다
 * - 발표 모드(기본): 한 화면에 한 장면, 방향키 이동, F·N·숫자·Q·스페이스바 단축키, 진행 표시
 * - 책이 꽂히는 장면처럼 눌러서 보여 주는 움직임은 data-play 가 붙은 장면에서 스페이스바나 화면의 단추로 켠다
 * - 복습 모드(휴대폰, 또는 주소 뒤 ?mode=review): 스크롤
 * - 어느 모드로 열지는 index.html 맨 위의 짧은 스크립트가 정한다
 */
(function () {
  "use strict";

  var D = window.SITE || {};
  var root = document.documentElement;
  var isPresent = root.classList.contains("present");
  var PENDING = "준비 중";
  var LABELS = D.labels || {};
  var PART_WORD = LABELS.part || "부";
  var PARTS = Array.isArray(D.parts) ? D.parts : [];

  function $(sel, el) { return (el || document).querySelector(sel); }
  function $all(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function filled(v) { return typeof v === "string" && v.trim() !== ""; }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function stripProtocol(url) { return url.replace(/^https?:\/\//, "").replace(/\/$/, ""); }
  function reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------- 값 읽기 ---------- */
  // 배포한 사이트 주소. data.js에 없으면, 인터넷 주소로 열렸을 때 그 주소를 쓴다
  function siteUrl() {
    var v = D.talk && D.talk.siteUrl;
    if (filled(v)) return v.trim();
    var h = location.hostname;
    if (/^https?:$/.test(location.protocol) && h && h !== "localhost" && h !== "127.0.0.1") {
      return location.origin + location.pathname.replace(/index\.html$/, "");
    }
    return "";
  }
  var DERIVED = { site: siteUrl() };
  // "talk.title" 처럼 점으로 이은 이름으로 data.js 값을 꺼낸다. "@site"는 위에서 만든 값
  function get(path) {
    if (!path) return undefined;
    if (path.charAt(0) === "@") return DERIVED[path.slice(1)];
    return path.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, D);
  }
  function partLabel(p) {
    if (p === "0") return LABELS.opening || "여는 장면";
    if (p === "end") return LABELS.closing || "마무리";
    var n = parseInt(p, 10);
    var part = PARTS[n - 1];
    return n + PART_WORD + (part && filled(part.name) ? " " + part.name : "");
  }

  /* ---------- 1. 부 정보로 만드는 것들 ---------- */
  // 표지·맺음말 아래 색 띠. data-parts-band="takeaway" 이면 부 이름 대신 takeaway 문장
  $all("[data-parts-band]").forEach(function (el) {
    var field = el.getAttribute("data-parts-band");
    el.setAttribute("data-n", String(PARTS.length));
    el.innerHTML = PARTS.map(function (p, i) {
      var text = field && filled(p[field]) ? p[field] : (filled(p.name) ? p.name : PENDING);
      return '<li data-part="' + (i + 1) + '"><span class="pb-num">' + (i + 1) + esc(PART_WORD) +
        '</span><span class="pb-name">' + esc(text) + "</span></li>";
    }).join("");
  });
  // 복습 모드용 같은 내용 목록
  $all("[data-parts-list]").forEach(function (el) {
    var field = el.getAttribute("data-parts-list");
    el.innerHTML = PARTS.map(function (p, i) {
      var text = field && filled(p[field]) ? p[field] : (filled(p.name) ? p.name : PENDING);
      return '<li data-part="' + (i + 1) + '"><strong>' + (i + 1) + esc(PART_WORD) + "</strong> " + esc(text) + "</li>";
    }).join("");
  });
  // 오늘의 순서: 부마다 카드 하나
  $all("[data-agenda]").forEach(function (el) {
    el.setAttribute("data-n", String(PARTS.length));
    el.innerHTML = PARTS.map(function (p, i) {
      var n = i + 1;
      return '<a class="part-card" data-part="' + n + '" data-goto-part="' + n + '" href="#">' +
        '<span class="part-top"><span class="part-num">' + n + "<small>" + esc(PART_WORD) + "</small></span>" +
        (filled(p.meta) ? '<span class="part-meta">' + esc(p.meta) + "</span>" : "") + "</span>" +
        '<strong class="part-name">' + esc(filled(p.name) ? p.name : PENDING) + "</strong>" +
        (filled(p.desc) ? '<span class="part-desc">' + esc(p.desc) + "</span>" : "") +
        (filled(p.from) ? '<span class="part-from">' + esc(p.from) + "</span>" : "") +
        "</a>";
    }).join("");
  });
  // 부를 여는 장면의 머리: 번호와 부 이름
  $all("[data-part-head]").forEach(function (el) {
    var sc = el.closest("[data-part]");
    var n = sc ? parseInt(sc.getAttribute("data-part"), 10) : NaN;
    var p = PARTS[n - 1] || {};
    el.innerHTML = '<span class="open-num">' + n + "<small>" + esc(PART_WORD) + "</small></span>" +
      '<span class="open-name">' + esc(filled(p.name) ? p.name : PENDING) + "</span>";
  });

  /* ---------- 2. 글자 채우기 ---------- */
  // data-bind="talk.title": 값이 없으면 data-default, 그것도 없으면 "준비 중"
  $all("[data-bind]").forEach(function (el) {
    var v = get(el.getAttribute("data-bind"));
    if (!filled(v) && el.hasAttribute("data-default")) v = el.getAttribute("data-default");
    if (!filled(v)) {
      el.textContent = PENDING;
      el.classList.add("pending");
      return;
    }
    v = v.trim();
    // data-split=":" 이면 쌍점 앞은 큰 제목, 뒤는 작은 부제
    var sep = el.getAttribute("data-split");
    var at = sep ? v.indexOf(sep) : -1;
    if (at > 0) {
      el.innerHTML = '<span class="title-main">' + esc(v.slice(0, at).trim()) + "</span>" +
        '<span class="title-sub">' + esc(v.slice(at + sep.length).trim()) + "</span>";
    } else {
      el.textContent = v;
    }
  });
  if (filled(get("talk.title"))) document.title = get("talk.title").trim();
  // data-bind-host: 주소에서 https:// 를 뗀 모습
  $all("[data-bind-host]").forEach(function (el) {
    var v = get(el.getAttribute("data-bind-host"));
    if (filled(v)) el.textContent = stripProtocol(v.trim());
    else { el.textContent = PENDING; el.classList.add("pending"); }
  });
  // data-hide-empty: 값이 비어 있으면 그 요소를 통째로 숨긴다 (값을 적으면 다시 보인다)
  $all("[data-hide-empty]").forEach(function (el) {
    if (!filled(get(el.getAttribute("data-hide-empty")))) el.hidden = true;
  });

  /* ---------- 3. 링크 ---------- */
  function openInNewTab(el, url) {
    el.href = url;
    el.target = "_blank";
    el.rel = "noopener";
  }
  // data-href: 값이 있으면 새 탭으로, 없으면 흐리게 "(준비 중)"
  $all("[data-href]").forEach(function (el) {
    var v = get(el.getAttribute("data-href"));
    if (filled(v)) {
      openInNewTab(el, v.trim());
    } else {
      el.removeAttribute("href");
      el.setAttribute("aria-disabled", "true");
      el.classList.add("is-pending");
      el.textContent = el.textContent + " (" + PENDING + ")";
    }
  });
  // data-href-if: 값이 있을 때만 보인다
  $all("[data-href-if]").forEach(function (el) {
    var v = get(el.getAttribute("data-href-if"));
    if (filled(v)) openInNewTab(el, v.trim());
    else el.hidden = true;
  });
  // data-empty-of: 그 값이 비어 있을 때만 보인다 (위 단추 대신 띄우는 문구)
  $all("[data-empty-of]").forEach(function (el) {
    if (filled(get(el.getAttribute("data-empty-of")))) el.hidden = true;
  });
  // data-download: downloads 값이 "예"일 때만 내려받기 링크를 보인다
  $all("[data-download]").forEach(function (el) {
    var v = (D.downloads || {})[el.getAttribute("data-download")];
    if (v === true || (filled(v) && /^(예|yes|y|true)$/i.test(v.trim()))) el.hidden = false;
  });
  // data-local: site/media 안의 파일. 발표 노트북처럼 파일이 있는 곳에서만 단추가 보인다
  $all("[data-local]").forEach(function (el) {
    var name = get(el.getAttribute("data-local"));
    if (!filled(name)) return;
    var url = "media/" + encodeURIComponent(name.trim());
    function reveal() { openInNewTab(el, url); el.hidden = false; }
    if (location.protocol === "file:") {
      reveal(); // 폴더에서 바로 연 경우는 확인할 방법이 없어 있다고 본다
    } else if (window.fetch) {
      fetch(url, { method: "HEAD" }).then(function (r) { if (r.ok) reveal(); }).catch(function () {});
    }
  });

  /* ---------- 4. QR ---------- */
  function qrInto(card, url, label, emptyMsg) {
    if (url) {
      try {
        card.innerHTML = window.QR.svg(url, { label: label });
        return;
      } catch (err) {
        emptyMsg = "QR을 만들지 못했습니다";
      }
    }
    card.innerHTML = '<div class="qr-empty"><strong>' + PENDING + "</strong>" + esc(emptyMsg) + "</div>";
  }
  // 이 사이트 주소 QR과 주소
  $all("[data-site-qr]").forEach(function (el) {
    el.classList.add("qr-card");
    qrInto(el, DERIVED.site, "이 사이트 주소 QR", "사이트를 올린 뒤 QR이 나타납니다");
  });
  $all("[data-site-address]").forEach(function (el) {
    if (DERIVED.site) el.textContent = stripProtocol(DERIVED.site);
    else { el.textContent = "주소 " + PENDING; el.classList.add("pending"); }
  });
  // data-qr-of="links.이름": 그 주소의 QR을 그 자리에 그린다 (QR 둘을 한 장면에 나란히 띄울 때)
  $all("[data-qr-of]").forEach(function (el) {
    var v = get(el.getAttribute("data-qr-of"));
    el.classList.add("qr-card");
    qrInto(el, filled(v) ? v.trim() : "", el.getAttribute("data-qr-label") || "QR", "주소가 정해지면 QR이 나타납니다");
  });

  /* ---------- 5. 장면 ---------- */
  var stage = $("#stage");
  // 복습 모드 전용 장면은 발표 모드의 장면 순서에서 뺀다
  var scenes = $all(".scene", stage).filter(function (s) {
    return !(isPresent && s.classList.contains("review-only"));
  });
  var current = 0;

  function firstSceneOfPart(part) {
    for (var i = 0; i < scenes.length; i++) {
      if (scenes[i].getAttribute("data-part") === String(part)) return i;
    }
    return -1;
  }

  // data-goto-part="2": 누르면 그 부의 첫 장면으로
  $all("[data-goto-part]").forEach(function (el) {
    var idx = firstSceneOfPart(el.getAttribute("data-goto-part"));
    if (idx >= 0) el.setAttribute("href", "#" + scenes[idx].id);
    el.addEventListener("click", function (e) {
      e.preventDefault();
      if (idx < 0) return;
      if (isPresent) show(idx);
      else scenes[idx].scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
    });
  });

  // 개수에 따라 글자 크기와 칸 수를 고르도록 data-n / --n 을 붙인다
  $all(".flow-steps, .card-grid, .gal-thumbs").forEach(function (el) {
    var n = el.children.length;
    el.setAttribute("data-n", String(n));
    el.style.setProperty("--n", String(Math.min(n, 12)));
  });
  $all(".flow-groups").forEach(function (el) {
    var steps = el.parentNode.querySelector(".flow-steps");
    if (steps) el.style.setProperty("--n", String(steps.children.length));
  });

  /* ---------- 6. 그림 크게 보기 ---------- */
  var lightbox = (function () {
    var box = $("#lightbox");
    if (!box) return null;
    var img = $(".lightbox-img", box);
    var cap = $(".lightbox-cap", box);
    var prev = $(".lightbox-prev", box);
    var next = $(".lightbox-next", box);
    var items = [];
    var at = 0;
    var onMove = null;
    var opener = null;

    function render() {
      img.src = items[at].src;
      img.alt = items[at].caption || "";
      cap.textContent = items.length > 1
        ? (at + 1) + " / " + items.length + "  " + (items[at].caption || "")
        : (items[at].caption || "");
      prev.hidden = next.hidden = items.length < 2;
    }
    function move(step) {
      if (items.length < 2) return;
      at = (at + step + items.length) % items.length;
      render();
      if (onMove) onMove(at);
    }
    function open(list, index, moved) {
      items = list;
      at = index || 0;
      onMove = moved || null;
      opener = document.activeElement;
      render();
      box.hidden = false;
      $(".lightbox-close", box).focus();
    }
    function close() {
      box.hidden = true;
      img.removeAttribute("src");
      if (opener && opener.focus) opener.focus();
    }
    prev.addEventListener("click", function (e) { e.stopPropagation(); move(-1); });
    next.addEventListener("click", function (e) { e.stopPropagation(); move(1); });
    box.addEventListener("click", close); // 그림 바깥이나 닫기 단추를 누르면 닫힌다
    img.addEventListener("click", function (e) { e.stopPropagation(); move(1); });
    return { open: open, close: close, move: move, isOpen: function () { return !box.hidden; } };
  })();

  // 표지·포스터 같은 그림: 누르면 크게
  $all(".zoomable").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (lightbox) lightbox.open([{ src: btn.getAttribute("data-zoom"), caption: btn.getAttribute("data-caption") }], 0);
    });
  });

  /* ---------- 7. 그림 넘겨 보기 ----------
     <ol class="gal-thumbs"><li data-src="img/a.jpg" data-thumb="img/a-s.jpg" data-caption="설명"></li>…</ol> */
  var galleries = [];
  $all("[data-gallery]").forEach(function (sc) {
    var view = $(".gal-view", sc);
    var img = $("img", view);
    var count = $(".gal-n", sc);
    var total = $(".gal-total", sc);
    var caption = $(".gal-caption", sc);
    var lis = $all(".gal-thumbs li", sc);
    var items = lis.map(function (li) {
      return { src: li.getAttribute("data-src"), thumb: li.getAttribute("data-thumb") || li.getAttribute("data-src"), caption: li.getAttribute("data-caption") || "" };
    });
    if (!items.length || !view) return;
    var at = 0;
    var buttons = lis.map(function (li, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", (i + 1) + "번째 그림 보기");
      b.innerHTML = '<img src="' + esc(items[i].thumb) + '" alt="" loading="lazy">';
      b.addEventListener("click", function () { go(i); });
      li.appendChild(b);
      return b;
    });
    if (total) total.textContent = String(items.length);
    function go(i) {
      at = (i + items.length) % items.length;
      img.src = items[at].src;
      img.alt = items[at].caption;
      if (count) count.textContent = String(at + 1);
      if (caption) caption.textContent = items[at].caption;
      buttons.forEach(function (b, k) {
        if (k === at) b.setAttribute("aria-current", "true");
        else b.removeAttribute("aria-current");
      });
    }
    var prev = $(".gal-prev", sc);
    var next = $(".gal-next", sc);
    if (prev) prev.addEventListener("click", function () { go(at - 1); });
    if (next) next.addEventListener("click", function () { go(at + 1); });
    view.addEventListener("click", function () { if (lightbox) lightbox.open(items, at, go); });
    go(0);
    galleries.push({ scene: sc, step: function (d) { go(at + d); } });
  });

  /* ---------- 8. QR과 참여 단계 ----------
     <section data-qr="practice">  →  data.js 의 qr.practice = [{label, url, small, big, open}, …] */
  var qrScenes = [];
  $all("[data-qr]").forEach(function (sc) {
    var list = (get("qr." + sc.getAttribute("data-qr")) || []).filter(function (q) { return q && filled(q.url); });
    var all = get("qr." + sc.getAttribute("data-qr")) || [];
    var panel = $(".qr-panel", sc);
    var card = $(".qr-card", sc);
    var address = $(".qr-address", sc);
    var tabs = $(".qr-tabs", sc);
    var openBtn = $(".qr-open", sc);
    var which = 0;

    function render() {
      var q = list[which];
      address.classList.remove("is-long");
      if (!q) {
        var first = all[0] || {};
        qrInto(card, "", "", first.pending || "주소가 정해지면 QR이 나타납니다");
        address.innerHTML = (filled(first.small) ? '<span class="qr-small">' + esc(first.small) + "</span>" : "") +
          '<span class="qr-big pending">' + (filled(first.big) ? esc(first.big) : "주소 " + PENDING) + "</span>";
        return;
      }
      qrInto(card, q.url.trim(), q.label || "QR", "");
      var small = filled(q.small) ? q.small : "";
      var big = filled(q.big) ? q.big : stripProtocol(q.url.trim());
      if (!filled(q.big)) address.classList.add("is-long");
      address.innerHTML = (small ? '<span class="qr-small">' + esc(small) + "</span>" : "") +
        '<span class="qr-big">' + esc(big) + "</span>";
      if (tabs) $all("button", tabs).forEach(function (b, k) { b.setAttribute("aria-pressed", String(k === which)); });
    }
    // QR이 둘 이상이면 전환 단추를 보인다 (발표 모드에서는 Q 키로도)
    if (tabs && list.length > 1) {
      tabs.innerHTML = list.map(function (q, k) {
        return '<button type="button" aria-pressed="' + (k === 0) + '">' + esc(q.label || ("QR " + (k + 1))) + "</button>";
      }).join("");
      tabs.hidden = false;
      panel.classList.add("has-tabs");
      $all("button", tabs).forEach(function (b, k) {
        b.addEventListener("click", function () { which = k; render(); });
      });
    }
    // 복습 모드: 첫 번째 주소를 여는 단추
    if (openBtn && list[0]) {
      openInNewTab(openBtn, list[0].url.trim());
      if (filled(list[0].open)) openBtn.textContent = list[0].open;
      openBtn.hidden = false;
    }
    render();
    qrScenes.push({ scene: sc, toggle: function () { if (list.length > 1) { which = (which + 1) % list.length; render(); } } });
  });

  /* ---------- 9. 영상 ----------
     site/media 에 파일이 있으면 재생기를, 없으면(배포된 사이트) 안내 문구를 보인다 */
  $all("[data-video]").forEach(function (box) {
    var name = get(box.getAttribute("data-video"));
    if (!filled(name)) return;
    var video = document.createElement("video");
    video.controls = true;
    video.preload = "metadata";
    video.playsInline = true;
    video.hidden = true;
    video.addEventListener("loadedmetadata", function () {
      video.hidden = false;
      box.classList.add("has-video");
    });
    video.src = "media/" + encodeURIComponent(name.trim());
    box.appendChild(video);
  });
  function sceneVideo(scene) { return $(".video-box.has-video video", scene); }

  /* ---------- 10. 자료 모음: 장면 속 바깥 링크를 부별로 모은다 ----------
     빼고 싶은 링크에는 data-res="off", 이름을 바꾸려면 data-res-label="…" */
  $all("[data-auto-links]").forEach(function (box) {
    var home = box.closest(".scene");
    var groups = [];
    var byPart = {};
    var seen = {};
    scenes.concat($all(".scene.review-only", stage)).forEach(function (sc) {
      if (sc === home) return;
      $all('a[href^="http"]', sc).forEach(function (a) {
        if (a.closest(".notes") || a.getAttribute("data-res") === "off" || a.hidden) return;
        var url = a.href;
        if (seen[url]) return;
        seen[url] = true;
        var part = sc.getAttribute("data-part") || "0";
        var key = /^\d+$/.test(part) && part !== "0" ? part : "etc";
        if (!byPart[key]) {
          byPart[key] = { key: key, items: [] };
          groups.push(byPart[key]);
        }
        byPart[key].items.push({ url: url, label: (a.getAttribute("data-res-label") || a.textContent).trim() });
      });
    });
    groups.sort(function (a, b) {
      return (a.key === "etc" ? 99 : +a.key) - (b.key === "etc" ? 99 : +b.key);
    });
    box.style.setProperty("--n", String(Math.min(Math.max(groups.length, 1), 4)));
    box.innerHTML = groups.map(function (g) {
      var title = g.key === "etc" ? (LABELS.etcLinks || "함께 본 자료") : partLabel(g.key);
      return '<section class="res-col" data-part="' + (g.key === "etc" ? "0" : g.key) + '"><h3>' + esc(title) + "</h3><ul>" +
        g.items.map(function (it) {
          return '<li><a href="' + esc(it.url) + '" target="_blank" rel="noopener">' + esc(it.label) + "</a></li>";
        }).join("") + "</ul></section>";
    }).join("");
  });

  /* ---------- 11. 눌러서 보여 주는 움직임 ----------
     <section data-play> 안의 .play-trigger 단추(발표 모드에서는 스페이스바도)가 장면에 is-played 를 붙였다 뗀다.
     움직임 자체는 style.css 가 맡는다. 복습 모드에서는 화면에 들어오면 한 번 보여 준다 */
  var plays = [];
  $all("[data-play]").forEach(function (sc) {
    var live = $(".play-live", sc);
    function set(on) {
      sc.classList.toggle("is-played", on);
      if (live) live.textContent = on ? (live.getAttribute("data-done") || "") : "";
      $all(".play-trigger", sc).forEach(function (b) { b.setAttribute("aria-pressed", String(on)); });
    }
    function toggle() { set(!sc.classList.contains("is-played")); }
    $all(".play-trigger", sc).forEach(function (b) { b.addEventListener("click", toggle); });
    plays.push({ scene: sc, toggle: toggle, reset: function () { set(false); } });
    if (!isPresent && "IntersectionObserver" in window) {
      var seen = false;
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting || seen) return;
          seen = true;
          setTimeout(function () { set(true); }, 600);
        });
      }, { threshold: 0.6 }).observe($(".play-stage", sc) || sc);
    }
  });

  /* ---------- 복습 모드는 여기까지 ---------- */
  if (!isPresent) {
    document.addEventListener("keydown", function (e) {
      if (!lightbox || !lightbox.isOpen()) return;
      if (e.key === "Escape") lightbox.close();
      else if (e.key === "ArrowRight") lightbox.move(1);
      else if (e.key === "ArrowLeft") lightbox.move(-1);
    });
    return;
  }

  /* ---------- 발표 모드 ---------- */
  var rail = $("#rail");
  var railPart = $("#rail-part");
  var railTrack = $("#rail-track");
  var railCount = $("#rail-count");
  var notesPanel = $("#notes-panel");
  var modeSwitch = $("#mode-switch");
  var notesOn = false;

  // 무대(1920×1080)를 창 크기에 맞춘다
  function fitStage() {
    var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.setProperty("--fit", String(s));
  }
  window.addEventListener("resize", fitStage);
  fitStage();

  // 긴 제목은 글자를 줄여 정해진 높이 안에 넣는다. data-fit="처음 크기,최소 크기,최대 높이"
  function fitText(el) {
    var spec = (el.getAttribute("data-fit") || "").split(",").map(Number);
    if (spec.length < 3) return;
    var size = spec[0];
    el.style.fontSize = size + "px";
    while (size > spec[1] && el.offsetHeight > spec[2]) {
      size -= 4;
      el.style.fontSize = size + "px";
    }
  }
  function fitAll() { $all("[data-fit]").forEach(fitText); }
  fitAll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);

  // 진행 표시 눈금: 장면마다 하나
  scenes.forEach(function (sc) {
    var tick = document.createElement("i");
    tick.setAttribute("data-part", sc.getAttribute("data-part"));
    railTrack.appendChild(tick);
  });
  var ticks = $all("i", railTrack);

  function renderNotes() {
    var src = $(".notes", scenes[current]);
    if (notesOn) {
      notesPanel.innerHTML = '<span class="notes-label">발표자 메모</span>' + (src ? src.innerHTML : "<p>이 장면에는 메모가 없습니다.</p>");
      notesPanel.hidden = false;
    } else {
      notesPanel.hidden = true;
    }
  }

  function show(i, keepHash) {
    var leaving = scenes[current];
    current = Math.max(0, Math.min(scenes.length - 1, i));
    var sc = scenes[current];
    var part = sc.getAttribute("data-part");
    var dark = sc.classList.contains("field-scene") || sc.getAttribute("data-tone") === "dark";
    // 장면을 떠나면 영상을 멈추고, 눌러서 보여 준 움직임은 처음으로 되돌린다
    if (leaving !== sc) {
      var v = sceneVideo(leaving);
      if (v && !v.paused) v.pause();
      var played = inScene(plays, leaving);
      if (played) played.reset();
    }
    scenes.forEach(function (s, k) { s.classList.toggle("is-current", k === current); });
    ticks.forEach(function (t, k) { t.classList.toggle("is-current", k === current); });
    rail.setAttribute("data-part", part);
    rail.classList.toggle("is-off", sc.getAttribute("data-rail") === "off");
    rail.classList.toggle("on-dark", dark);
    if (modeSwitch) modeSwitch.classList.toggle("on-dark", dark);
    railPart.textContent = partLabel(part);
    railCount.textContent = (current + 1) + " / " + scenes.length;
    renderNotes();
    if (!keepHash && history.replaceState) {
      history.replaceState(null, "", location.pathname + location.search + "#" + sc.id);
    }
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (root.requestFullscreen) root.requestFullscreen();
  }
  function inScene(list, sc) {
    for (var i = 0; i < list.length; i++) if (list[i].scene === sc) return list[i];
    return null;
  }

  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    var key = e.key;
    var code = e.code || ""; // 한글 입력 상태에서도 되도록 글자 키는 자판 위치로 본다
    var sc = scenes[current];

    // 그림을 크게 보는 동안에는 방향키가 그림을 넘기고, Esc가 닫는다
    if (lightbox && lightbox.isOpen()) {
      if (key === "Escape") lightbox.close();
      else if (key === "ArrowRight" || key === "ArrowDown" || key === "PageDown") lightbox.move(1);
      else if (key === "ArrowLeft" || key === "ArrowUp" || key === "PageUp") lightbox.move(-1);
      else return;
      e.preventDefault();
      return;
    }

    if (key === "ArrowRight" || key === "PageDown") { show(current + 1); e.preventDefault(); }
    else if (key === "ArrowLeft" || key === "PageUp") { show(current - 1); e.preventDefault(); }
    else if (key === "Home") { show(0); e.preventDefault(); }
    else if (key === "End") { show(scenes.length - 1); e.preventDefault(); }
    else if (key === "ArrowDown" || key === "ArrowUp") {
      // 그림 넘겨 보기 장면에서는 ↑ ↓ 로 그림을 넘긴다
      var g = inScene(galleries, sc);
      if (g) { g.step(key === "ArrowDown" ? 1 : -1); e.preventDefault(); }
    }
    else if (code === "Space") {
      // 영상 장면에서는 스페이스바로 재생/일시정지
      var v = sceneVideo(sc);
      var p = inScene(plays, sc);
      if (v) {
        if (v.paused) v.play(); else v.pause();
        e.preventDefault();
      } else if (p && !(tag === "BUTTON" && e.target.classList.contains("play-trigger"))) {
        // 눌러서 보여 주는 장면에서는 스페이스바가 그 단추 (단추에 초점이 있으면 단추가 스스로 처리한다)
        p.toggle();
        e.preventDefault();
      }
    }
    else if (code === "KeyF") { toggleFullscreen(); }
    else if (code === "KeyN") { notesOn = !notesOn; renderNotes(); }
    else if (code === "KeyQ") {
      var q = inScene(qrScenes, sc);
      if (q) q.toggle();
    }
    else if (/^(Digit|Numpad)[1-9]$/.test(code)) {
      var idx = firstSceneOfPart(code.slice(-1));
      if (idx >= 0) show(idx);
    }
  }, true);

  // 주소의 #장면이름 으로 시작 위치를 정한다 (새로 고침해도 같은 장면)
  function fromHash() {
    var id = decodeURIComponent(location.hash.replace(/^#/, ""));
    for (var i = 0; i < scenes.length; i++) if (scenes[i].id === id) return i;
    return 0;
  }
  window.addEventListener("hashchange", function () { show(fromHash(), true); });
  show(fromHash(), true);
})();
