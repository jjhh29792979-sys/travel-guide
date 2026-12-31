// 화면과 저장. 고친 내용은 이 브라우저에 저장됩니다.
{
const $ = s => document.querySelector(s);
const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const uid = () => "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const clone = x => JSON.parse(JSON.stringify(x));
const url = u => /^https?:\/\//i.test(u || "") ? u : "";
const EMBED = (() => { try { return self !== top; } catch { return true; } })();
const REGIONS = { "제주": [33.38, 126.55, 10], "부산": [35.16, 129.08, 11], "여수": [34.74, 127.72, 12], "강릉": [37.77, 128.9, 12], "경주": [35.84, 129.22, 12], "전주": [35.82, 127.13, 13], "서울": [37.56, 126.99, 12], "속초": [38.2, 128.58, 13], "통영": [34.85, 128.43, 12], "거제": [34.88, 128.62, 11], "목포": [34.81, 126.39, 13], "담양": [35.32, 126.99, 12], "남해": [34.79, 127.965, 11], "그 밖의 지역": [36.2, 127.8, 7] };

const okTrips = d => Array.isArray(d) && d.every(t => t && typeof t.title === "string" && t.days > 0 && Array.isArray(t.center) && Array.isArray(t.places) && Array.isArray(t.plan) && t.places.every(p => p && CATEGORIES[p.cat]) && t.plan.every(i => i && SLOTS.includes(i.slot)));
// 이전 버전에서 직접 추가한 장소를 옮겨 옴
function migrate(old) {
  const slot = t => { const h = parseInt(t); return h < 9 ? "아침" : h < 11 ? "오전" : h < 14 ? "점심" : h < 17 ? "오후" : h < 20 ? "저녁" : "밤"; };
  const fix = p => ({ ...p, cat: p.cat === "sun" ? "spot" : p.cat, memo: [p.good, p.warn].filter(Boolean).join(". ") });
  const res = clone(DEFAULT_TRIPS);
  for (const t of old) {
    if (t.id === "namhae-2027") { res[0].places.push(...t.places.filter(p => p.id[0] === "x").map(fix)); continue; }
    res.push({ id: t.id, title: t.title, start: "", days: Math.max(1, ...t.plan.map(i => i.day)), center: t.center, zoom: t.zoom, places: t.places.map(fix), plan: t.plan.map(i => ({ id: i.id, day: i.day, slot: slot(i.time), place: i.place || "", memo: [i.title, i.memo].filter(Boolean).join(". ") })) });
  }
  return res;
}
let trips = clone(DEFAULT_TRIPS);
try {
  const d = JSON.parse(ls.get("tg2-trips")), o = JSON.parse(ls.get("tg-trips"));
  if (d && okTrips(d)) trips = d; else if (Array.isArray(o)) { const m = migrate(o); if (okTrips(m)) trips = m; }
} catch {}
// 기본 데이터에 새로 생긴 장소를, 이미 저장된 여행에도 한 번만 더해 줌
for (const d of DEFAULT_TRIPS) { const t = trips.find(x => x.id === d.id), v = t?.v || 1; if (t && v < (d.v || 1)) { for (const p of d.places) { const q = t.places.find(x => x.id === p.id); if (q) for (const k of ["rate", "rateN", "yt"]) if (q[k] == null || q[k] === "") if (p[k] != null) q[k] = p[k]; } t.places.push(...clone(d.places.filter(p => p.since > v && !t.places.some(q => q.id === p.id)))); for (const i of t.plan) if (i.id === "i4" && i.place === "p5") Object.assign(i, clone(d.plan.find(x => x.id === "i4")), { day: i.day, slot: i.slot });
  // 뺀 장소라도 직접 일정에 담은 곳은 남겨 둠
  t.places = t.places.filter(p => !(d.removed || []).includes(p.id) || t.plan.some(i => i.place === p.id)); t.v = d.v; } }
let me = null, watch = null, follow = false, dest = null, sort = ls.get("tg-sort") || "base";
let trip = null, tab = "places", day = 1, hidden = new Set(), sel = "", view = null, picking = null;

const save = () => ls.set("tg2-trips", JSON.stringify(trips));
const place = id => trip.places.find(p => p.id === id);
const by = d => trip.plan.filter(i => i.day === d).sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot));
const dateOf = (t, n) => { if (!t.start) return ""; const [y, m, d] = t.start.split("-").map(Number), x = new Date(y, m - 1, d + n - 1); return `${x.getMonth() + 1}.${x.getDate()} ${"일월화수목금토"[x.getDay()]}`; };
const range = t => t.start ? (t.days > 1 ? `${dateOf(t, 1)} ~ ${dateOf(t, t.days)}` : dateOf(t, 1)) : `${t.days}일`;
const nv = p => url(p.link) || "https://map.naver.com/p/search/" + encodeURIComponent((p.query || p.name) + " " + (p.addr || trip.title).split(" ").slice(0, 2).join(" "));
const mapEl = $("#map");
const toast = (m, ms = 6000) => { const t = $("#toast"); t.textContent = m; t.hidden = !m; clearTimeout(toast.t); if (m && ms) toast.t = setTimeout(() => t.hidden = true, ms); };

/* ---------- 첫 화면 ---------- */
function home() {
  trip = null; picking = null; setDest(null); toast(""); $("#home").hidden = false; $("#trip").hidden = true; document.title = "여행 지도";
  $("#trips").innerHTML = trips.map(t => `<button class="dest" data-t="${esc(t.id)}"><div><b>${esc(t.title)}</b><span>${esc(range(t))} · 장소 ${t.places.length}곳</span></div><i aria-hidden="true">›</i></button>`).join("") + `<button class="main" id="new">여행지 추가하기</button>`;
}
function openTrip(t) {
  trip = t; tab = "places"; day = 1; hidden = new Set(); sel = ""; view = null; picking = null; setDest(null);
  $("#home").hidden = true; $("#trip").hidden = false; render(); fit(); connect();
}
$("#trips").onclick = e => { const b = e.target.closest("[data-t]"); if (b) openTrip(trips.find(t => t.id === b.dataset.t)); else if (e.target.id === "new") tripForm(); };
$("#back").onclick = home;

/* ---------- 지도 ---------- */
const shown = () => tab === "plan" ? [...new Set(by(day).map(i => place(i.place)).filter(Boolean))] : trip.places.filter(p => !hidden.has(p.cat));
function draw() {
  if (!trip) return;
  const w = mapEl.clientWidth, h = mapEl.clientHeight; if (!w || !h) return;
  if (!view) view = fitView(w, h, shown(), trip.center, trip.zoom);
  view.w = w; view.h = h;
  $("#base").innerHTML = nmap ? "" : baseSVG(view);
  const planned = new Set(trip.plan.map(i => i.place));
  const nodes = shown().filter(p => p.lat != null).map((p, i) => { const [x, y] = nmap ? naverPos(p) : project(view, p.lat, p.lng); return { id: p.id, name: p.name, color: CATEGORIES[p.cat].color, x, y, num: tab === "plan" ? i + 1 : 0, on: p.id === sel, chosen: planned.has(p.id) }; });
  $("#pins").setAttribute("viewBox", `0 0 ${w} ${h}`);
  $("#pins").innerHTML = pinSVG({ w, h, nodes, route: tab === "plan", mind: $("#mind").checked ? trip.title : "", me: me && [...at(me), me.acc * pxPerM(me.lat)], dest: dest && dest.lat != null && at(dest) });
}
const at = p => nmap ? naverPos(p) : project(view, p.lat, p.lng);
const pxPerM = lat => (nmap ? 256 * 2 ** nmap.getZoom() : view.k) / (40075017 * Math.cos(lat * Math.PI / 180));
let raf = 0; const redraw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
function fit() {
  const v = fitView(mapEl.clientWidth, mapEl.clientHeight, shown(), trip.center, trip.zoom);
  if (nmap) { nmap.setZoom(Math.max(6, Math.min(16, Math.floor(Math.log2(v.k / 256))))); nmap.setCenter(new naver.maps.LatLng(invY(v.cy), v.cx * 360 - 180)); }
  view = v; redraw();
}
function zoomAt(f, x = mapEl.clientWidth / 2, y = mapEl.clientHeight / 2) {
  if (nmap) return nmap.setZoom(nmap.getZoom() + (f > 1 ? 1 : -1));
  const k = Math.max(256 * 2 ** 6, Math.min(256 * 2 ** 18, view.k * f)), ax = x - view.w / 2, ay = y - view.h / 2;
  view.cx += ax / view.k - ax / k; view.cy += ay / view.k - ay / k; view.k = k; redraw();
}
function setPicked(lat, lng) {
  if (!picking) return;
  Object.assign(picking, { lat: +lat.toFixed(6), lng: +lng.toFixed(6), approx: false }); sel = picking.id; picking = null; toast(""); save(); render();
}
function startPick(p) { picking = p; toast(`지도에서 '${p.name}' 위치를 누르세요`, 0); mapEl.scrollIntoView({ block: "center" }); }
const pts = new Map(); let moved = 0, dist = 0;
mapEl.addEventListener("pointerdown", e => { if (nmap || e.target.closest("button,label,#dest")) return; if (!pts.size) moved = 0; pts.set(e.pointerId, [e.clientX, e.clientY]); dist = 0; });
addEventListener("pointermove", e => {
  const o = pts.get(e.pointerId); if (!o || !view) return;
  const dx = e.clientX - o[0], dy = e.clientY - o[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
  if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = mapEl.getBoundingClientRect(); if (dist) zoomAt(d / dist, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); dist = d; }
  else { view.cx -= dx / view.k; view.cy -= dy / view.k; redraw(); }
});
for (const t of ["pointerup", "pointercancel"]) addEventListener(t, e => { pts.delete(e.pointerId); dist = 0; });
let wheelAt = 0;
mapEl.addEventListener("wheel", e => {
  if (nmap) {   // 핀 위에서 굴린 휠도 네이버 지도 확대로 넘김
    if (e.target.closest("#pins")) { e.preventDefault(); if (Date.now() - wheelAt > 150) { wheelAt = Date.now(); zoomAt(e.deltaY < 0 ? 2 : .5); } }
    return;
  }
  e.preventDefault(); const r = mapEl.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * .0015), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
mapEl.addEventListener("click", e => {
  if (moved > 8 || e.target.closest("button,label,#dest")) return;
  const g = !picking && e.target.closest("[data-id]");
  if (!g) { if (!nmap && !e.target.closest("#dest")) { const r = mapEl.getBoundingClientRect(); tapped(...unproject(view, e.clientX - r.left, e.clientY - r.top)); } return; }
  sel = g.dataset.id; setDest(destOf(place(sel))); tab = "places"; hidden.delete(place(sel).cat); render(); $(`[data-p="${CSS.escape(sel)}"]`)?.scrollIntoView({ block: "nearest" });
});
$("#zin").onclick = () => zoomAt(1.6); $("#zout").onclick = () => zoomAt(1 / 1.6); $("#mind").onchange = redraw;
$("#sat").checked = ls.get("tg-sat") === "1";
$("#sat").onchange = e => { setSatellite(e.target.checked); ls.set("tg-sat", e.target.checked ? "1" : ""); };
const ro = new ResizeObserver(redraw); ro.observe(mapEl);

/* ---------- 내 위치 ---------- */
const dist2 = (a, b) => { const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const km = d => d < 1 ? Math.round(d * 100) * 10 + "m" : d.toFixed(d < 10 ? 1 : 0) + "km";
const far = p => me && p.lat != null ? dist2(me, p) : null;
function centerOn(p, z = 14) {
  if (nmap) { if (nmap.getZoom() < z) nmap.setZoom(z); nmap.setCenter(new naver.maps.LatLng(p.lat, p.lng)); }
  else { view.k = Math.max(view.k, 256 * 2 ** (z - 1)); view.cx = mx(p.lng); view.cy = my(p.lat); }
  redraw();
}
function stopGps() { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; me = null; $("#gps").setAttribute("aria-pressed", "false"); if (trip) render(); drawDest(); }
$("#gps").onclick = () => {
  if (watch != null) return stopGps();
  if (EMBED) return toast("미리보기에서는 위치를 쓸 수 없어요. 웹 주소에서 열어 주세요.");
  if (!navigator.geolocation) return toast("이 브라우저는 위치 기능을 지원하지 않아요.");
  $("#gps").setAttribute("aria-pressed", "true"); follow = true; toast("내 위치를 찾는 중이에요.", 0);
  let listed = 0;
  watch = navigator.geolocation.watchPosition(g => {
    me = { lat: g.coords.latitude, lng: g.coords.longitude, acc: g.coords.accuracy };
    if (!trip) return;
    if (follow) { follow = false; toast(""); centerOn(me); }
    // 목록의 거리는 30초마다만 새로 그려, 입력 중인 내용을 방해하지 않음
    if (Date.now() - listed > 30000 && !$("#panel").contains(document.activeElement)) { listed = Date.now(); render(); } else redraw();
    drawDest();
  }, e => {
    const first = !me; if (first) stopGps();
    if (first || e.code === 1) toast(e.code === 1 ? "위치 권한이 꺼져 있어요. 휴대폰 설정에서 이 브라우저의 위치를 허용해 주세요." : "위치를 찾지 못했어요. 실외에서 다시 눌러 주세요.", 9000);
  }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
};

/* ---------- 도착지와 네이버 내비 ---------- */
const UA = navigator.userAgent, ANDROID = /Android/i.test(UA), IOS = /iPhone|iPad|iPod/i.test(UA) || (/Mac/.test(UA) && navigator.maxTouchPoints > 1);
const destOf = p => ({ id: p.id, name: p.name, lat: p.lat, lng: p.lng, approx: p.approx, addr: p.addr, q: ((p.query || p.name) + " " + (p.addr || "").split(" ").slice(0, 2).join(" ")).trim() });
function naverApp(action, d) {
  // 대략 위치만 아는 곳은 엉뚱한 데로 안내하지 않도록 가게 이름으로 검색
  const exact = d.lat != null && !d.approx;
  const q = (exact ? `${action}?dlat=${d.lat}&dlng=${d.lng}&dname=${encodeURIComponent(d.name)}` : `search?query=${encodeURIComponent(d.q)}`) + `&appname=${encodeURIComponent(location.origin + location.pathname)}`;
  if (IOS) return "nmap://" + q;
  if (ANDROID) return `intent://${q}#Intent;scheme=nmap;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.nhn.android.nmap;end`;
  return "https://map.naver.com/p/search/" + encodeURIComponent(exact && !d.id ? d.addr || `${d.lat},${d.lng}` : d.q);
}
function setDest(d) { dest = d; drawDest(); redraw(); }
function drawDest() {
  const el = $("#dest"); el.hidden = !dest; if (!dest) { el.innerHTML = ""; return; }
  const phone = IOS || ANDROID, f = far(dest);
  el.innerHTML = `<button class="plain x" aria-label="도착지 지우기">×</button><b>${esc(dest.name)}</b><p>${esc([f != null ? "직선거리 " + km(f) : "", dest.addr].filter(Boolean).join(" · ") || "도착지로 설정했어요")}</p>
  <div class="go">${phone ? `<a class="main" href="${esc(naverApp("navigation", dest))}">${dest.approx ? "네이버 지도에서 찾기" : "내비 시작"}</a>${dest.approx ? "" : `<a href="${esc(naverApp("route/car", dest))}">경로 보기</a>`}` : `<a class="main" href="${esc(naverApp("", dest))}" target="_blank" rel="noopener">네이버 지도에서 보기</a>`}</div>
  ${phone ? `<a class="get" href="${IOS ? "https://apps.apple.com/kr/app/id311867728" : "https://play.google.com/store/apps/details?id=com.nhn.android.nmap"}">앱이 안 열리면 네이버 지도 설치</a>` : `<span class="get">내비는 휴대폰에서 열면 바로 시작돼요</span>`}`;
  el.querySelector(".x").onclick = () => setDest(null);
}
async function tapped(lat, lng) {
  if (picking) return setPicked(lat, lng);
  const d = { name: "지도에서 고른 곳", lat: +lat.toFixed(6), lng: +lng.toFixed(6), addr: "", q: "" };
  setDest(d); const a = await addressOf(lat, lng);
  if (a && dest === d) { d.addr = a; drawDest(); }
}

let tried = false;
async function connect() {
  if (nmap) { fit(); return locate(); }
  if (tried) return; tried = true;
  if (EMBED) return toast("미리보기라 약도로 보여요. 웹에 올리면 네이버 지도가 나와요.", 8000);
  const id = ls.get("tg-key") || NAVER_CLIENT_ID; if (!id) return;
  try {
    await loadNaver(id); if (!trip) { tried = false; return; }
    startNaver($("#naver"), trip.center, trip.zoom, redraw, tapped); fit(); locate();
  } catch (e) { redraw(); toast(e.message, 0); }
}
window.addEventListener("naver-auth-fail", e => { redraw(); toast(e.detail, 0); });
async function locate() {
  const t = trip; let n = 0;
  for (const p of t.places) if ((p.approx || p.lat == null) && p.addr) { const g = await geocode(p.addr); if (g) { Object.assign(p, g, { approx: false }); n++; if (dest?.id === p.id) setDest(destOf(p)); } }
  if (n) { save(); if (trip === t) fit(); }
}

/* ---------- 화면 ---------- */
const opt = (v, cur, label = v) => `<option value="${esc(v)}"${String(v) === String(cur) ? " selected" : ""}>${esc(label)}</option>`;
const days = () => Array.from({ length: trip.days }, (_, i) => i + 1);
function render() {
  $("#t-name").textContent = trip.title; $("#t-date").textContent = range(trip); document.title = trip.title + " 여행 지도";
  document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === tab));
  $("#bar").innerHTML = tab === "places"
    ? Object.entries(CATEGORIES).map(([k, c]) => `<label style="--c:${c.color}"><input type="checkbox" data-cat="${k}"${hidden.has(k) ? "" : " checked"}>${c.name} ${trip.places.filter(p => p.cat === k).length}</label>`).join("")
    : days().map(d => `<button data-day="${d}" aria-pressed="${d === day}">${d}일차${trip.start ? " · " + dateOf(trip, d) : ""}</button>`).join("");
  $("#panel").innerHTML = tab === "places" ? placesHTML() : planHTML();
  redraw();
}
function placesHTML() {
  const list = trip.places.filter(p => !hidden.has(p.cat));
  // 별점순은 평가한 사람이 적으면 낮춰 계산 (1명이 준 5.0이 맨 위로 오지 않게)
  const score = p => p.rate ? (p.rate * p.rateN + 3.8 * 5) / (p.rateN + 5) : 0;
  if (sort === "rate") list.sort((a, b) => score(b) - score(a));
  if (sort === "near" && me) list.sort((a, b) => (far(a) ?? 1e9) - (far(b) ?? 1e9));
  const head = trip.places.length > 1 ? `<label class="sort"><span>${trip.places.some(p => p.rate) ? "별점은 다이닝코드 기준" : ""}</span><select id="sort" aria-label="정렬">${opt("base", sort, "기본 순서")}${opt("rate", sort, "별점순")}${opt("near", sort, "가까운 순")}</select></label>` : "";
  return head + list.map(p => {
    const its = trip.plan.filter(i => i.place === p.id), c = CATEGORIES[p.cat];
    return `<article class="item${p.id === sel ? " on" : ""}" data-p="${esc(p.id)}" style="--c:${c.color}">
    <label><input type="checkbox" data-pick${its.length ? " checked" : ""}><span><b>${esc(p.name)}</b> <em>${c.name}</em>${p.rate ? ` <span class="star">★ ${(+p.rate).toFixed(1)} (${p.rateN}명)</span>` : ""}</span></label>
    ${its.map(i => `<div class="when" data-i="${esc(i.id)}"><select data-k="day" aria-label="며칠째">${days().map(d => opt(d, i.day, d + "일차")).join("")}</select><select data-k="slot" aria-label="시간대">${SLOTS.map(s => opt(s, i.slot)).join("")}</select><input data-k="memo" value="${esc(i.memo)}" placeholder="비고" aria-label="비고"></div>`).join("")}
    ${p.memo ? `<p>${esc(p.memo)}</p>` : ""}<p class="sub">${esc([far(p) != null ? km(far(p)) : "", p.hours, p.tel].filter(Boolean).join(" · ") || p.addr)}</p>
    <div class="acts"><button class="link go" data-a="dest">도착지로</button><a href="${esc(nv(p))}" target="_blank" rel="noopener">네이버 지도</a>${url(p.book) ? `<a href="${esc(p.book)}" target="_blank" rel="noopener">예약</a>` : ""}<a href="${esc(url(p.yt) || "https://www.youtube.com/results?search_query=" + encodeURIComponent(trip.title + " " + p.name))}" target="_blank" rel="noopener">${url(p.yt) ? "유튜브" : "유튜브 검색"}</a><button class="link" data-a="edit">수정</button>${p.lat == null ? `<button class="link" data-a="pin">위치 찍기</button>` : ""}</div></article>`;
  }).join("") + (trip.places.length ? "" : `<p style="padding:24px 0 0">가고 싶은 식당, 카페, 놀거리를 추가하세요.</p>`) + `<div class="foot"><button class="main" data-a="add">장소 추가</button></div>`;
}
function choices(slot, cur) {
  const f = SLOT_FIRST[slot], ks = [f, ...Object.keys(CATEGORIES).filter(k => k !== f)];
  return `<option value="">고르기</option>` + ks.map(k => { const ps = trip.places.filter(p => p.cat === k); return ps.length ? `<optgroup label="${CATEGORIES[k].name}">${ps.map(p => opt(p.id, cur, p.name)).join("")}</optgroup>` : ""; }).join("");
}
function planHTML() {
  return SLOTS.map(s => {
    const its = by(day).filter(i => i.slot === s), rows = its.length ? its : [null];
    return `<div class="slot" data-s="${s}"><span>${s}</span><div>${rows.map(i => `<div class="pick" data-i="${i ? esc(i.id) : ""}"><select data-k="place" aria-label="${s} 장소">${choices(s, i?.place)}</select><input data-k="memo" value="${esc(i?.memo)}" placeholder="비고" aria-label="${s} 비고"></div>`).join("")}${its.length ? `<button class="link" data-a="more">+ 하나 더</button>` : ""}</div></div>`;
  }).join("") + `<div class="foot">${EMBED ? "" : `<button data-a="print">PDF로 저장</button>`}<button class="main" data-a="add">장소 추가</button></div>`;
}
document.querySelector(".seg").onclick = e => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; render(); $("#panel").scrollTop = 0; fit(); } };
$("#bar").onclick = e => { const b = e.target.closest("[data-day]"); if (b) { day = +b.dataset.day; render(); fit(); } };
$("#bar").onchange = e => { const k = e.target.dataset.cat; hidden[e.target.checked ? "delete" : "add"](k); render(); $(`[data-cat="${k}"]`).focus(); };
const prune = () => { trip.plan = trip.plan.filter(i => i.place || i.memo); };
$("#panel").addEventListener("input", e => {
  if (e.target.dataset.k !== "memo") return;
  const box = e.target.closest("[data-i]"); let i = trip.plan.find(x => x.id === box.dataset.i);
  if (!i) { i = { id: uid(), day, slot: box.closest("[data-s]").dataset.s, place: "", memo: "" }; trip.plan.push(i); box.dataset.i = i.id; }
  i.memo = e.target.value; save();
});
$("#panel").addEventListener("change", e => {
  const t = e.target, k = t.dataset.k;
  if (t.id === "sort") { sort = t.value; ls.set("tg-sort", sort); if (sort === "near" && !me) { if (watch == null) $("#gps").click(); } render(); $("#sort").focus(); return; }
  if ("pick" in t.dataset) {
    const p = place(t.closest("[data-p]").dataset.p); sel = p.id;
    if (t.checked) trip.plan.push({ id: uid(), day: Math.min(day, trip.days), slot: CATEGORIES[p.cat].slot, place: p.id, memo: "" }); else trip.plan = trip.plan.filter(i => i.place !== p.id);
    save(); render(); $(`[data-p="${CSS.escape(p.id)}"] [data-pick]`).focus(); return;
  }
  if (!k || k === "memo") return;
  const box = t.closest("[data-i]"); let i = trip.plan.find(x => x.id === box.dataset.i);
  if (!i) { i = { id: uid(), day, slot: box.closest("[data-s]").dataset.s, place: "", memo: "" }; trip.plan.push(i); }
  i[k] = k === "day" ? +t.value : t.value; prune(); save(); render(); if (tab === "plan") fit();
});
$("#panel").onclick = e => {
  const b = e.target.closest("[data-a]"); if (!b) return; const p = place(b.closest("[data-p]")?.dataset.p);
  ({ dest: () => { sel = p.id; setDest(destOf(p)); render(); if (p.lat != null && p.lng != null) centerOn(p); mapEl.scrollIntoView({ block: "center" }); }, add: () => placeForm(), edit: () => placeForm(p), pin: () => startPick(p), print: () => print(),
    more: () => { const s = b.closest("[data-s]").dataset.s; b.insertAdjacentHTML("beforebegin", `<div class="pick" data-i=""><select data-k="place" aria-label="${s} 장소">${choices(s, "")}</select><input data-k="memo" placeholder="비고" aria-label="${s} 비고"></div>`); b.remove(); } })[b.dataset.a]?.();
};

/* ---------- 입력 창 ---------- */
const f = (n, label, v = "", a = "") => `<label class="f">${label}<input name="${n}" value="${esc(v)}" ${a}></label>`;
function ask(title, body, ok, submit, del) {
  const d = $("#dlg");
  d.innerHTML = `<form><h2>${title}</h2>${body}<p class="err" id="err"></p><div class="foot">${del ? `<button type="button" id="del">삭제</button>` : `<button type="button" id="x">닫기</button>`}<button class="main">${ok}</button></div></form>`;
  d.querySelector("form").onsubmit = async e => { e.preventDefault(); const m = await submit(Object.fromEntries(new FormData(e.target))); if (m) $("#err").textContent = m; else d.close(); };
  if (del) { let sure = 0; $("#del").onclick = e => { if (!sure++) { e.target.textContent = "정말 삭제"; return; } d.close(); del(); }; } else $("#x").onclick = () => d.close();
  d.showModal();
}
$("#dlg").addEventListener("click", e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
function tripForm(t) {
  ask(t ? "여행 정보" : "여행지 추가", (t ? "" : `<label class="f">지역<select name="region">${Object.keys(REGIONS).map(r => opt(r)).join("")}</select></label>`)
    + f("title", t ? "이름" : "이름 (비우면 지역 이름)", t?.title, (t ? "required " : "") + 'maxlength="16"') + `<div class="two">${f("start", "출발하는 날", t?.start, 'type="date"')}${f("days", "며칠 동안", t?.days || 2, 'type="number" min="1" max="30" required')}</div>`,
    t ? "저장" : "추가", v => {
      const n = +v.days;
      if (t) { Object.assign(t, { title: v.title.trim() || t.title, start: v.start, days: n }); t.plan.forEach(i => i.day = Math.min(i.day, n)); day = Math.min(day, n); save(); render(); return; }
      const [a, b, z] = REGIONS[v.region];
      const x = { id: uid(), title: v.title.trim() || v.region, start: v.start, days: n, center: [a, b], zoom: z, places: [], plan: [] };
      trips.push(x); save(); openTrip(x);
    }, t && (() => { trips = trips.filter(x => x !== t); save(); home(); }));
}
function placeForm(p) {
  const n = p || {};
  ask(p ? "장소 수정" : "장소 추가", f("name", "이름", n.name, 'required maxlength="30"') + `<label class="f">종류<select name="cat">${Object.entries(CATEGORIES).map(([k, c]) => opt(k, n.cat, c.name)).join("")}</select></label>`
    + f("addr", `주소 (<a href="https://map.naver.com/" target="_blank" rel="noopener">네이버 지도에서 찾기</a>)`, n.addr) + f("memo", "메모", n.memo) + f("hours", "영업시간", n.hours) + f("link", "네이버 공유 링크", n.link, 'type="url"') + f("yt", "유튜브 링크", n.yt, 'type="url"'),
    p ? "저장" : "추가", async v => {
      if (!v.name.trim()) return "이름을 적어 주세요.";
      const x = p || { id: uid(), lat: null, lng: null }, ch = v.addr !== (n.addr || "");
      Object.assign(x, v); if (ch) delete x.query;
      if (!p) trip.places.push(x);
      if (v.addr && (ch || x.lat == null)) { const g = await geocode(v.addr); if (g) Object.assign(x, g, { approx: false }); }
      sel = x.id; hidden.delete(x.cat); save(); render(); if (x.lat == null) startPick(x); else fit();
    }, p && (() => { trip.places = trip.places.filter(x => x !== p); trip.plan.forEach(i => { if (i.place === p.id) i.place = ""; }); prune(); save(); render(); }));
}
$("#more").onclick = () => {
  const d = $("#dlg");
  d.innerHTML = `<h2>${esc(trip.title)}</h2><div class="menu"><button data-m="edit">여행 정보 수정</button>${EMBED ? "" : `<button data-m="print">PDF로 저장</button>`}<button data-m="backup">백업·불러오기</button><button data-m="x">닫기</button></div>`;
  d.querySelector(".menu").onclick = e => { const m = e.target.dataset.m; if (!m) return; d.close(); ({ edit: () => tripForm(trip), print: () => print(), backup })[m]?.(); };
  d.showModal();
};
function backup() {
  ask("백업·불러오기", `<label class="f">이 글을 복사해 두거나, 다른 기기의 글을 붙여넣으세요<textarea name="j">${esc(JSON.stringify(trips))}</textarea></label>`, "불러오기", v => {
    let d; try { d = JSON.parse(v.j); } catch { return "글이 잘렸거나 형식이 다릅니다."; }
    if (!okTrips(d)) return "이 프로그램의 백업 글이 아닙니다."; trips = d; save(); home();
  });
}

/* ---------- PDF ---------- */
addEventListener("beforeprint", () => {
  if (!trip) return;
  const w = 760, h = 400, ids = new Set(trip.plan.map(i => i.place)), ps = trip.places.filter(p => ids.has(p.id) && p.lat != null), v = fitView(w, h, ps, trip.center, trip.zoom);
  const nodes = ps.map(p => { const [x, y] = project(v, p.lat, p.lng); return { id: p.id, name: p.name, color: CATEGORIES[p.cat].color, x, y, num: 0, on: false, chosen: true }; });
  $("#sheet").innerHTML = `<h1>${esc(trip.title)}</h1><p>${esc(range(trip))}</p><svg viewBox="0 0 ${w} ${h}" style="background:#dfe9f1"><svg width="${w}" height="${h}">${baseSVG(v).replace(/<text /g, '<text font-size="12" fill="#8a949e" text-anchor="middle" ')}</svg>${pinSVG({ w, h, nodes, mind: $("#mind").checked ? trip.title : "" })}</svg>`
    + days().map(d => `<h3>${d}일차 ${esc(dateOf(trip, d))}</h3><table>${by(d).map(i => { const p = place(i.place); return `<tr><td>${i.slot}</td><td>${p ? `<b>${esc(p.name)}</b> <a href="${esc(nv(p))}">네이버 지도</a><br><small>${esc([p.rate ? `★ ${(+p.rate).toFixed(1)} (${p.rateN}명)` : "", p.memo, p.hours, p.addr, p.tel].filter(Boolean).join(" · "))}</small>` : ""}</td><td>${esc(i.memo)}</td></tr>`; }).join("") || "<tr><td></td><td>아직 비어 있음</td><td></td></tr>"}</table>`).join("");
});
home();
}
