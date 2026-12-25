/* Örnek salon: masa süresi, sipariş ve hesap. 1 saniye = 1 dakika. */
(() => {
  "use strict";
  const $ = s => document.getElementById(s), RATE = 150;
  const MENU = { cay: ["Çay", 20], tost: ["Tost", 120], kola: ["Kola", 70] };
  const tl = n => n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ₺";
  const dur = m => (m >= 60 ? `${m / 60 | 0} sa ${String(m % 60).padStart(2, "0")} dk` : `${m} dk`);
  const T = [
    { s: "dolu", m: 84, o: { cay: 2 } }, { s: "bos", m: 0, o: {} }, { s: "rezerve", m: 0, o: {}, who: "Ahmet K., 22.00" },
    { s: "dolu", m: 45, o: { kola: 1, tost: 2 } }, { s: "mola", m: 62, o: { cay: 1 } }, { s: "bos", m: 0, o: {} },
  ];
  const day = { cash: 0, card: 0, debt: 0 }, LAB = { dolu: "Dolu", bos: "Boş", rezerve: "Rezerve", mola: "Molada" };
  let sel = 3;
  const play = t => Math.round(t.m * RATE / 60), food = t => Object.entries(t.o).reduce((a, [k, n]) => a + MENU[k][1] * n, 0), sum = t => play(t) + food(t);
  const open = t => t.s === "dolu" || t.s === "mola";

  T.forEach((t, i) => {
    const b = document.createElement("button"); b.type = "button";
    b.innerHTML = `<b>Masa ${i + 1}</b><i></i><span class="a"></span><span class="b"></span>`;
    b.addEventListener("click", () => { sel = i; detail(); board(); if (innerWidth < 820) $("detail").scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
    $("tables").appendChild(b); t.el = b;
  });
  function board() {
    T.forEach((t, i) => {
      t.el.className = t.s; t.el.setAttribute("aria-pressed", String(i === sel));
      const [st, a, b] = [t.el.children[1], t.el.children[2], t.el.children[3]];
      st.textContent = LAB[t.s]; a.textContent = open(t) ? dur(t.m) : t.who || "Müşteri bekliyor"; b.textContent = open(t) ? tl(sum(t)) : "";
    });
    $("t-full").textContent = `${T.filter(open).length} / ${T.length}`;
    $("t-cash").textContent = tl(day.cash); $("t-card").textContent = tl(day.card); $("t-debt").textContent = tl(day.debt);
  }
  function live() { const t = T[sel]; if (!open(t)) return; const q = $("detail"); q.querySelector(".clock").textContent = dur(t.m); q.querySelector(".g").textContent = tl(play(t)); q.querySelector(".tot").textContent = tl(sum(t)); }
  function detail(focus) {
    const t = T[sel], d = $("detail");
    if (!open(t)) d.innerHTML = `<h3>Masa ${sel + 1}</h3><p>${t.s === "rezerve" ? t.who + " için ayrıldı." : "Boş. Saatlik ücret 150 ₺."}</p><button type="button" class="go" data-a="open">${t.s === "rezerve" ? "Müşteri geldi, aç" : "Masayı aç"}</button>`;
    else {
      const f = Object.entries(t.o).map(([k, n]) => `<div><dt>${n} × ${MENU[k][0]}</dt><dd>${tl(MENU[k][1] * n)}</dd></div>`).join("");
      d.innerHTML = `<h3>Masa ${sel + 1}</h3><p class="clock"></p>
        <div class="acts"><button type="button" class="amber" data-a="mola">${t.s === "mola" ? "Devam et" : "Mola ver"}</button>${Object.entries(MENU).map(([k, v]) => `<button type="button" data-a="${k}">${v[0]} ekle</button>`).join("")}</div>
        <dl><div><dt>Oyun</dt><dd class="g"></dd></div>${f}<div class="sum"><dt>Toplam</dt><dd class="tot"></dd></div></dl>
        <p class="how">Hesabı kapat</p><div class="pay"><button type="button" class="go" data-a="cash">Nakit</button><button type="button" class="go" data-a="card">Kart</button><button type="button" data-a="debt">Borcuna yaz</button></div>`;
      live();
    }
    if (focus) (d.querySelector(`[data-a="${focus}"]`) || d.querySelector("button")).focus({ preventScroll: true });
  }
  $("detail").addEventListener("click", e => {
    const a = e.target.dataset?.a, t = T[sel]; if (!a) return;
    if (a === "open") { t.s = "dolu"; t.m = 0; t.o = {}; delete t.who; }
    else if (a === "mola") t.s = t.s === "mola" ? "dolu" : "mola";
    else if (MENU[a]) t.o[a] = (t.o[a] || 0) + 1;
    else {
      const total = sum(t); day[a] += total;
      const row = (x, y, c = "") => `<div class="${c}"><dt>${x}</dt><dd>${y}</dd></div>`;
      const p = $("paper"); p.innerHTML = `<h3>Masa ${sel + 1}</h3><dl>${row(`Oyun, ${dur(t.m)}`, tl(play(t)))}${Object.entries(t.o).map(([k, n]) => row(`${n} × ${MENU[k][0]}`, tl(MENU[k][1] * n))).join("")}${row("Toplam", tl(total), "sum")}</dl><p>${{ cash: "Nakit alındı, kasaya eklendi.", card: "Kartla ödendi, kart tahsilatına yazıldı.", debt: "Müşterinin borcuna yazıldı." }[a]}</p>`;
      p.classList.remove("out"); void p.offsetWidth; p.classList.add("out");
      t.s = "bos"; t.m = 0; t.o = {};
    }
    board(); detail(a);
  });
  let id = 0;
  new IntersectionObserver(e => { clearInterval(id); if (e[0].isIntersecting) id = setInterval(() => { T.forEach(t => t.s === "dolu" && t.m++); board(); live(); }, 1000); }).observe($("salon"));
  board(); detail();
})();
