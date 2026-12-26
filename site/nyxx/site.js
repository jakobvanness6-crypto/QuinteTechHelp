{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const src = (f, thumb) => /^https?:/.test(f) ? f : "images/" + (thumb ? "thumb-" : "") + f;
let list = [], cur = 0;

function parseCSV(t) {
  const rows = []; let row = [], v = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { v += '"'; i++; } else if (c === '"') q = false; else v += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(v); v = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(v); rows.push(row); row = []; v = ""; }
    else v += c;
  }
  if (v || row.length) { row.push(v); rows.push(row); }
  return rows;
}

async function loadSheet() {
  if (!SITE.sheetCsvUrl) return;
  try {
    const rows = parseCSV(await (await fetch(SITE.sheetCsvUrl, { cache: "no-store" })).text());
    const head = rows.shift().map(h => h.trim().toLowerCase().replace(/[^a-z]/g, ""));
    const g = (r, n) => (r[head.indexOf(n)] || "").trim();
    const items = rows.filter(r => g(r, "title")).map(r => ({
      file: g(r, "photo"), title: g(r, "title"), medium: g(r, "medium"), size: g(r, "size"), price: g(r, "price"),
      status: /sold/i.test(g(r, "status")) ? "sold" : "available", buyLink: g(r, "buylink"), note: g(r, "notes")
    }));
    if (items.length) ART.splice(0, ART.length, ...items);
  } catch (e) { console.warn("Sheet load failed, using art.js list", e); }
}

function card(p) {
  const sold = p.status === "sold", i = ART.indexOf(p);
  return `<button class="card" data-i="${i}"><div class="th"><img src="${esc(src(p.file, true))}" alt="${esc(p.title)}" loading="lazy" onerror="this.onerror=null;this.src='${esc(src(p.file))}'">${sold ? '<span class="tag">Sold</span>' : ""}</div>
    <h3>${esc(p.title)}</h3><div class="row"><span>${esc([p.medium, p.size].filter(Boolean).join(" · "))}</span>${sold ? "" : `<b>${esc(p.price || "Inquire")}</b>`}</div></button>`;
}

function render() {
  const avail = ART.filter(p => p.status !== "sold"), sold = ART.filter(p => p.status === "sold");
  list = [...avail, ...sold];
  $("gridAvail").innerHTML = avail.map(card).join("") || '<p class="mute">Everything is spoken for right now. New work is on the easel.</p>';
  $("gridSold").innerHTML = sold.map(card).join("");
  $("nAvail").textContent = avail.length; $("nSold").textContent = sold.length;
  const hero = ART.find(p => /moon/i.test(p.title) && p.status !== "sold") || avail[0] || ART[0];
  if (hero) $("heroPic").innerHTML = `<img src="${esc(src(hero.file))}" alt="${esc(hero.title)}"><span class="cap">${esc(hero.title)}</span>`, $("heroPic").onclick = () => open(list.indexOf(hero));
  const ab = ART.find(p => /bertha/i.test(p.title)) || ART[1] || hero;
  if (ab) $("aboutPic").innerHTML = `<img src="${esc(src(ab.file, true))}" alt="${esc(ab.title)}" loading="lazy">`;
  $("fPiece").innerHTML = ["General question", "Commission request", ...avail.map(p => p.title), ...sold.map(p => "Something like " + p.title)].map(t => `<option>${esc(t)}</option>`).join("");
  document.querySelectorAll(".card").forEach(c => c.onclick = () => open(list.indexOf(ART[+c.dataset.i])));
}

function open(i) {
  cur = (i + list.length) % list.length;
  const p = list[cur], sold = p.status === "sold";
  $("lbImg").innerHTML = `<img src="${esc(src(p.file))}" alt="${esc(p.title)}">`;
  $("lbTitle").textContent = p.title;
  $("lbMeta").textContent = [p.medium, p.size].filter(Boolean).join(" · ");
  $("lbPrice").textContent = sold ? "Sold" : (p.price || "Price on request");
  $("lbNote").textContent = p.note || (sold ? "This one has found its home. She'd be happy to paint something in the same spirit." : "");
  const b = $("lbBuy"); b.hidden = sold || !p.buyLink; if (p.buyLink) b.href = p.buyLink;
  $("lbAsk").textContent = sold ? "Ask about a similar piece" : "Ask about this piece";
  if (!$("lb").open) $("lb").showModal();
}

function ask(piece, msg) {
  $("lb").close();
  const sel = $("fPiece");
  if (![...sel.options].some(o => o.text === piece)) sel.insertAdjacentHTML("afterbegin", `<option>${esc(piece)}</option>`);
  sel.value = piece; $("fMsg").value = msg;
  $("contact").scrollIntoView(); setTimeout(() => $("fMsg").focus(), 400);
}

$("lbX").onclick = () => $("lb").close();
$("lbPrev").onclick = () => open(cur - 1);
$("lbNext").onclick = () => open(cur + 1);
$("lb").onclick = e => { if (e.target === $("lb")) $("lb").close(); };
document.addEventListener("keydown", e => { if (!$("lb").open) return; if (e.key === "ArrowLeft") open(cur - 1); if (e.key === "ArrowRight") open(cur + 1); });
$("lbAsk").onclick = () => {
  const p = list[cur], sold = p.status === "sold";
  ask(sold ? "Something like " + p.title : p.title, sold ? `Hi! I love "${p.title}". Would you paint something similar?` : `Hi! I'm interested in "${p.title}". Is it still available?`);
};
document.querySelectorAll("[data-piece]").forEach(a => a.onclick = e => { e.preventDefault(); ask(a.dataset.piece, "Hi! I have an idea for a custom painting: "); });

$("form").onsubmit = async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target)), subject = "Art inquiry: " + d.piece, st = $("fStatus");
  if (SITE.preview) { st.textContent = "Preview mode: once the site is live, this sends straight to her inbox."; return; }
  if (SITE.formEndpoint) {
    st.textContent = "Sending…";
    try {
      const r = await fetch(SITE.formEndpoint, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(SITE.formKey ? { ...d, access_key: SITE.formKey, subject, from_name: "Mixed by Nyxx website" } : { ...d, _subject: subject }) });
      st.textContent = r.ok ? "Thanks! Your message is on its way." : "Something went wrong. Please email " + SITE.email;
      if (r.ok) e.target.reset();
    } catch { st.textContent = "Couldn't send. Please email " + SITE.email; }
  } else {
    location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(d.message + "\n\n— " + d.name + " (" + d.email + ")")}`;
    st.textContent = "Opening your email app. If nothing happens, email " + SITE.email;
  }
};

const name = SITE.artistName.trim();
if (name) { $("brand").textContent = name; document.title = name + " | Original bird paintings"; }
$("ribbon").hidden = !SITE.preview;
$("tagline").textContent = SITE.tagline;
$("aboutText").textContent = SITE.about;
$("loc").textContent = "Based in " + SITE.location;
$("mailTxt").textContent = SITE.email;
$("foot").textContent = "© " + new Date().getFullYear() + " " + (name || "The artist") + ". All paintings and images copyright the artist.";

loadSheet().then(render);
}
