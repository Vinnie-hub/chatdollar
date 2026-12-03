// ─── Service Worker Registration ───
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
      navigator.serviceWorker.register('/sw.js').catch(function() {});
    });
  }

  // ─── PWA Install Prompt ───
  let deferredPrompt;
  const installBtn = document.getElementById("installBtn") || { style: {}, addEventListener() {} };

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.style.display = "flex";
  });

  installBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log("Install result:", outcome);
    deferredPrompt = null;
    installBtn.style.display = "none";
  });

  window.addEventListener("appinstalled", () => {
    console.log("PWA installed");
    installBtn.style.display = "none";
    deferredPrompt = null;
  });

  // ─── Main App Logic ───
  (function() {
    // Profile pool (40 profiles)
const allProfiles = [
  // WOMEN (1-22)
  { name: "Margaret W.", age: 58, country: "🇺🇸 US", img: "/assets/foreigners/woman-1.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Helga S.", age: 55, country: "🇩🇪 DE", img: "/assets/foreigners/woman-2.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Karen P.", age: 51, country: "🇦🇺 AU", img: "/assets/foreigners/woman-3.webp", status: "typing", statusText: "typing…" },
  { name: "Ingrid O.", age: 57, country: "🇳🇴 NO", img: "/assets/foreigners/woman-4.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Sofia R.", age: 54, country: "🇮🇹 IT", img: "/assets/foreigners/woman-5.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Anouk V.", age: 56, country: "🇳🇱 NL", img: "/assets/foreigners/woman-6.webp", status: "typing", statusText: "typing…" },
  { name: "Diane K.", age: 59, country: "🇬🇧 UK", img: "/assets/foreigners/woman-7.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Maria G.", age: 53, country: "🇪🇸 ES", img: "/assets/foreigners/woman-8.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Clara P.", age: 52, country: "🇧🇪 BE", img: "/assets/foreigners/woman-9.webp", status: "typing", statusText: "typing…" },
  { name: "Elena M.", age: 50, country: "🇵🇹 PT", img: "/assets/foreigners/woman-10.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Anna K.", age: 56, country: "🇦🇹 AT", img: "/assets/foreigners/woman-11.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Lisa N.", age: 54, country: "🇳🇿 NZ", img: "/assets/foreigners/woman-12.webp", status: "typing", statusText: "typing…" },
  { name: "Catherine D.", age: 57, country: "🇬🇧 UK", img: "/assets/foreigners/woman-13.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Elizabeth M.", age: 61, country: "🇺🇸 US", img: "/assets/foreigners/woman-14.webp", status: "typing", statusText: "typing…" },
  { name: "Susan B.", age: 55, country: "🇨🇦 CA", img: "/assets/foreigners/woman-15.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Frances L.", age: 63, country: "🇬🇧 UK", img: "/assets/foreigners/woman-16.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Monica T.", age: 52, country: "🇩🇪 DE", img: "/assets/foreigners/woman-17.webp", status: "typing", statusText: "typing…" },
  { name: "Barbara J.", age: 60, country: "🇦🇺 AU", img: "/assets/foreigners/woman-18.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Helen R.", age: 64, country: "🇮🇪 IE", img: "/assets/foreigners/woman-19.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Patricia E.", age: 58, country: "🇫🇷 FR", img: "/assets/foreigners/woman-20.webp", status: "typing", statusText: "typing…" },
  { name: "Dorothy C.", age: 62, country: "🇨🇭 CH", img: "/assets/foreigners/woman-21.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Janet F.", age: 53, country: "🇸🇪 SE", img: "/assets/foreigners/woman-22.webp", status: "looking", statusText: "Looking to talk 💬" },

  // MEN (23-40)
  { name: "Robert H.", age: 62, country: "🇬🇧 UK", img: "/assets/foreigners/man-23.webp", status: "typing", statusText: "typing…" },
  { name: "James M.", age: 64, country: "🇨🇦 CA", img: "/assets/foreigners/man-24.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Lars E.", age: 60, country: "🇸🇪 SE", img: "/assets/foreigners/man-25.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Pierre D.", age: 63, country: "🇫🇷 FR", img: "/assets/foreigners/man-26.webp", status: "typing", statusText: "typing…" },
  { name: "William T.", age: 67, country: "🇺🇸 US", img: "/assets/foreigners/man-27.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Thomas B.", age: 61, country: "🇩🇰 DK", img: "/assets/foreigners/man-28.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Henrik L.", age: 66, country: "🇫🇮 FI", img: "/assets/foreigners/man-29.webp", status: "typing", statusText: "typing…" },
  { name: "George R.", age: 65, country: "🇮🇪 IE", img: "/assets/foreigners/man-30.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Oliver S.", age: 68, country: "🇨🇭 CH", img: "/assets/foreigners/man-31.webp", status: "typing", statusText: "typing…" },
  { name: "Johan V.", age: 63, country: "🇳🇱 NL", img: "/assets/foreigners/man-32.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Peter J.", age: 69, country: "🇺🇸 US", img: "/assets/foreigners/man-33.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Michael D.", age: 59, country: "🇦🇺 AU", img: "/assets/foreigners/man-34.webp", status: "typing", statusText: "typing…" },
  { name: "David K.", age: 64, country: "🇬🇧 UK", img: "/assets/foreigners/man-35.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Charles W.", age: 66, country: "🇨🇦 CA", img: "/assets/foreigners/man-36.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Edward P.", age: 57, country: "🇩🇪 DE", img: "/assets/foreigners/man-37.webp", status: "typing", statusText: "typing…" },
  { name: "Richard N.", age: 63, country: "🇳🇿 NZ", img: "/assets/foreigners/man-38.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Anthony G.", age: 61, country: "🇮🇹 IT", img: "/assets/foreigners/man-39.webp", status: "looking", statusText: "Looking to talk 💬" },
  { name: "Frederick S.", age: 68, country: "🇳🇴 NO", img: "/assets/foreigners/man-40.webp", status: "typing", statusText: "typing…" }
];


    function shuffleArray(arr) {
      const shuffled = [...arr];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    }

    // ─── Profile status: alternates "typing…" ⇄ "Looking to talk" every time a profile appears ───
    const STATUS_TEXT = { typing: "typing…", looking: "Looking to talk 💬" };
    const STATUS_KEY = "cd_profile_status";
    let statusMemory = {};
    try { statusMemory = JSON.parse(localStorage.getItem(STATUS_KEY) || "{}") || {}; } catch (e) { statusMemory = {}; }

    // First appearance uses the profile's starting status; every later appearance flips it.
    function nextStatus(p) {
      const last = statusMemory[p.name];
      const next = last ? (last === "typing" ? "looking" : "typing") : p.status;
      statusMemory[p.name] = next;
      return next;
    }
    function saveStatus() {
      try { localStorage.setItem(STATUS_KEY, JSON.stringify(statusMemory)); } catch (e) {}
    }

    function renderProfiles() {
      const grid = document.getElementById('profilesGrid');
      if (!grid) return;
      const display = shuffleArray(allProfiles).slice(0, 12).map(p => {
        const status = nextStatus(p);
        return Object.assign({}, p, { status: status, statusText: STATUS_TEXT[status] });
      });
      saveStatus();
      grid.innerHTML = display.map((p, i) => `
        <a href="${(window.ChatDollar && ChatDollar.registerUrl()) || 'https://mulaearn.com/register.php?ref=sydney'}" target="_blank" rel="sponsored noopener" class="profile-card" style="animation-delay:${i * 0.04}s">
          <div class="pc-banner"></div>
          <div class="pc-body">
            <div class="pc-avatar-wrap">
              <img class="pc-avatar" src="${p.img}" alt="${p.name}, ${p.age}, ${p.country.replace(/^\S+\s/, '')} - online on ChatDollar" width="46" height="46" loading="lazy" decoding="async" />
              <div class="pc-dot"></div>
            </div>
            <div class="pc-info">
              <div class="pc-name">${p.name} <span class="pc-age">· ${p.age}</span></div>
              <div class="pc-meta"><span class="pc-flag-badge">${p.country}</span></div>
              <div class="pc-status ${p.status}">
                <span class="pc-sdot ${p.status}"></span>${p.statusText}
              </div>
            </div>
          </div>
          <div class="pc-actions">
            <span class="btn-start-chat">💬 Chat</span>
            <span class="btn-watch-chat">👁 Watch</span>
          </div>
        </a>
      `).join('');
    }

    // ─── "Online now" counter ───
    // Daytime: roughly 1,000–2,000 (rising through the day). 6pm–midnight (visitor's local time): always above 2,000.
    const ONLINE_BANDS = [
      [1000, 1400], [1000, 1400], [1000, 1350], [1000, 1300], [1000, 1300], [1000, 1350], // 00–05
      [1050, 1450], [1100, 1500], [1150, 1550],                                           // 06–08
      [1250, 1700], [1300, 1750], [1400, 1850],                                           // 09–11
      [1500, 1950], [1550, 1980], [1550, 1990],                                           // 12–14
      [1600, 1990], [1650, 1995], [1700, 1999],                                           // 15–17
      [2050, 2350], [2100, 2400], [2150, 2450], [2200, 2500], [2150, 2500], [2100, 2450]  // 18–23
    ];
    const ONLINE_KEY = "cd_online";
    const onlineEls = document.querySelectorAll('[data-online-count]');
    let onlineNow = 0;
    const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const band = () => ONLINE_BANDS[new Date().getHours()];
    const clampBand = n => { const b = band(); return Math.max(b[0], Math.min(b[1], n)); };

    function paintOnline(n) {
      const txt = Math.round(n).toLocaleString('en-US');
      onlineEls.forEach(el => { el.textContent = txt; });
    }
    // Glide to the new number so the change is never a jarring jump.
    function tweenOnline(from, to) {
      if (from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { paintOnline(to); return; }
      const start = performance.now(), dur = 1600;
      (function step(t) {
        const k = Math.min(1, (t - start) / dur);
        paintOnline(from + (to - from) * (k * (2 - k)));
        if (k < 1) requestAnimationFrame(step);
      })(start);
    }
    // Small random drift each time; bigger corrective step only if the hour's range changed (e.g. 6pm).
    function nextOnline(n) {
      const b = band();
      if (n < b[0] || n > b[1]) return clampBand(n + (n < b[0] ? 1 : -1) * rnd(40, 110));
      const target = rnd(b[0], b[1]);
      const drift = rnd(3, 28) * (target >= n ? 1 : -1);
      return clampBand(n + drift);
    }
    function initOnline() {
      if (!onlineEls.length) return;
      let saved = 0;
      try { saved = parseInt(sessionStorage.getItem(ONLINE_KEY), 10) || 0; } catch (e) {}
      const b = band();
      onlineNow = saved ? clampBand(saved) : rnd(b[0], b[1]);
      paintOnline(onlineNow);
    }
    function updateOnline() {
      if (!onlineEls.length) return;
      const prev = onlineNow;
      onlineNow = nextOnline(onlineNow);
      try { sessionStorage.setItem(ONLINE_KEY, String(onlineNow)); } catch (e) {}
      tweenOnline(prev, onlineNow);
    }

    initOnline();
    renderProfiles();
    // Every profile turn, the online count shifts a little a few seconds later (so the two never move together).
    setInterval(() => {
      if (document.hidden) return;
      renderProfiles();
      setTimeout(updateOnline, rnd(1500, 7000));
    }, 20000);
    setTimeout(updateOnline, rnd(4000, 9000));

    // Ticker
    const tickerItems = [
      { name: "Aisha M.", amt: "$34.50", method: "M-Pesa" },
      { name: "John K.", amt: "$18.00", method: "Bank" },
      { name: "Fatima B.", amt: "$62.00", method: "MoMo" },
      { name: "Emeka O.", amt: "$27.50", method: "Airtel Money" },
      { name: "Grace N.", amt: "$45.00", method: "M-Pesa" },
      { name: "David A.", amt: "$89.00", method: "Bank" },
      { name: "Amina S.", amt: "$21.00", method: "MoMo" },
      { name: "Kweku T.", amt: "$53.50", method: "M-Pesa" },
      { name: "Brian M.", amt: "$71.00", method: "Bank" },
      { name: "Lydia K.", amt: "$38.00", method: "Airtel Money" }
    ];

    const tickerTrack = document.getElementById('tickerTrack');
    if (tickerTrack) {
      const doubled = [...tickerItems, ...tickerItems];
      tickerTrack.innerHTML = doubled.map(t => `
        <div class="t-item">
          <div class="t-check">
            <svg viewBox="0 0 12 12"><polyline points="2,6 5,9 10,3"/></svg>
          </div>
          <strong>${t.name}</strong> withdrew <span class="t-amt">${t.amt}</span> · ${t.method}
        </div>
      `).join('');
    }

    // FAQ
    document.querySelectorAll('.faq-q').forEach(btn => {
      btn.addEventListener('click', function() {
        const item = this.closest('.faq-item');
        const wasOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
        if (!wasOpen) item.classList.add('open');
        document.querySelectorAll('.faq-q').forEach(b => b.setAttribute('aria-expanded', b.closest('.faq-item').classList.contains('open') ? 'true' : 'false'));
      });
    });

    // Toasts
    const toastData = [
      ['Aisha M.', '$34.50', 'M-Pesa'],
      ['Kelvin O.', '$22.00', 'M-Pesa'],
      ['Fatima B.', '$62.00', 'MoMo'],
      ['Emeka O.', '$27.50', 'Airtel Money'],
      ['Grace N.', '$45.00', 'M-Pesa'],
      ['David A.', '$89.00', 'bank'],
      ['Amina S.', '$21.00', 'MoMo'],
      ['Kweku T.', '$53.50', 'M-Pesa'],
      ['Sipho D.', '$118.00', 'bank'],
      ['Amaka N.', '$37.00', 'Airtel Money'],
      ['Brian M.', '$29.50', 'M-Pesa'],
      ['Lydia K.', '$44.00', 'MoMo']
    ];

    let toastIdx = 0;
    const toastWrap = document.getElementById('toastWrap');

    function showToast() {
      if (!toastWrap) return;
      const d = toastData[toastIdx++ % toastData.length];
      const el = document.createElement('div');
      el.className = 'toast';
      el.innerHTML = `
        <div class="t-icon">
          <svg viewBox="0 0 12 12"><polyline points="2,6 5,9 10,3"/></svg>
        </div>
        <div class="t-body">
          <div class="t-line"><strong>${d[0]}</strong> withdrew <span class="t-green">${d[1]}</span> · ${d[2]}</div>
        </div>
      `;
      toastWrap.appendChild(el);
      while (toastWrap.children.length > 2) toastWrap.removeChild(toastWrap.firstChild);
      setTimeout(() => {
        el.classList.add('out');
        setTimeout(() => el.remove(), 300);
      }, 3500);
      setTimeout(showToast, 5000 + Math.random() * 3000);
    }

    setTimeout(showToast, 1500);
  })();