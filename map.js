// 지도 부분. 네이버 지도를 쓰고, 연결되지 않으면 약도를 씁니다. 핀은 그 위에 직접 그립니다.

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const D2R = Math.PI / 180;
const mx = lng => (lng + 180) / 360;
const my = lat => (1 - Math.log(Math.tan(lat * D2R) + 1 / Math.cos(lat * D2R)) / Math.PI) / 2;
const invY = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) / D2R;

/* ---------- 밑그림 지도 ---------- */
function makeView(w, h, center, zoom) {
  return { w, h, cx: mx(center[1]), cy: my(center[0]), k: 256 * 2 ** zoom };
}
function project(v, lat, lng) {
  return [(mx(lng) - v.cx) * v.k + v.w / 2, (my(lat) - v.cy) * v.k + v.h / 2];
}
function unproject(v, x, y) {
  return [invY((y - v.h / 2) / v.k + v.cy), ((x - v.w / 2) / v.k + v.cx) * 360 - 180];
}
// 좌표가 아주 작은 소수라 1e6을 곱해 그린 뒤 transform으로 맞춥니다.
const S = 1e6, OX = mx(127.9), OY = my(34.8);
const ringPath = r => "M" + r.map(([x, y]) => ((mx(x) - OX) * S).toFixed(1) + " " + ((my(y) - OY) * S).toFixed(1)).join("L") + "Z";
const PATH_KOREA = LAND_KOREA.map(ringPath).join("");
const PATH_NAMHAE = LAND_NAMHAE.map(([, rs]) => `<path class="land" d="${rs.map(ringPath).join("")}"/>`).join("");
const TOWN = [["남해읍", 34.822, 127.89], ["창선면", 34.873, 127.995], ["상주면", 34.738, 127.965], ["남면", 34.753, 127.88], ["이동면", 34.792, 127.965], ["미조면", 34.722, 128.035], ["서면", 34.835, 127.848], ["고현면", 34.89, 127.865], ["설천면", 34.918, 127.905]];

function baseSVG(v) {
  const k = v.k / S, tx = (OX - v.cx) * v.k + v.w / 2, ty = (OY - v.cy) * v.k + v.h / 2;
  const names = v.k > 256 * 2 ** 10.3 ? TOWN.map(([n, a, b]) => { const [x, y] = project(v, a, b); return `<text x="${x}" y="${y}">${n}</text>`; }).join("") : "";
  return `<g transform="translate(${tx} ${ty}) scale(${k})"><path class="far" d="${PATH_KOREA}"/>${PATH_NAMHAE}</g>${names}`;
}

/* ---------- 핀 ---------- */
const textW = s => [...String(s)].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 13 : 7.5), 0);
// nodes: [{id, name, color, x, y, num, on, chosen}]  num이 있으면 번호 핀
function pinSVG({ w, h, nodes, route, mind, me, dest }) {
  nodes = nodes.filter(n => n.x > -30 && n.y > -30 && n.x < w + 30 && n.y < h + 30);
  nodes.forEach(n => { n.r = n.num ? 14 : n.on ? 10 : 8; n.px = n.x; n.py = n.y; });
  // 겹친 핀은 조금씩 밀어 모두 보이게
  for (let t = 0; t < 60; t++) for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i], b = nodes[j], min = a.r + b.r + 3; let dx = b.px - a.px, dy = b.py - a.py, d = Math.hypot(dx, dy);
    if (d < min) { if (d < .1) { dx = Math.cos(i + j); dy = Math.sin(i + j); d = 1; } const o = (min - d) / 2 / d; a.px -= dx * o; a.py -= dy * o; b.px += dx * o; b.py += dy * o; }
  }
  let s = "";
  if (route && nodes.length > 1) s += `<path d="M${[...nodes].sort((a, b) => a.num - b.num).map(n => n.px + " " + n.py).join("L")}" fill="none" stroke="#fff" stroke-width="5" stroke-opacity=".8"/>`.replace(/^(<path d="([^"]*)".*)$/, '$1<path d="$2" fill="none" stroke="#191f28" stroke-opacity=".7" stroke-width="2"/>');
  let hub = "";
  if (mind && nodes.length) {
    const bw = textW(mind) * 1.15 + 32, cx = Math.max(bw / 2 + 12, w * .3), cy = h * .5;
    nodes.forEach(n => { const m = (n.px - cx) / 2; s += `<path d="M${cx} ${cy}C${cx + m} ${cy} ${n.px - m} ${n.py} ${n.px} ${n.py}" fill="none" stroke="${n.color}" stroke-width="1.8" stroke-opacity=".7"/>`; });
    hub = `<rect x="${cx - bw / 2}" y="${cy - 20}" width="${bw}" height="40" rx="20" fill="#191f28"/><text x="${cx}" y="${cy + 5.5}" text-anchor="middle" font-size="16" font-weight="600" fill="#fff">${esc(mind)}</text>`;
  }
  // 이름은 자리가 있을 때만: 고른 곳 > 일정에 담은 곳 > 나머지
  const boxes = nodes.map(n => [n.px - n.r - 1, n.py - n.r - 1, n.px + n.r + 1, n.py + n.r + 1]), labels = {};
  const free = b => b[0] > 2 && b[2] < w - 2 && b[1] > 2 && b[3] < h - 2 && boxes.every(o => b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]);
  [...nodes].sort((a, b) => (b.on - a.on) || (b.chosen - a.chosen)).forEach(n => {
    const tw = textW(n.name) + 4;
    for (const [x, y] of [[n.px - tw / 2, n.py + n.r + 3], [n.px + n.r + 3, n.py - 9], [n.px - n.r - 3 - tw, n.py - 9], [n.px - tw / 2, n.py - n.r - 21]]) {
      const b = [x, y, x + tw, y + 18]; if (free(b)) { boxes.push(b); labels[n.id] = [x + tw / 2, y + 14]; break; }
    }
  });
  nodes.forEach(n => {
    const l = labels[n.id];
    s += `<g data-id="${esc(n.id)}"><circle cx="${n.px}" cy="${n.py}" r="${Math.max(18, n.r)}" fill="transparent"/><circle cx="${n.px}" cy="${n.py}" r="${n.r}" fill="${n.color}" stroke="#fff" stroke-width="2"/>`
      + (n.num ? `<text x="${n.px}" y="${n.py + 4.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${n.num}</text>` : n.chosen ? `<path d="M${n.px - 3.5} ${n.py}l2.5 2.7 4.5-5" fill="none" stroke="#fff" stroke-width="2"/>` : "")
      + (l ? `<text x="${l[0]}" y="${l[1]}" text-anchor="middle" font-size="13" font-weight="600" fill="#191f28" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">${esc(n.name)}</text>` : "") + `</g>`;
  });
  if (dest) s += `<g transform="translate(${dest[0]} ${dest[1]})"><path d="M0 0C-5-9-14-14-14-24A14 14 0 0 1 14-24C14-14 5-9 0 0Z" fill="#e03131" stroke="#fff" stroke-width="2"/><circle cy="-24" r="5" fill="#fff"/></g>`;
  if (me) s += `<g transform="translate(${me[0]} ${me[1]})"><circle r="${Math.min(me[2], 400)}" fill="#1b64da" fill-opacity=".13"/><circle r="9" fill="#1b64da" stroke="#fff" stroke-width="3"/></g>`;
  return s + hub;
}

function fitView(w, h, places, center, zoom) {
  const pts = places.filter(p => p.lat != null);
  if (!pts.length) return makeView(w, h, center, zoom);
  const xs = pts.map(p => mx(p.lng)), ys = pts.map(p => my(p.lat));
  const padL = 70, padR = 70, padY = 64;
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = Math.min((w - padL - padR) / Math.max(x1 - x0, 1e-9), (h - 2 * padY) / Math.max(y1 - y0, 1e-9), 256 * 2 ** 15);
  return { w, h, k, cx: (x0 + x1) / 2 - (padL - padR) / 2 / k, cy: (y0 + y1) / 2 };
}

/* ---------- 네이버 지도 ---------- */
let nmap = null;
function loadNaver(id) {
  return new Promise((ok, fail) => {
    if (!/^[A-Za-z0-9_-]{5,40}$/.test(id)) return fail(new Error("Client ID 형식이 아닙니다. 인증 정보에서 다시 복사하세요."));
    const t = setTimeout(() => fail(new Error("네이버 지도를 불러오지 못했습니다. 인터넷 연결과 Client ID를 확인하세요.")), 12000);
    window.navermap_authFailure = () => {
      clearTimeout(t); destroyNaver();
      const m = "네이버 인증 실패. 콘솔의 Web 서비스 URL에 " + location.origin.replace("https:", "http:") + " 를 추가하세요.";
      fail(new Error(m)); dispatchEvent(new CustomEvent("naver-auth-fail", { detail: m }));
    };
    window.onNaverReady = () => { clearTimeout(t); ok(); };
    const s = document.createElement("script");
    s.src = "https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=" + encodeURIComponent(id) + "&submodules=geocoder&callback=onNaverReady";
    s.onerror = () => { clearTimeout(t); fail(new Error("네이버 지도 파일을 불러오지 못했습니다.")); };
    document.head.append(s);
  });
}
function startNaver(el, center, zoom, onMove, onClick) {
  nmap = new naver.maps.Map(el, { center: new naver.maps.LatLng(...center), zoom, scaleControl: false, mapDataControl: false });
  setSatellite(document.getElementById("sat").checked);
  document.getElementById("sat-box").hidden = false;
  ["bounds_changed", "center_changed", "zoom_changed", "drag", "idle", "size_changed"].forEach(e => naver.maps.Event.addListener(nmap, e, onMove));
  naver.maps.Event.addListener(nmap, "click", e => onClick(e.coord.lat(), e.coord.lng()));
}
// 위성 사진 위에 도로와 지명을 함께 보여 주는 HYBRID 사용
function setSatellite(on) {
  if (nmap) nmap.setMapTypeId(naver.maps.MapTypeId[on ? "HYBRID" : "NORMAL"]);
}
function destroyNaver() {
  nmap = null; document.getElementById("sat-box").hidden = true;
  const el = document.getElementById("naver"), fresh = el.cloneNode(false);   // 실패 때 남는 글자와 배경까지 지움
  fresh.removeAttribute("style"); el.replaceWith(fresh);
}
function naverPos(p) {
  const pr = nmap.getProjection(), b = nmap.getBounds();
  const o = pr.fromCoordToOffset(new naver.maps.LatLng(b.getNE().lat(), b.getSW().lng()));
  const q = pr.fromCoordToOffset(new naver.maps.LatLng(p.lat, p.lng));
  return [q.x - o.x, q.y - o.y];
}
function addressOf(lat, lng) {
  return new Promise(ok => {
    if (!nmap || !naver.maps.Service || !naver.maps.Service.reverseGeocode) return ok("");
    naver.maps.Service.reverseGeocode({ coords: new naver.maps.LatLng(lat, lng) }, (st, res) => ok(st === naver.maps.Service.Status.OK && res.v2 ? res.v2.address.roadAddress || res.v2.address.jibunAddress || "" : ""));
  });
}
function geocode(addr) {
  return new Promise(ok => {
    if (!nmap || !addr || !naver.maps.Service) return ok(null);
    naver.maps.Service.geocode({ query: addr }, (st, res) => {
      const a = st === naver.maps.Service.Status.OK && res.v2 && res.v2.addresses[0];
      ok(a ? { lat: +a.y, lng: +a.x } : null);
    });
  });
}
