// SISPARK - script.js | Revisi: Plat & Jenis Kendaraan di Reservasi + Akun Demo Axon
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const rp = (n) => "Rp " + Number(n).toLocaleString("id-ID");
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

const KEY = "sispark_v9",
  FEE = 2000,
  RATE = { Motor: 2000, Mobil: 5000 },
  FL = [1, 2, 3];

const BASE = {
  1: ["A2", "A5", "B1", "B6", "B7"],
  2: ["A1", "A3", "A4", "B2", "B5", "B8"],
  3: ["A6", "B3", "B4", "B6"],
};
const SL = ["A", "B"].flatMap((b) =>
  [1, 2, 3, 4, 5, 6, 7, 8].map((n) => b + n),
);
const today = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 6e4)
    .toISOString()
    .slice(0, 10);
const HOURS = Array.from(
  { length: 17 },
  (_, i) => String(i + 6).padStart(2, "0") + ":00",
);

/* ---------- Data ---------- */
const mk = (
  id,
  telp,
  nama,
  plat,
  jenis,
  f,
  slot,
  date,
  time,
  dur,
  rate,
  status,
  ageH,
) => ({
  id,
  telp,
  nama,
  plat,
  jenis,
  f,
  slot,
  date,
  time,
  dur,
  rate,
  total: rate * dur + FEE,
  status,
  created: Date.now() - ageH * 36e5,
  method: "QRIS",
});

function seed() {
  const d = today();
  return {
    cur: null,
    users: [
      {
        nama: "Admin SISPARK",
        telp: "0215550001",
        email: "admin",
        pass: "admin",
        role: "admin",
      },

      // Akun demo utama
      {
        nama: "Axon",
        telp: "08123456700",
        email: "axon@gmail.com",
        pass: "123456",
        role: "user",
      },

      // 5 pengunjung
      {
        nama: "Raditya",
        telp: "08123456701",
        email: "raditya@gmail.com",
        pass: "123456",
        role: "user",
      },
      {
        nama: "Fachry",
        telp: "08123456702",
        email: "fachry@gmail.com",
        pass: "123456",
        role: "user",
      },
      {
        nama: "Ardika",
        telp: "08123456703",
        email: "ardika@gmail.com",
        pass: "123456",
        role: "user",
      },
      {
        nama: "Erlano",
        telp: "08123456704",
        email: "erlano@gmail.com",
        pass: "123456",
        role: "user",
      },
      {
        nama: "Aldo",
        telp: "08123456705",
        email: "aldo@gmail.com",
        pass: "123456",
        role: "user",
      },
    ],
    bookings: [
      mk(
        "SP-1001",
        "08123456701",
        "Raditya",
        "AB 1234 CD",
        "Mobil",
        1,
        "A2",
        d,
        "08:00",
        3,
        5000,
        "aktif",
        1,
      ),
      mk(
        "SP-1002",
        "08123456702",
        "Fachry",
        "AB 5678 EF",
        "Motor",
        2,
        "B3",
        d,
        "09:00",
        2,
        2000,
        "aktif",
        1,
      ),
      mk(
        "SP-1003",
        "08123456703",
        "Ardika",
        "AB 9012 GH",
        "Mobil",
        3,
        "A3",
        "2026-12-10",
        "10:00",
        2,
        5000,
        "selesai",
        96,
      ),
      mk(
        "SP-1004",
        "08123456704",
        "Erlano",
        "AB 3456 IJ",
        "Motor",
        1,
        "A4",
        "2026-12-08",
        "13:00",
        1,
        2000,
        "selesai",
        160,
      ),
      mk(
        "SP-1005",
        "08123456705",
        "Aldo",
        "AB 7890 KL",
        "Mobil",
        2,
        "A2",
        d,
        "11:00",
        2,
        5000,
        "pending",
        0.05,
      ),
      mk(
        "SP-1006",
        "08123456701",
        "Raditya",
        "AB 1234 CD",
        "Mobil",
        3,
        "B5",
        "2026-12-05",
        "14:00",
        4,
        5000,
        "selesai",
        240,
      ),

      // Riwayat Axon (akun demo)
      mk(
        "SP-1007",
        "08123456700",
        "Axon",
        "AB 1111 AA",
        "Mobil",
        2,
        "A5",
        d,
        "10:00",
        2,
        5000,
        "selesai",
        48,
      ),
      mk(
        "SP-1008",
        "08123456700",
        "Axon",
        "AB 2222 BB",
        "Mobil",
        3,
        "B2",
        "2026-12-03",
        "09:00",
        3,
        5000,
        "selesai",
        300,
      ),
    ],
  };
}

function load() {
  try {
    const s = JSON.parse(localStorage[KEY]);
    if (s && Array.isArray(s.users) && Array.isArray(s.bookings)) return s;
  } catch (e) {}
  return seed();
}

let S = load(),
  sel = null,
  tm,
  mapSchedule = { date: today(), time: "10:00", dur: 2 },
  V = { name: "login" };

const save = () => (localStorage[KEY] = JSON.stringify(S));
const me = () => (S.cur ? S.users.find((u) => u.telp == S.cur) : null);
const mine = () =>
  S.cur
    ? S.bookings
        .filter((b) => b.telp == S.cur)
        .sort((a, b) => b.created - a.created)
    : [];
const getB = (id) => S.bookings.find((b) => b.id == id);
const taken = (f, id) => (BASE[f] || []).includes(id);
const free = (f) => SL.filter((s) => !taken(f, s)).length;

const dt = (b) => {
  const d = new Date((b.date || "") + "T00:00");
  if (isNaN(d.getTime())) return b.time || "—";
  return (
    d.toLocaleDateString("id-ID", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }) +
    " • " +
    (b.time || "—")
  );
};

const endT = (b) => {
  if (!b.time || typeof b.time !== "string") return "—";
  return (
    String((+b.time.slice(0, 2) + b.dur) % 24).padStart(2, "0") +
    b.time.slice(2)
  );
};

const ini = (n) =>
  (n || "?")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const CHIPS = {
  aktif: ["g", "Aktif"],
  pending: ["y", "Menunggu bayar"],
  selesai: ["n", "Selesai"],
};
const chip = (s) => CHIPS[s] || ["n", "—"];
const chipH = (s) => {
  const [cls, label] = chip(s);
  return `<span class="chip ${cls}">${label}</span>`;
};

function toast(m, t) {
  const e = $("#toast");
  e.textContent = m;
  e.className = "show " + (t || "");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (e.className = ""), 3200);
}

function nextId() {
  const ids = S.bookings
    .map((b) => +String(b.id || "").replace(/^SP-/, ""))
    .filter((n) => !isNaN(n) && n > 0);
  const max = ids.length ? Math.max(...ids) : 1000;
  return "SP-" + (max + 1);
}

/* ---------- Validasi inline ---------- */
function fldErr(id, msg) {
  const inp = $("#" + id);
  if (!inp) return;
  const wrap = inp.closest(".fld");
  if (!wrap) return;
  let em = wrap.querySelector(".err-msg");
  if (!em) {
    em = document.createElement("span");
    em.className = "err-msg";
    wrap.appendChild(em);
  }
  if (msg) {
    inp.classList.add("err");
    inp.setAttribute("aria-invalid", "true");
    em.textContent = msg;
  } else {
    inp.classList.remove("err");
    inp.removeAttribute("aria-invalid");
    em.textContent = "";
  }
}
function clearErrs(ids) {
  ids.forEach((id) => fldErr(id, ""));
}

/* ---------- Ikon & komponen ---------- */
const ICON = {
  home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',
  map: '<path d="M9 3L3 5v16l6-2 6 2 6-2V3l-6 2zM9 3v16M15 5v16"/>',
  hist: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  ticket:
    '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M15 6v12"/>',
  car: '<path d="M5 16l1.5-5h11L19 16M3 16h18v3H3zM7 19v1M17 19v1"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  out: '<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
  qris: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  wallet:
    '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
  bank: '<path d="M3 21h18"/><path d="M3 10h18"/><path d="M5 6l7-3 7 3"/><path d="M4 10v11"/><path d="M20 10v11"/><path d="M8 14v3"/><path d="M12 14v3"/><path d="M16 14v3"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:
    '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
};

const ic = (n, s = 22) =>
  `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

const fld = (id, l, type = "text", ph = "", val = "") =>
  `<label class="fld">${l}<input id="${id}" type="${type}" placeholder="${ph}" value="${esc(val)}"><span class="err-msg"></span></label>`;

const pwFld = (id, l) =>
  `<label class="fld">${l}<div class="pw-wrap"><input id="${id}" type="password" placeholder="" autocomplete="new-password"><button type="button" class="pw-toggle" data-act="togglepw" data-id="${id}" aria-label="Tampilkan atau sembunyikan password">${ic("eye", 20)}</button></div><span class="err-msg"></span></label>`;

const bar = (t, back) =>
  `<div class="bar"><button class="ib" data-act="go" data-v="${back}" aria-label="Kembali">${ic("back")}</button><h2>${t}</h2></div>`;

const nav = (a) => `
  <nav class="nav">
    <div class="nav-logo">
      <div class="logo-small">P</div>
      <span>SISPARK</span>
    </div>
    <div class="nav-links">
      ${[
        ["home", "home", "Home"],
        ["denah", "map", "Peta"],
        ["riwayat", "hist", "Riwayat"],
        ["profil", "user", "Profil"],
      ]
        .map(
          ([v, i, l]) =>
            `<button data-act="go" data-v="${v}" class="${a == v ? "on" : ""}">${ic(i)}<span>${l}</span></button>`,
        )
        .join("")}
    </div>
    <button class="nav-logout" data-act="logout">
      ${ic("out")} <span>Keluar</span>
    </button>
  </nav>`;

const list = (arr) =>
  arr.length
    ? arr
        .map(
          (b) =>
            `<button class="li" data-act="open" data-id="${b.id}">
            <span class="ico">${ic("car")}</span>
            <span class="g1"><b>Slot ${b.slot} • Lantai ${b.f}</b><small>${dt(b)} • ${b.dur} jam</small></span>
            <span class="rt"><b>${rp(b.total)}</b>${chipH(b.status)}</span>
          </button>`,
        )
        .join("")
    : '<p class="mut c" style="padding:18px">Belum ada riwayat parkir.</p>';

const kv = (a, b, t) =>
  `<div class="kv ${t ? "t" : ""}"><span>${a}</span><span>${b}</span></div>`;

function qr(code) {
  let h = 0;
  for (const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = () => (h = (h * 1664525 + 1013904223) >>> 0) / 4294967296;
  let d = "";
  for (let y = 0; y < 21; y++)
    for (let x = 0; x < 21; x++) {
      const f = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (!f && r() > 0.52) d += `M${x} ${y}h1v1h-1z`;
    }
  const fp = [
    [0, 0],
    [14, 0],
    [0, 14],
  ]
    .map(
      ([x, y]) =>
        `<path d="M${x} ${y}h7v7h-7z"/><path fill="#fff" d="M${x + 1} ${y + 1}h5v5h-5z"/><path d="M${x + 2} ${y + 2}h3v3h-3z"/>`,
    )
    .join("");
  return `<svg viewBox="-1 -1 23 23" class="qr" role="img" aria-label="QR tiket ${code}"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="#0B1B3A"><path d="${d}"/>${fp}</g></svg>`;
}

function modal(html) {
  closeM();
  const o = document.createElement("div");
  o.className = "ov";
  o.innerHTML = `<div class="mdl" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(o);
}
const closeM = () => document.querySelector(".ov")?.remove();

/* ---------- Layar ---------- */
const VIEWS = {
  login: () => `
    <div class="login-layout">
      <div class="login-hero">
        <div class="hero-content">
          <div class="logo">P</div>
          <h1>SISPARK</h1>
          <p>Sistem Parkir Digital Masa Kini</p>
          <div class="features">
            <div class="feat"><span class="fic">${ic("map")}</span> Peta slot parkir real-time</div>
            <div class="feat"><span class="fic">${ic("card")}</span> Pembayaran Cashless & QRIS</div>
            <div class="feat"><span class="fic">${ic("hist")}</span> Riwayat & E-Tiket terpusat</div>
          </div>
        </div>
      </div>
      <div class="login-form-box">
        <form class="sheet" data-submit="login">
          <h2>Masuk ke Akun</h2>
          <p class="mut" style="margin-bottom:8px">Silakan masukkan kredensial Anda untuk melanjutkan.</p>
          ${fld("em", "Email", "email", "Masukkan email")}
          ${pwFld("pw", "Password")}
          <button class="btn" type="submit">Masuk</button>
          <p class="c mut" style="margin-top:12px">Belum punya akun? <button type="button" class="lnk" data-act="go" data-v="register">Daftar Sekarang</button></p>
        </form>
      </div>
    </div>`,

  register: () => `
    <div class="reg-layout">
      <form class="sheet reg-sheet" data-submit="register" novalidate>
        <div class="reg-head">
          <button type="button" class="ib" data-act="go" data-v="login" aria-label="Kembali ke Login">${ic("back")}</button>
          <div>
            <h2 style="font-size:20px;font-weight:800">Daftar Akun</h2>
            <p class="mut" style="font-size:12px">Lengkapi data diri Anda</p>
          </div>
        </div>

        <div class="reg-grid">
          ${fld("rn", "Nama lengkap", "text", "Contoh: Budi Santoso")}
          ${fld("rm", "No. Telp / WhatsApp", "tel", "081234567890")}
          ${fld("re", "Email", "email", "nama@gmail.com")}
          ${pwFld("r1", "Password (min. 8 karakter)")}
          ${pwFld("r2", "Konfirmasi password")}
          ${fld("rk", "Kode admin (kosongkan jika bukan admin)", "password")}
        </div>

        <button class="btn" type="submit" style="margin-top:4px">Daftar Sekarang</button>
        <p class="c mut">Sudah punya akun? <button type="button" class="lnk" data-act="go" data-v="login">Masuk di sini</button></p>
      </form>
    </div>`,

  home() {
    const u = me(),
      a = mine().find((b) => b.status == "aktif"),
      tot = FL.reduce((s, f) => s + free(f), 0);

    const tl = [
      ["map", "Denah Parkir", "go", "denah", "#1F4FD8"],
      ["ticket", "E-Tiket Aktif", "etiket", "", "#12805C"],
      ["hist", "Riwayat", "go", "riwayat", "#B07F00"],
      ["card", "Info Tarif", "tarif", "", "#0B1B3A"],
    ];

    return `<div class="scr">
      <div class="hero hero-image">
        <div class="row">
          <div>
            <small>Selamat datang,</small>
            <h1>${esc(u.nama.split(" ")[0])}</h1>
            <small>No. Telp: ${esc(u.telp)}</small>
          </div>
          <button class="av" data-act="go" data-v="profil" aria-label="Buka profil">${ini(u.nama)}</button>
        </div>
      </div>
      
      <div class="grid-layout">
        <div class="col">
          <div class="card pull glass-card">
            <div class="row"><b>Slot tersedia</b><span class="big">${tot}<small> / 48</small></span></div>
            ${FL.map((f) => `<div class="row sm"><span>Lantai ${f}</span><span>${free(f)} / 16</span></div><div class="prog"><i style="width:${(free(f) / 16) * 100}%"></i></div>`).join("")}
          </div>
          
          <div class="grid2">${tl.map(([i, l, a2, v, c]) => `<button class="tile" data-act="${a2}" data-v="${v}"><span style="background:${c}">${ic(i)}</span>${l}</button>`).join("")}</div>
          
          <div class="card promo-card">
            <div class="row">
              <div>
                <b style="color:var(--blue);font-size:16px">Butuh Bantuan?</b>
                <p class="mut" style="font-size:13px;margin-top:4px">Hubungi tim support kami jika Anda mengalami kendala saat parkir.</p>
              </div>
              <span style="color:var(--blue)">${ic("help", 32)}</span>
            </div>
          </div>
        </div>
        
        <div class="col">
          ${
            a
              ? `<div class="card dark">
                <div class="row"><b>Parkir aktif</b>${chipH("aktif")}</div>
                <div class="row sm"><span>${esc(a.plat)}${a.jenis ? " • " + esc(a.jenis) : ""}</span><span>Lantai ${a.f} • Slot ${a.slot}</span></div>
                <div class="row sm"><span>Masuk ${dt(a)}</span><span>s/d ${endT(a)}</span></div>
                <button class="btn o" data-act="open" data-id="${a.id}">Lihat E-Tiket</button>
              </div>`
              : `<div class="card">
                <b>Belum ada parkir aktif</b>
                <p class="mut">Pilih slot kosong lalu booking sekarang.</p>
                <button class="btn" data-act="go" data-v="denah">Cari slot parkir</button>
              </div>`
          }
          <div>
            <h3 style="margin-bottom:12px">Riwayat terbaru</h3>
            <div class="history-grid">${list(mine().slice(0, 4))}</div>
          </div>
        </div>
      </div>
    </div>${nav("home")}`;
  },

  denah() {
    V.floor = V.floor || 1;
    const blk = (b) =>
      `<div class="blk">
        <b>BLOK ${b}</b>
        <div class="cols">
          ${[1, 2, 3, 4, 5, 6, 7, 8]
            .map((n) => {
              const id = b + n,
                t = taken(V.floor, id),
                s = sel && sel.f == V.floor && sel.id == id;
              return `<button class="slot ${t ? "full" : s ? "pick" : ""}" data-act="slot" data-id="${id}" aria-label="Slot ${id} ${t ? "terisi" : s ? "dipilih" : "kosong"}">${id}</button>`;
            })
            .join("")}
        </div>
      </div>`;

    return `<div class="scr">
      <div class="bar" style="justify-content:space-between;width:100%">
        <div style="display:flex;align-items:center;gap:10px">
          <button class="ib" data-act="go" data-v="home" aria-label="Kembali ke Home">${ic("back")}</button>
          <h2>Peta Real-Time</h2>
        </div>
        <span class="chip g">${free(V.floor)} kosong</span>
      </div>

      <div class="card" style="margin:12px 0">
        <b>Jadwal yang ingin dipesan</b>
        <div class="row2" style="margin-top:10px">
          <label class="fld">Tanggal
            <input id="map_date" type="date" min="${today()}" value="${mapSchedule.date}">
          </label>
          <label class="fld">Jam masuk
            <select id="map_time">${HOURS.map((h) => `<option ${h == mapSchedule.time ? "selected" : ""}>${h}</option>`).join("")}</select>
          </label>
        </div>
        <div class="row" style="justify-content:flex-start;gap:12px;margin-top:8px">
          <span class="mut">Durasi</span>
          <button type="button" data-act="mapdur" data-d="-1" aria-label="Kurangi durasi">−</button>
          <b>${mapSchedule.dur} jam</b>
          <button type="button" data-act="mapdur" data-d="1" aria-label="Tambah durasi">+</button>
          <small class="mut">Maksimal 12 jam</small>
        </div>
      </div>
      <div class="fl">${FL.map((f) => `<button data-act="floor" data-v="${f}" class="${V.floor == f ? "on" : ""}">Lantai ${f}</button>`).join("")}</div>
      
      <div class="grid-layout grid-map">
        <div class="col">
          <div class="map-wrapper">
            <div class="parking-area">
              <div class="map-label top">▼ PINTU MASUK</div>
              <div class="lot-layout">
                ${blk("A")}
                <div class="lane">
                  <div class="lane-line"></div>
                </div>
                ${blk("B")}
              </div>
              <div class="map-label bottom">▲ PINTU KELUAR</div>
            </div>
            <div class="legend" style="justify-content:center;margin-top:16px">
              <span><i style="background:#BFE8D2;border-color:#12805C"></i>Kosong</span>
              <span><i style="background:#F7C1C5;border-color:#C62F3B"></i>Terisi</span>
              <span><i style="background:#F5B301;border-color:#0B1B3A"></i>Dipilih</span>
            </div>
          </div>
        </div>
        <div class="col">
          <div class="card" style="position: sticky; top: 20px;">
            <h3>Detail Pilihan</h3>
            <div class="kv"><span>Lantai</span><b>${V.floor}</b></div>
            <div class="kv"><span>Slot</span><b style="color:var(--blue);font-size:18px">${sel ? sel.id : "—"}</b></div>
            <div class="kv t"><span>Status</span><b>${sel ? "Siap Dibooking" : "Belum dipilih"}</b></div>
            <button class="btn g" style="margin-top:12px" data-act="tobook" ${sel ? "" : "disabled"}>${sel ? "Booking Slot " + sel.id : "Pilih slot di peta"}</button>
          </div>
        </div>
      </div>
    </div>${nav("denah")}`;
  },

  booking() {
    if (!V.bk) {
      V.bk = { date: today(), time: "10:00", dur: 2, plat: "", jenis: "Mobil" };
    }
    const b = V.bk;
    const jenis = b.jenis || "Mobil";

    return `<div class="scr">${bar("Reservasi Parkir", "denah")}
    <div class="grid-layout">
      <div class="col">
        <div class="card" style="border:2px solid var(--green)">
          <div class="row">
            <div>
              <b style="font-size:20px">Slot ${sel.id}</b><br>
              <small>Lantai ${sel.f}</small>
            </div>
            <span class="chip g">Kosong</span>
          </div>
        </div>

        <div class="card">
          ${fld("bp", "Nomor Plat Kendaraan", "text", "AB 1234 CD", b.plat || "")}
          <div class="fld">Jenis Kendaraan
            <div class="seg" id="bj">
              <button type="button" data-act="bseg" data-v="Motor" class="${jenis === "Motor" ? "on" : ""}">Motor</button>
              <button type="button" data-act="bseg" data-v="Mobil" class="${jenis !== "Motor" ? "on" : ""}">Mobil</button>
            </div>
          </div>
          <label class="fld">Tanggal<input id="bd" type="date" min="${today()}" value="${b.date}"></label>
          <label class="fld">Jam masuk<select id="bt">${HOURS.map((h) => `<option ${h == b.time ? "selected" : ""}>${h}</option>`).join("")}</select></label>
          <div class="fld">Durasi
            <div class="cnt">
              <button data-act="dur" data-d="-1" aria-label="Kurangi">−</button>
              <b><span id="du">${b.dur}</span> jam</b>
              <button data-act="dur" data-d="1" aria-label="Tambah">+</button>
            </div>
          </div>
        </div>
      </div>

      <div class="col">
        <div class="card">
          <div class="kv"><span>Tarif</span><span id="sr"></span></div>
          <div class="kv"><span>Subtotal</span><span id="s1"></span></div>
          <div class="kv"><span>Biaya layanan</span><span>${rp(FEE)}</span></div>
          <div class="kv t"><span>Total</span><span id="st"></span></div>
        </div>
        <button class="btn" data-act="topay">Lanjut ke Pembayaran</button>
      </div>
    </div>
    </div>`;
  },

  payment() {
    const b = getB(V.id),
      M = [
        ["QRIS", "Scan instan via aplikasi bank/e-wallet", "qris"],
        ["E-Wallet", "OVO, GoPay, DANA, ShopeePay", "wallet"],
        ["Virtual Account", "Transfer via ATM / Mobile Banking", "bank"],
      ];
    if (!b)
      return `<div class="scr">${bar("Pembayaran", "denah")}<div class="card c"><p class="mut">Data booking tidak ditemukan.</p><button class="btn" data-act="go" data-v="denah">Kembali</button></div></div>`;

    return `<div class="scr">${bar("Pembayaran", "denah")}
    <div class="grid-layout" style="align-items: start;">
      <div class="col">
        <div class="card dark pay-summary">
          <div class="row">
            <span class="mut" style="color:#c9d6f2">Total Tagihan</span>
            <span class="chip y" id="cd" style="font-size:14px; letter-spacing:1px">15:00</span>
          </div>
          <h1 style="font-size:32px; margin-top:4px">${rp(b.total)}</h1>
          <div class="row" style="margin-top:4px">
            <small style="color:#c9d6f2">ID: ${b.id}</small>
            <small style="color:#c9d6f2">Metode: ${V.m}</small>
          </div>
        </div>

        <h3 style="margin-top:8px">Pilih Metode Pembayaran</h3>
        <div class="pm-list">
          ${M.map(
            ([m, d, ico]) => `
            <button class="pm ${V.m == m ? "on" : ""}" data-act="pm" data-v="${m}">
              <span class="pm-ico">${ic(ico, 24)}</span>
              <span class="pm-desc"><b>${m}</b><small>${d}</small></span>
              <span class="pm-radio">${V.m == m ? "◉" : "○"}</span>
            </button>
          `,
          ).join("")}
        </div>
      </div>

      <div class="col">
        ${
          V.m == "QRIS"
            ? `<div class="card tk pay-qr-box">
               <div class="qr-frame">${qr("PAY" + b.id)}</div>
               <b style="margin-top:8px;font-size:14px">Scan QRIS untuk Membayar</b>
               <small>Buka aplikasi bank atau e-wallet Anda</small>
             </div>`
            : V.m == "E-Wallet"
              ? `<div class="card tk">
               <div class="pay-box">
                 <small>Nomor Tujuan (Simulasi)</small>
                 <h2 style="letter-spacing:2px">0812 3456 789</h2>
                 <small>A/N SISPARK INDONESIA</small>
               </div>
               <small>Pastikan nominal sesuai: <b>${rp(b.total)}</b></small>
             </div>`
              : `<div class="card tk">
               <div class="pay-box">
                 <small>Nomor Virtual Account</small>
                 <h2 style="letter-spacing:2px">8801 ${b.id.slice(3)} 2026</h2>
                 <small>Bank Central Asia (BCA)</small>
               </div>
               <small>Pastikan nominal sesuai: <b>${rp(b.total)}</b></small>
             </div>`
        }
        <div class="card" style="margin-top:16px">
          <button class="btn g" data-act="pay">Konfirmasi Pembayaran</button>
          <button class="btn o" style="margin-top:12px;border:none;color:var(--red);box-shadow:none" data-act="cancel">Batalkan Pesanan</button>
        </div>
      </div>
    </div>
    </div>`;
  },

  tiket() {
    const b = getB(V.id),
      a = b.status == "aktif";
    return `<div class="scr">${bar("E-Tiket", "home")}
    
    <div class="grid-layout" style="max-width: 900px; margin: 0 auto;">
      <div class="col">
        <div class="ticket-container">
          <div class="ticket-top">
            ${a ? '<div class="success-badge">✓ Booking Berhasil</div>' : ""}
            <div class="qr-wrapper">${qr(b.id)}</div>
            <b class="ticket-id">${b.id}</b>
            <small style="color:#c9d6f2; font-size:12px">Tunjukkan QR ini di gerbang parkir</small>
          </div>
          
          <div class="ticket-divider">
            <span class="hole left"></span>
            <span class="dash"></span>
            <span class="hole right"></span>
          </div>

          <div class="ticket-bottom">
            ${kv("Pengguna", esc(b.nama))}
            ${kv("No. Telp", esc(b.telp || "—"))}
            ${kv("Plat", esc(b.plat || "—"))}
            ${kv("Kendaraan", esc(b.jenis || "—"))}
            ${kv("Slot", `Lantai ${b.f} • ${b.slot}`)}
            ${kv("Masuk", dt(b))}
            ${kv("Durasi", b.dur + " jam (s/d " + endT(b) + ")")}
            ${kv("Status", chipH(b.status), 1)}
            ${kv("Total", `<span style="font-size:18px;color:var(--blue);font-weight:800">${rp(b.total)}</span>`, 1)}
          </div>
        </div>
      </div>
      
      <div class="col">
        <div class="card">
           <h3>Informasi Tambahan</h3>
           <p class="mut" style="font-size:13px; line-height:1.6">E-Tiket ini bersifat resmi dan hanya berlaku untuk satu kendaraan. Harap simpan bukti ini hingga proses parkir selesai. Denda atau kehilangan tiket dapat dikenakan biaya tambahan.</p>
        </div>
        <div style="display:flex; flex-direction:column; gap:12px; margin-top:6px">
          ${
            a
              ? `
            <button class="btn o" data-act="ext">Perpanjang 1 jam (+${rp(b.rate)})</button>
            <button class="btn g" data-act="fin">Selesai Parkir</button>
          `
              : ""
          }
          <button class="btn o" style="border:none;box-shadow:none" data-act="go" data-v="home">Kembali ke Home</button>
        </div>
      </div>
    </div>
    </div>`;
  },

  riwayat() {
    const f = V.fl || "all",
      r = mine().filter((b) => f == "all" || b.status == f);
    const totalSpent = mine()
      .filter((b) => b.status !== "pending")
      .reduce((s, b) => s + b.total, 0);

    return `<div class="scr">
      ${bar("Riwayat Parkir", "home")}
      
      <div class="grid2">
        <div class="card c" style="background:linear-gradient(135deg,#1F4FD8,#0B1B3A);color:#fff">
          <small style="color:#c9d6f2">Total Transaksi</small>
          <b class="big" style="color:#fff">${mine().length}</b>
        </div>
        <div class="card c" style="background:linear-gradient(135deg,#12805C,#0B1B3A);color:#fff">
          <small style="color:#c9d6f2">Total Biaya</small>
          <b class="big" style="color:#fff;font-size:20px">${rp(totalSpent)}</b>
        </div>
      </div>

      <div class="fl">${[
        ["all", "Semua"],
        ["aktif", "Aktif"],
        ["pending", "Menunggu"],
        ["selesai", "Selesai"],
      ]
        .map(
          ([v, l]) =>
            `<button data-act="filt" data-v="${v}" class="${f == v ? "on" : ""}">${l}</button>`,
        )
        .join("")}</div>
      
      <div class="history-grid">${list(r)}</div>
    </div>${nav("riwayat")}`;
  },

  profil() {
    const u = me(),
      m = mine(),
      ok = m.filter((b) => b.status != "pending");
    return `<div class="scr">
      ${bar("Profil Saya", "home")}

      <div class="profile-header">
        <div class="profile-bg"></div>
        <div class="profile-info">
          <div class="av" style="width:80px;height:80px;font-size:28px;border:4px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.15)">${ini(u.nama)}</div>
          <h2>${esc(u.nama)}</h2>
          <p class="mut">${esc(u.email)}</p>
        </div>
      </div>
      
      <div class="grid-layout">
        <div class="col">
          <div class="grid2">
            <div class="card c"><b class="big">${ok.length}</b><small>Total booking</small></div>
            <div class="card c"><b class="big" style="font-size:19px">${rp(ok.reduce((s, b) => s + b.total, 0))}</b><small>Total biaya</small></div>
          </div>
          <div class="card">
            <h3>Informasi Akun</h3>
            ${kv("Nama", esc(u.nama))}
            ${kv("Email", esc(u.email || "—"))}
            ${kv("No. Telp / WA", esc(u.telp || "—"))}
          </div>
        </div>
        
        <div class="col">
          <div class="card">
            <h3>Pengaturan Akun</h3>
            <div class="menu-list">
              <button class="menu-item" data-act="edit_profile"><span class="mi-left"><span class="mi-ico">👤</span> Ubah Profil</span> <span class="chevron">›</span></button>
              <button class="menu-item" data-act="payment_settings"><span class="mi-left"><span class="mi-ico">💳</span> Metode Pembayaran</span> <span class="chevron">›</span></button>
              <button class="menu-item" data-act="notification_settings"><span class="mi-left"><span class="mi-ico">🔔</span> Notifikasi</span> <span class="chevron">›</span></button>
              <button class="menu-item" data-act="security_settings"><span class="mi-left"><span class="mi-ico">🛡️</span> Keamanan</span> <span class="chevron">›</span></button>
            </div>
          </div>
          
          <div style="display:flex; flex-direction:column; gap:12px; margin-top:16px">
            <button class="btn d" data-act="logout">${ic("out", 18)} Keluar Akun</button>
          </div>
        </div>
      </div>
    </div>${nav("profil")}`;
  },

  admin() {
    V.tab = V.tab || "booking";
    const bs = S.bookings;
    const act = bs.filter((b) => b.status == "aktif").length;
    const pend = bs.filter((b) => b.status == "pending").length;
    const done = bs.filter((b) => b.status == "selesai").length;
    const used = FL.reduce((s, f) => s + 16 - free(f), 0);
    const totalUsers = S.users.filter((u) => u.role != "admin").length;
    const inc = bs
      .filter((b) => b.status != "pending")
      .reduce((s, b) => s + b.total, 0);

    return `<div class="admin-shell">
      <aside class="admin-sidebar">
        <div class="admin-brand">
          <div class="logo-small">P</div>
          <div>
            <b>SISPARK</b>
            <span>Admin Panel</span>
          </div>
        </div>

        <div class="admin-nav">
          <button class="${V.tab == "booking" ? "on" : ""}" data-act="tab" data-v="booking">
            ${ic("ticket", 20)} <span>Data Booking</span>
          </button>
          <button class="${V.tab == "users" ? "on" : ""}" data-act="tab" data-v="users">
            ${ic("user", 20)} <span>Data Pengguna</span>
          </button>
        </div>

        <div class="admin-sidebar-foot">
          <div class="admin-status-card">
            <small>Status Sistem</small>
            <b><span class="dot-live"></span> Online & Aktif</b>
          </div>
          <button class="nav-logout" data-act="logout">
            ${ic("out", 18)} <span>Keluar Admin</span>
          </button>
        </div>
      </aside>

      <main class="admin-main">
        <div class="admin-topbar">
          <div>
            <h1 style="font-size:22px; font-weight:800">Monitoring Parkir</h1>
            <p class="mut" style="font-size:13px">Ringkasan operasional & database SISPARK</p>
          </div>
        </div>

        <div class="admin-content">
          <div class="stats">
            <div class="stat-card">
              <div class="stat-ico" style="background:#e6ecfb;color:#1F4FD8">${ic("user", 22)}</div>
              <div>
                <small>Pengguna Aktif</small>
                <b>${totalUsers}</b>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-ico" style="background:#e6f5ee;color:#12805C">${ic("car", 22)}</div>
              <div>
                <small>Booking Aktif</small>
                <b>${act}</b>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-ico" style="background:#fff1c7;color:#B07F00">${ic("map", 22)}</div>
              <div>
                <small>Slot Terisi</small>
                <b>${used} <small style="font-size:12px;color:var(--mut)">/ 48</small></b>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-ico" style="background:#0B1B3A;color:#F5B301">${ic("card", 22)}</div>
              <div>
                <small>Pendapatan</small>
                <b style="font-size:17px">${rp(inc)}</b>
              </div>
            </div>
          </div>

          <div class="admin-panels">
            <div class="card">
              <div class="row">
                <b>Kapasitas Parkir per Lantai</b>
                <span class="chip g">${48 - used} kosong</span>
              </div>
              ${FL.map((f) => {
                const fr = free(f);
                const usedF = 16 - fr;
                const pct = (usedF / 16) * 100;
                return `<div style="margin-top:4px">
                  <div class="row sm"><span>Lantai ${f}</span><span><b>${usedF}</b> terisi • ${fr} kosong</span></div>
                  <div class="prog"><i style="width:${pct}%"></i></div>
                </div>`;
              }).join("")}
            </div>

            <div class="card">
              <div class="row">
                <b>Ringkasan Transaksi</b>
              </div>
              <div class="admin-mini-grid">
                <div class="mini-box"><small>Aktif</small><b style="color:var(--green)">${act}</b></div>
                <div class="mini-box"><small>Menunggu</small><b style="color:#B07F00">${pend}</b></div>
                <div class="mini-box"><small>Selesai</small><b style="color:var(--mut)">${done}</b></div>
              </div>
            </div>
          </div>

          <div class="card admin-table-card">
            <div class="tabs">
              <button data-act="tab" data-v="booking" class="${V.tab == "booking" ? "on" : ""}">Data Booking (${bs.length})</button>
              <button data-act="tab" data-v="users" class="${V.tab == "users" ? "on" : ""}">Data Pengguna (${totalUsers})</button>
            </div>

            <div class="tool">
              <label class="srch">${ic("search", 18)}<input id="q" placeholder="Cari nama, no. telp, plat..."></label>
              ${V.tab == "booking" ? `<select id="fs" aria-label="Filter status"><option value="">Semua status</option><option value="aktif">Aktif</option><option value="pending">Menunggu</option><option value="selesai">Selesai</option></select><button class="btn sm" data-act="addm">+ Tambah Booking</button>` : ""}
            </div>

            <div class="tw"><table id="tbl"></table></div>
          </div>
        </div>
      </main>
    </div>`;
  },
};

function fillAdmin() {
  const q = ($("#q")?.value || "").toLowerCase(),
    fs = $("#fs")?.value || "",
    E = (c) =>
      `<tr><td colspan="${c}" class="c mut">Data tidak ditemukan</td></tr>`;
  let h;

  if (V.tab == "users") {
    const r = S.users.filter(
      (u) =>
        u.role != "admin" &&
        ((u.nama || "") + (u.telp || "") + (u.email || ""))
          .toLowerCase()
          .includes(q),
    );
    h = `<thead><tr><th>Nama</th><th>No. Telp</th><th>Email</th><th>Aksi</th></tr></thead><tbody>${
      r
        .map(
          (u) => `<tr>
        <td><div style="display:flex;align-items:center;gap:8px"><span class="av" style="width:30px;height:30px;font-size:11px">${ini(u.nama)}</span> <b>${esc(u.nama)}</b></div></td>
        <td>${esc(u.telp)}</td>
        <td>${esc(u.email)}</td>
        <td><button class="btn d sm" data-act="delu" data-id="${esc(u.telp)}">Hapus</button></td>
      </tr>`,
        )
        .join("") || E(4)
    }</tbody>`;
  } else {
    const r = S.bookings
      .filter(
        (b) =>
          (!fs || b.status == fs) &&
          (b.id + b.nama + b.plat + b.slot).toLowerCase().includes(q),
      )
      .sort((a, b) => b.created - a.created);
    h = `<thead><tr><th>ID</th><th>Pengguna</th><th>No. Telp</th><th>Plat</th><th>Slot</th><th>Waktu</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${
      r
        .map(
          (b) => `<tr>
        <td><b>${b.id}</b></td>
        <td>${esc(b.nama)}</td>
        <td>${esc(b.telp || "—")}</td>
        <td>${esc(b.plat)}</td>
        <td><b>L${b.f}-${b.slot}</b></td>
        <td>${dt(b)}</td>
        <td><b>${rp(b.total)}</b></td>
        <td>${chipH(b.status)}</td>
        <td class="acts">${b.status == "aktif" ? `<button class="btn g sm" data-act="afin" data-id="${b.id}">Selesaikan</button>` : ""}<button class="btn d sm" data-act="delb" data-id="${b.id}">Hapus</button></td>
      </tr>`,
        )
        .join("") || E(9)
    }</tbody>`;
  }
  $("#tbl").innerHTML = h;
}

/* ---------- Render & navigasi ---------- */
function render() {
  clearInterval(tm);
  document.body.classList.toggle("admin", V.name == "admin");
  $("#app").innerHTML = (VIEWS[V.name] || VIEWS.login)();
  $("#app .scr")?.scrollTo(0, 0);
  if (V.name == "payment") tick();
  if (V.name == "admin") fillAdmin();
  if (V.name == "booking") calc();
}

function go(name, o = {}) {
  if (name != "login" && name != "register" && !me()) name = "login";
  if (name == "booking" && !sel) name = "denah";
  const keep = { floor: V.floor, fl: V.fl, tab: V.tab };
  V = { ...keep, name, ...o };
  if (name === "payment" && !o.m) V.m = localStorage.getItem("sispark_payment_method") || "QRIS";
  render();
}

function tick() {
  const b = getB(V.id);
  if (!b) return;
  const f = () => {
    const left = b.created + 9e5 - Date.now(),
      el = $("#cd");
    if (!el) return;
    if (left <= 0) {
      clearInterval(tm);
      S.bookings = S.bookings.filter((x) => x.id != b.id);
      save();
      toast("Waktu pembayaran habis", "err");
      go("denah");
      return;
    }
    el.textContent =
      String(Math.floor(left / 6e4)).padStart(2, "0") +
      ":" +
      String(Math.floor(left / 1e3) % 60).padStart(2, "0");
  };
  f();
  tm = setInterval(f, 1000);
}

function calc() {
  const jenis = (V.bk && V.bk.jenis) || "Mobil";
  const r = RATE[jenis] || RATE.Mobil;
  const d = V.bk ? V.bk.dur : 2;
  const du = $("#du"),
    sr = $("#sr"),
    s1 = $("#s1"),
    st = $("#st");
  if (!du) return;
  du.textContent = d;
  sr.textContent = rp(r) + "/jam";
  s1.textContent = rp(r * d);
  st.textContent = rp(r * d + FEE);
}

/* ---------- Aksi (tombol) ---------- */
const A = {
  go: (t) => go(t.dataset.v),

  togglepw(t) {
    const inp = $("#" + t.dataset.id);
    if (!inp) return;
    const show = inp.type === "password";
    inp.type = show ? "text" : "password";
    t.innerHTML = ic(show ? "eyeOff" : "eye", 20);
    t.setAttribute(
      "aria-label",
      show ? "Sembunyikan password" : "Tampilkan password",
    );
  },

  login() {
    const v = $("#em").value.trim().toLowerCase(),
      p = $("#pw").value;
    fldErr("em", "");
    fldErr("pw", "");
    if (!v) return fldErr("em", "Email / No. Telp wajib diisi");
    if (!p) return fldErr("pw", "Password wajib diisi");
    const u = S.users.find((u) => {
      const email = (u.email || "").toLowerCase();
      const telp = (u.telp || "").toLowerCase();
      return (email === v || telp === v) && u.pass === p;
    });
    if (!u) return toast("Email / No. Telp atau password salah", "err");
    S.cur = u.telp;
    save();
    go(u.role == "admin" ? "admin" : "home");
    toast("Selamat datang, " + u.nama.split(" ")[0]);
  },

  register() {
    const ids = ["rn", "rm", "re", "r1", "r2"];
    clearErrs(ids);
    const g = (id) => $("#" + id).value.trim();
    const [n, ph, e, p1, p2] = ids.map(g);
    const errs = [];

    if (!n) errs.push(["rn", "Nama lengkap wajib diisi"]);
    else if (n.length < 3) errs.push(["rn", "Nama minimal 3 karakter"]);
    else if (!/^[a-zA-Z\s.,'-]+$/.test(n))
      errs.push(["rn", "Hanya boleh huruf, spasi, titik, koma"]);

    if (!ph) errs.push(["rm", "No. Telp / WhatsApp wajib diisi"]);
    else if (!/^[0-9]+$/.test(ph))
      errs.push(["rm", "Hanya boleh angka (tanpa spasi/simbol/huruf)"]);
    else if (ph.length < 8) errs.push(["rm", "Minimal 8 digit angka"]);
    else if (ph.length > 15) errs.push(["rm", "Maksimal 15 digit angka"]);

    if (!e) errs.push(["re", "Email wajib diisi"]);
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
      errs.push(["re", "Format email tidak valid (contoh: nama@gmail.com)"]);

    if (!p1) errs.push(["r1", "Password wajib diisi"]);
    else if (p1.length < 6) errs.push(["r1", "Password minimal 6 karakter"]);

    if (!p2) errs.push(["r2", "Konfirmasi password wajib diisi"]);
    else if (p1 && p1 !== p2)
      errs.push(["r2", "Konfirmasi tidak sama dengan password"]);

    if (!errs.length) {
      if (S.users.some((u) => u.telp == ph))
        errs.push(["rm", "No. Telp sudah terdaftar"]);
      if (S.users.some((u) => (u.email || "").toLowerCase() == e.toLowerCase()))
        errs.push(["re", "Email sudah terdaftar"]);
    }

    if (errs.length) {
      errs.forEach(([id, msg]) => fldErr(id, msg));
      const first = $("#" + errs[0][0]);
      first?.focus();
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return toast(
        errs.length + " kolom perlu diperbaiki. Cek tanda merah.",
        "err",
      );
    }

    S.users.push({
      nama: n,
      telp: ph,
      email: e,
      pass: p1,
      role: "user",
    });
    S.cur = ph;
    save();
    go("home");
    toast("Akun berhasil dibuat");
  },

  floor: (t) => {
    V.floor = +t.dataset.v;
    render();
  },

  slot(t) {
    const id = t.dataset.id;
    if (taken(V.floor, id)) return toast("Slot " + id + " sudah terisi", "err");
    sel = sel && sel.f == V.floor && sel.id == id ? null : { f: V.floor, id };
    render();
  },

  tobook() {
    const last = mine()[0];
    V.bk = {
      date: mapSchedule.date,
      time: mapSchedule.time,
      dur: mapSchedule.dur,
      plat: last?.plat || "",
      jenis: last?.jenis || "Mobil",
    };
    go("booking", { bk: V.bk });
  },

  bseg(t) {
    if (!V.bk)
      V.bk = { date: today(), time: "10:00", dur: 2, plat: "", jenis: "Mobil" };
    V.bk.jenis = t.dataset.v;
    document
      .querySelectorAll("#bj button")
      .forEach((b) => b.classList.toggle("on", b == t));
    calc();
  },

  dur(t) {
    V.bk.dur = Math.min(12, Math.max(1, V.bk.dur + +t.dataset.d));
    calc();
  },

  topay() {
    if (taken(sel.f, sel.id)) {
      sel = null;
      toast("Slot baru saja terisi, pilih slot lain", "err");
      return go("denah");
    }

    const u = me();
    const plat = ($("#bp")?.value || V.bk.plat || "").trim();
    fldErr("bp", "");

    if (!plat) {
      fldErr("bp", "Nomor plat kendaraan wajib diisi");
      $("#bp")?.focus();
      return toast("Nomor plat kendaraan wajib diisi", "err");
    }
    if (plat.length < 3) {
      fldErr("bp", "Plat minimal 3 karakter");
      $("#bp")?.focus();
      return toast("Plat kendaraan minimal 3 karakter", "err");
    }

    const jenis = V.bk.jenis || "Mobil";
    const r = RATE[jenis] || RATE.Mobil;
    const b = V.bk;

    const bk = {
      id: nextId(),
      telp: u.telp,
      nama: u.nama,
      plat: plat.toUpperCase(),
      jenis,
      f: sel.f,
      slot: sel.id,
      date: $("#bd")?.value || b.date || today(),
      time: $("#bt")?.value || b.time || "10:00",
      dur: b.dur,
      rate: r,
      total: r * b.dur + FEE,
      status: "pending",
      created: Date.now(),
      method: "QRIS",
    };

    S.bookings.push(bk);
    save();
    sel = null;
    go("payment", { id: bk.id });
  },

  pm(t) {
    V.m = t.dataset.v;
    render();
  },

  pay() {
    const b = getB(V.id);
    b.status = "aktif";
    b.method = V.m;
    save();
    go("tiket", { id: b.id });
    toast("Pembayaran berhasil");
  },

  cancel() {
    S.bookings = S.bookings.filter((b) => b.id != V.id);
    save();
    toast("Booking dibatalkan");
    go("denah");
  },

  open(t) {
    const b = getB(t.dataset.id);
    if (!b) return;
    if (b.status === "pending" && Date.now() - b.created > 9e5) {
      S.bookings = S.bookings.filter((x) => x.id !== b.id);
      save();
      toast("Waktu pembayaran telah habis", "err");
      render();
      return;
    }
    go(b.status == "pending" ? "payment" : "tiket", { id: b.id, m: "QRIS" });
  },

  etiket() {
    const a = mine().find((b) => b.status == "aktif");
    if (a) return go("tiket", { id: a.id });
    toast("Belum ada parkir aktif. Silakan booking slot dulu.", "info");
    go("denah");
  },

  ext() {
    const b = getB(V.id);
    b.dur++;
    b.total += b.rate;
    save();
    render();
    toast("Durasi diperpanjang 1 jam");
  },

  fin() {
    getB(V.id).status = "selesai";
    save();
    render();
    toast("Parkir selesai, terima kasih!");
  },

  filt: (t) => {
    V.fl = t.dataset.v;
    render();
  },

  tarif: () =>
    modal(
      `<h3>Info Tarif Parkir</h3>${kv("Motor", rp(RATE.Motor) + " / jam")}${kv("Mobil", rp(RATE.Mobil) + " / jam")}${kv("Biaya layanan", rp(FEE) + " / booking")}<small>Maksimal durasi booking 12 jam. Slot menunggu pembayaran ditahan 15 menit.</small><button class="btn" data-act="close">Mengerti</button>`,
    ),

  close: closeM,

  logout() {
    S.cur = null;
    sel = null;
    save();
    go("login");
    toast("Anda telah keluar");
  },

  tab: (t) => {
    V.tab = t.dataset.v;
    render();
  },

  afin(t) {
    getB(t.dataset.id).status = "selesai";
    save();
    render();
    toast("Booking diselesaikan");
  },

  delb(t) {
    if (!confirm("Hapus booking " + t.dataset.id + "?")) return;
    S.bookings = S.bookings.filter((b) => b.id != t.dataset.id);
    save();
    render();
    toast("Booking dihapus");
  },

  delu(t) {
    if (!confirm("Hapus pengguna ini beserta booking-nya?")) return;
    S.users = S.users.filter((u) => u.telp != t.dataset.id);
    S.bookings = S.bookings.filter((b) => b.telp != t.dataset.id);
    save();
    render();
    toast("Pengguna dihapus");
  },

  addm: () =>
    modal(`<h3>Tambah Booking</h3>
    ${fld("mn", "Nama pengguna", "text", "Nama tamu")}
    ${fld("mp", "Plat kendaraan", "text", "AB 1234 CD")}
    ${fld("mt2", "No. Telp / WA (opsional)", "tel", "081234567890")}
    <div class="row2"><label class="fld">Kendaraan<select id="mj"><option>Mobil</option><option>Motor</option></select></label><label class="fld">Durasi (jam)<input id="md" type="number" min="1" max="12" value="2"></label></div>
    <div class="row2"><label class="fld">Lantai<select id="mf">${FL.map((f) => `<option>${f}</option>`).join("")}</select></label><label class="fld">Slot<select id="ms">${SL.map((s) => `<option>${s}</option>`).join("")}</select></label></div>
    <div class="row2"><label class="fld">Tanggal<input id="mt" type="date" value="${today()}"></label><label class="fld">Jam<select id="mh">${HOURS.map((h) => `<option>${h}</option>`).join("")}</select></label></div>
    <div class="row2"><button class="btn o" data-act="close">Batal</button><button class="btn" data-act="addsv">Simpan</button></div>`),

  addsv() {
    const ids = ["mn", "mp", "mt2"];
    clearErrs(ids);
    const g = (id) => ($("#" + id)?.value || "").trim(),
      n = g("mn"),
      p = g("mp"),
      ph = g("mt2"),
      f = +g("mf"),
      s = g("ms"),
      j = g("mj"),
      d = Math.min(12, Math.max(1, +g("md") || 1));
    const errs = [];

    if (!n) errs.push(["mn", "Nama wajib diisi"]);
    else if (n.length < 3) errs.push(["mn", "Nama minimal 3 karakter"]);
    else if (!/^[a-zA-Z\s.,'-]+$/.test(n))
      errs.push(["mn", "Hanya boleh huruf, spasi, titik, koma"]);

    if (!p) errs.push(["mp", "Plat wajib diisi"]);
    else if (p.length < 3) errs.push(["mp", "Plat minimal 3 karakter"]);

    if (ph) {
      if (!/^[0-9]+$/.test(ph))
        errs.push(["mt2", "Hanya boleh angka (tanpa spasi/simbol)"]);
      else if (ph.length < 8 || ph.length > 15)
        errs.push(["mt2", "Panjang harus 8–15 digit"]);
    }

    if (!errs.length && taken(f, s))
      errs.push(["ms", `Slot ${s} di lantai ${f} sudah terisi`]);

    if (errs.length) {
      errs.forEach(([id, msg]) => fldErr(id, msg));
      const first = $("#" + errs[0][0]);
      first?.focus();
      return toast(errs.length + " kolom perlu diperbaiki", "err");
    }

    const r = RATE[j] || RATE.Mobil;
    S.bookings.push({
      id: nextId(),
      telp: ph || "-",
      nama: n,
      plat: p.toUpperCase(),
      jenis: j,
      f,
      slot: s,
      date: g("mt"),
      time: g("mh"),
      dur: d,
      rate: r,
      total: r * d + FEE,
      status: "aktif",
      created: Date.now(),
      method: "Tunai",
    });
    save();
    closeM();
    render();
    toast("Data booking ditambahkan");
  },
};

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-act]");
  if (t && A[t.dataset.act]) {
    e.preventDefault();
    A[t.dataset.act](t);
  } else if (e.target.classList.contains("ov")) closeM();
});

document.addEventListener("submit", (e) => {
  const a = e.target.dataset.submit;
  if (a) {
    e.preventDefault();
    A[a]();
  }
});

document.addEventListener("input", (e) => {
  const id = e.target.id;
  if (
    [
      "rn",
      "rm",
      "re",
      "r1",
      "r2",
      "mn",
      "mp",
      "mt2",
      "em",
      "pw",
      "bp",
    ].includes(id)
  ) {
    fldErr(id, "");
  }
  if (id == "bp" && V.bk) {
    V.bk.plat = e.target.value;
  }
  if (id == "bd" || id == "bt") {
    if (V.bk) {
      V.bk.date = $("#bd").value || today();
      V.bk.time = $("#bt").value;
    }
  }
  if (id == "q") fillAdmin();
});

document.addEventListener("change", (e) => {
  if (e.target.id == "fs") fillAdmin();
});

document.addEventListener("keydown", (e) => {
  if (e.key == "Escape") closeM();
});



/* - Sinkronisasi PHP, buat demo aja - */
(() => {
  let byCell = {},
    slotMap = {},
    last = 0;
  localStorage.removeItem(KEY);
  S = { cur: null, users: [], bookings: [] };

  const api = async (path, method = "GET", body) => {
    try {
      const r = await fetch("api/" + path, {
        method,
        credentials: "same-origin",
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body && JSON.stringify(body),
      });
      return { ...(await r.json().catch(() => ({}))), ok: r.ok, status: r.status };
    } catch (e) {
      return { ok: false, pesan: "Server tidak dapat dihubungi" };
    }
  };
  const msg = (r) => (r.rinci ? Object.values(r.rinci).join(". ") : r.pesan);
  const ms = (s) => new Date(s.replace(" ", "T")).getTime();
  // Server memakai waktu WIB
  const wib = (s) => ms(s + "+07:00");
  const status_ui = (r) => {
    if (r.status_pembayaran === "Berhasil") {
      if (r.status_parkir === "Selesai") return "selesai";
      return Date.now() < wib(r.jam_masuk) + r.durasi_parkir * 36e5 ? "aktif" : "selesai";
    }
    return +r.kedaluwarsa ? null : "pending";
  };

  async function sync(me0) {
    const m = me0 ? { ok: true, data: me0 } : await api("me.php");
    if (!m.ok) return false;
    const [a, s, rv, pg] = await Promise.all([
      api("area.php"),
      api("slot.php?jam_masuk=" + encodeURIComponent(mapSchedule.date + " " + mapSchedule.time) + "&durasi_parkir=" + mapSchedule.dur),
      api("reservasi.php"),
      m.data.peran === "admin" ? api("pengendara.php") : {},
    ]);
    if (a.ok && s.ok) {
      slotMap = {};
      byCell = {};
      FL.length = 0;
      a.data.forEach((x) => FL.push(+x.id_area));
      Object.keys(BASE).forEach((k) => delete BASE[k]);
      FL.forEach((f) => {
        s.data
          .filter((x) => +x.id_area === f)
          .sort((x, y) => x.kode_slot.localeCompare(y.kode_slot))
          .slice(0, SL.length)
          .forEach((x, i) => {
            slotMap[x.id_slot] = { f, cell: SL[i] };
            byCell[f + "|" + SL[i]] = x;
          });
        BASE[f] = SL.filter((c) => (byCell[f + "|" + c] || { status_slot: "Terisi" }).status_slot === "Terisi");
      });
    }
    const key = {};
    S.users = [m.data, ...(pg.ok ? pg.data.filter((p) => p.id_pengendara !== m.data.id_pengendara) : [])].map((p) => {
      let k = p.no_hp || "id" + p.id_pengendara;
      if (Object.values(key).includes(k)) k += "#" + p.id_pengendara;
      key[p.id_pengendara] = k;
      return { id: p.id_pengendara, nama: p.nama, telp: k, email: p.email, pass: "", role: p.peran == "admin" ? "admin" : "user" };
    });
    S.cur = key[m.data.id_pengendara];
    if (rv.ok)
      S.bookings = rv.data
        .map((r) => {
          const sl = slotMap[r.id_slot],
            status = status_ui(r);
          return (
            sl &&
            status && {
              id: "SP-" + r.id_reservasi,
              rid: +r.id_reservasi,
              telp: key[r.id_pengendara],
              nama: r.nama_pengendara,
              plat: r.nomor_plat,
              jenis: r.jenis_kendaraan,
              f: sl.f,
              slot: sl.cell,
              date: r.jam_masuk.slice(0, 10),
              time: r.jam_masuk.slice(11, 16),
              dur: +r.durasi_parkir,
              rate: RATE[r.jenis_kendaraan],
              total: r.tarif_parkir != null ? +r.tarif_parkir : RATE[r.jenis_kendaraan] * r.durasi_parkir + FEE,
              status,
              created: wib(r.batas_pembayaran) - 9e5,
              method: r.metode_pembayaran || "QRIS",
            }
          );
        })
        .filter(Boolean);
    last = Date.now();
    return true;
  }

  const _go = go;
  go = (n, o) => {
    _go(n, o);
    if (S.cur && n != "booking" && Date.now() - last > 1500) sync().then(() => V.name == n && render());
  };

  const FIELD = { nama: "rn", no_hp: "rm", email: "re", password: "r1", kode_admin: "rk" };
  const prefKey = () => "sispark_settings_" + (me()?.id || me()?.email || "account");
  const readPrefs = () => {
    try { return JSON.parse(localStorage.getItem(prefKey())) || {}; } catch (_) { return {}; }
  };
  const savePrefs = (value) => localStorage.setItem(prefKey(), JSON.stringify(value));

  A.edit_profile = () => {
    const u = me();
    modal(`<h3>Ubah Profil</h3>
      <form data-submit="save_profile">
        ${fld("profile_name", "Nama", "text", "Nama lengkap", u.nama)}
        ${fld("profile_email", "Email", "email", "nama@email.com", u.email)}
        ${fld("profile_phone", "No. HP / WhatsApp", "tel", "08xxxxxxxxxx", String(u.telp || "").startsWith("id") ? "" : u.telp)}
        <div class="row2"><button type="button" class="btn o" data-act="close">Batal</button><button class="btn" type="submit">Simpan Perubahan</button></div>
      </form>`);
  };
  A.save_profile = async () => {
    const body = { nama: $("#profile_name").value.trim(), email: $("#profile_email").value.trim().toLowerCase(), no_hp: $("#profile_phone").value.trim() };
    if (!body.nama || !body.email) return toast("Nama dan email wajib diisi", "err");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) return toast("Format email tidak valid", "err");
    const r = await api("profil.php", "PUT", body);
    if (!r.ok) return toast(msg(r) || "Profil gagal diperbarui", "err");
    await sync(r.data);
    closeM(); render(); toast("Profil berhasil diperbarui");
  };
  A.payment_settings = () => {
    const current = localStorage.getItem("sispark_payment_method") || "QRIS";
    const methods = ["QRIS", "E-Wallet", "Virtual Account"];
    modal(`<h3>Metode Pembayaran</h3><p class="mut">Pilih metode yang akan dipilih otomatis saat melakukan pembayaran. Metode masih dapat diganti pada halaman pembayaran.</p>
      <label class="fld">Metode utama<select id="preferred_payment">${methods.map(m => `<option ${current === m ? "selected" : ""}>${m}</option>`).join("")}</select></label>
      <div class="row2"><button class="btn o" data-act="close">Batal</button><button class="btn" data-act="save_payment_settings">Simpan</button></div>`);
  };
  A.save_payment_settings = () => {
    localStorage.setItem("sispark_payment_method", $("#preferred_payment").value);
    closeM(); toast("Metode pembayaran utama disimpan");
  };
  A.notification_settings = () => {
    const p = readPrefs(), defaults = { booking: true, payment: true, reminder: true };
    const n = { ...defaults, ...(p.notifications || {}) };
    modal(`<h3>Notifikasi</h3><p class="mut">Atur jenis pemberitahuan yang ingin diaktifkan pada akun ini.</p>
      <label><input type="checkbox" id="notif_booking" ${n.booking ? "checked" : ""}> Informasi status booking</label>
      <label><input type="checkbox" id="notif_payment" ${n.payment ? "checked" : ""}> Informasi pembayaran</label>
      <label><input type="checkbox" id="notif_reminder" ${n.reminder ? "checked" : ""}> Pengingat jadwal parkir</label>
      <small class="mut">Preferensi disimpan pada browser/perangkat ini. Pengiriman notifikasi otomatis belum diaktifkan oleh server.</small>
      <div class="row2"><button class="btn o" data-act="close">Batal</button><button class="btn" data-act="save_notifications">Simpan</button></div>`);
  };
  A.save_notifications = () => {
    const p = readPrefs();
    p.notifications = { booking: $("#notif_booking").checked, payment: $("#notif_payment").checked, reminder: $("#notif_reminder").checked };
    savePrefs(p); closeM(); toast("Preferensi notifikasi disimpan");
  };
  A.security_settings = () => modal(`<h3>Keamanan Akun</h3><form data-submit="change_password">
      ${pwFld("current_password", "Password saat ini")}
      ${pwFld("new_password", "Password baru (minimal 8 karakter)")}
      ${pwFld("confirm_password", "Konfirmasi password baru")}
      <div class="row2"><button type="button" class="btn o" data-act="close">Batal</button><button class="btn" type="submit">Ubah Password</button></div>
    </form>`);
  A.change_password = async () => {
    const current_password = $("#current_password").value, new_password = $("#new_password").value, confirm_password = $("#confirm_password").value;
    if (new_password.length < 8) return toast("Password baru minimal 8 karakter", "err");
    if (new_password !== confirm_password) return toast("Konfirmasi password tidak sama", "err");
    const r = await api("keamanan.php", "POST", { current_password, new_password });
    if (!r.ok) return toast(msg(r) || "Password gagal diubah", "err");
    closeM(); toast("Password berhasil diubah");
  };
  A.login = async () => {
    const v = $("#em").value.trim().toLowerCase(),
      p = $("#pw").value;
    if (!v || !p) return toast("Email dan password wajib diisi", "err");
    const r = await api("login.php", "POST", { email: v, password: p });
    if (!r.ok || !(await sync(r.data))) return toast(msg(r) || "Gagal memuat data", "err");
    go(me().role == "admin" ? "admin" : "home");
    toast("Selamat datang, " + me().nama.split(" ")[0]);
  };
  A.register = async () => {
    const ids = ["rn", "rm", "re", "r1", "r2", "rk"];
    clearErrs(ids);
    const [n, ph, e, p1, p2, kode] = ids.map((id) => $("#" + id).value.trim());
    if (p1 !== p2) return fldErr("r2", "Konfirmasi tidak sama dengan password");
    const r = await api("register.php", "POST", { nama: n, email: e.toLowerCase(), no_hp: ph, password: p1, ...(kode && { peran: "admin", kode_admin: kode }) });
    if (!r.ok || !(await sync(r.data))) {
      Object.entries(r.rinci || {}).forEach(([k, m]) => FIELD[k] && fldErr(FIELD[k], m));
      return toast(msg(r) || "Gagal memuat data", "err");
    }
    go(me().role == "admin" ? "admin" : "home");
    toast("Akun berhasil dibuat");
  };
  A.logout = async () => {
    await api("logout.php", "POST", {});
    S = { cur: null, users: [], bookings: [] };
    sel = null;
    go("login");
    toast("Anda telah keluar");
  };

  A.topay = async () => {
    const x = sel && byCell[sel.f + "|" + sel.id];
    if (!x) return;
    const r = await api("reservasi.php", "POST", {
      id_slot: +x.id_slot,
      nomor_plat: ($("#bp")?.value || V.bk.plat || "").trim().toUpperCase(),
      jenis_kendaraan: V.bk.jenis || "Mobil",
      jam_masuk: `${$("#bd")?.value || V.bk.date} ${$("#bt")?.value || V.bk.time}`,
      durasi_parkir: V.bk.dur,
    });
    if (!r.ok) return toast(msg(r), "err");
    sel = null;
    await sync();
    go("payment", { id: "SP-" + r.data.id_reservasi, m: "QRIS" });
  };
  A.pay = async () => {
    const b = getB(V.id),
      r = await api("pembayaran.php", "POST", { id_reservasi: b.rid, metode_pembayaran: V.m });
    await sync();
    if (!r.ok) return toast(msg(r), "err"), r.status == 409 && go("denah");
    go("tiket", { id: b.id });
    toast("Pembayaran berhasil");
  };
  A.cancel = async () => {
    await api("reservasi.php?id=" + getB(V.id).rid, "DELETE");
    await sync();
    toast("Booking dibatalkan");
    go("denah");
  };

  const del = async (path, ask, done) => {
    if (!confirm(ask)) return;
    const r = await api(path, "DELETE");
    if (!r.ok) return toast(msg(r), "err");
    await sync();
    render();
    toast(done);
  };
  A.delb = (t) => del("reservasi.php?id=" + getB(t.dataset.id).rid, "Hapus booking " + t.dataset.id + "?", "Booking dihapus");
  A.delu = (t) =>
    del("pengendara.php?id=" + S.users.find((u) => u.telp == t.dataset.id).id, "Hapus pengguna ini beserta booking-nya?", "Pengguna dihapus");

  A.ext = async () => {
    const b = getB(V.id);
    if (!b?.rid) return toast("Data reservasi tidak ditemukan", "err");
    if (!confirm("Perpanjang parkir selama 1 jam dengan tambahan biaya " + rp(b.rate) + "?")) return;
    const r = await api("reservasi.php?id=" + b.rid + "&aksi=perpanjang", "PUT", {});
    if (!r.ok) return toast(msg(r), "err");
    await sync();
    render();
    toast("Parkir berhasil diperpanjang 1 jam");
  };
  A.fin = async () => {
    const b = getB(V.id);
    if (!b?.rid) return toast("Data reservasi tidak ditemukan", "err");
    if (!confirm("Apakah kendaraan sudah keluar dan parkir ingin diselesaikan?")) return;
    const r = await api("reservasi.php?id=" + b.rid + "&aksi=selesai", "PUT", {});
    if (!r.ok) return toast(msg(r), "err");
    await sync();
    render();
    toast("Parkir selesai, terima kasih!");
  };
  A.afin = async (t) => {
    const b = getB(t.dataset.id);
    if (!b?.rid) return toast("Data reservasi tidak ditemukan", "err");
    if (!confirm("Selesaikan booking " + b.id + "?")) return;
    const r = await api("reservasi.php?id=" + b.rid + "&aksi=selesai", "PUT", {});
    if (!r.ok) return toast(msg(r), "err");
    await sync();
    render();
    toast("Booking diselesaikan");
  };
  A.addm = () => {
    const users = S.users.filter((u) => u.role !== "admin");
    const slots = FL.flatMap((f) => SL.map((cell) => ({ f, cell, slot: byCell[f + "|" + cell] })))
      .filter((x) => x.slot && x.slot.status_slot === "Tersedia");
    if (!users.length) return toast("Belum ada pengguna terdaftar untuk dibuatkan booking", "err");
    if (!slots.length) return toast("Tidak ada slot parkir yang tersedia", "err");
    modal(`<h3>Tambah Booking</h3>
      <label class="fld">Pengguna terdaftar<select id="mu">${users.map((u) => `<option value="${u.id}">${esc(u.nama)} — ${esc(u.email || u.telp)}</option>`).join("")}</select></label>
      ${fld("mp", "Plat kendaraan", "text", "AB 1234 CD")}
      <div class="row2"><label class="fld">Kendaraan<select id="mj"><option>Mobil</option><option>Motor</option></select></label><label class="fld">Durasi (jam)<input id="md" type="number" min="1" max="12" value="2"></label></div>
      <label class="fld">Slot tersedia<select id="ms">${slots.map((x) => `<option value="${x.slot.id_slot}">Lantai ${x.f} — ${x.cell}</option>`).join("")}</select></label>
      <div class="row2"><label class="fld">Tanggal<input id="mt" type="date" value="${today()}"></label><label class="fld">Jam<select id="mh">${HOURS.map((h) => `<option>${h}</option>`).join("")}</select></label></div>
      <small class="mut">Booking admin dibuat dengan status menunggu pembayaran. Pengguna harus menyelesaikan pembayaran sebelum parkir aktif.</small>
      <div class="row2"><button class="btn o" data-act="close">Batal</button><button class="btn" data-act="addsv">Simpan</button></div>`);
  };
  A.addsv = async () => {
    const plate = $("#mp")?.value.trim().toUpperCase() || "";
    const idPengendara = Number($("#mu")?.value);
    const idSlot = Number($("#ms")?.value);
    const jenis = $("#mj")?.value || "Mobil";
    const durasi = Number($("#md")?.value);
    const tanggal = $("#mt")?.value || "";
    const jam = $("#mh")?.value || "";
    clearErrs(["mp"]);
    if (!/^[A-Z0-9 ]{3,15}$/.test(plate)) {
      fldErr("mp", "Plat 3–15 karakter, hanya huruf dan angka");
      return toast("Periksa nomor plat kendaraan", "err");
    }
    if (!idPengendara || !idSlot || !tanggal || !jam || !Number.isInteger(durasi) || durasi < 1 || durasi > 12) {
      return toast("Lengkapi data booking dengan benar", "err");
    }
    const r = await api("reservasi.php", "POST", {
      id_pengendara: idPengendara,
      id_slot: idSlot,
      nomor_plat: plate,
      jenis_kendaraan: jenis,
      jam_masuk: tanggal + " " + jam,
      durasi_parkir: durasi,
    });
    if (!r.ok) return toast(msg(r), "err");
    closeM();
    await sync();
    render();
    toast("Booking berhasil ditambahkan; menunggu pembayaran");
  };
  A.mapdur = async (t) => {
    mapSchedule.dur = Math.min(12, Math.max(1, mapSchedule.dur + Number(t.dataset.d)));
    sel = null;
    await sync();
    if (V.name === "denah") render();
  };

  document.addEventListener("change", async (e) => {
    if (e.target.id !== "map_date" && e.target.id !== "map_time") return;
    if (e.target.id === "map_date") mapSchedule.date = e.target.value || today();
    if (e.target.id === "map_time") mapSchedule.time = e.target.value || "10:00";
    sel = null;
    await sync();
    if (V.name === "denah") render();
  });

  sync().then((ok) => ok && go(me().role == "admin" ? "admin" : "home"));
})();
const u0 = me();
if (u0) V = { name: u0.role == "admin" ? "admin" : "home" };
else S.cur = null;
render();

