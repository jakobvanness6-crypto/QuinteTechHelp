// Mixed by Nyxx: renders the home page and the painting page from the art list.
// The art list comes from her Google Sheet (SITE.sheetCsvUrl) or, as a backup, from art.js.
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const isUrl = f => /^https:\/\//i.test(f || "");
const src = (f, thumb) => isUrl(f) ? f : "images/" + (thumb ? "thumb-" : "") + f;
const img = (p, thumb, extra = "") => `<img src="${esc(src(p.file, thumb))}" alt="${esc(p.title)}"${thumb ? ` onerror="this.onerror=null;this.src='${esc(src(p.file))}'"` : ""} ${extra}>`;
const slugify = s => String(s).toLowerCase().replace(/&/g, " and ").replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pageUrl = p => "painting.html?p=" + encodeURIComponent(p.slug);
const isSold = p => p.status === "sold";
const name = (SITE.artistName || "").trim() || "Original bird paintings";
const city = (SITE.location || "").split(",")[0].trim();
const BIRD_ORDER = ["Ravens", "Herons", "Cranes", "Ostriches", "Ducks & doves"];
const BIRD_PIC = { "Ravens": "raven-on-red.jpg", "Herons": "heron-fishing.jpg", "Cranes": "crane-under-the-moon.jpg", "Ostriches": "bertha-and-ernestine.jpg", "Ducks & doves": "wood-duck.jpg" };

// ---------- the Sheet ----------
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
  if (!SITE.sheetCsvUrl) return "art.js";
  try {
    const res = await fetch(SITE.sheetCsvUrl, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const rows = parseCSV(await res.text());
    const head = rows.shift().map(h => h.trim().toLowerCase().replace(/[^a-z]/g, ""));
    const g = (r, ...names) => { for (const n of names) { const i = head.indexOf(n); if (i > -1 && r[i]) return r[i].trim(); } return ""; };
    const items = rows.filter(r => g(r, "title") && g(r, "photo", "file")).map(r => ({
      file: g(r, "photo", "file"), title: g(r, "title"), bird: g(r, "bird"), medium: g(r, "medium"), size: g(r, "size"),
      price: g(r, "price"), status: /sold/i.test(g(r, "status")) ? "sold" : "available",
      buyLink: g(r, "buylink"), featured: g(r, "featured"), note: g(r, "notes", "note")
    }));
    if (items.length) { ART.splice(0, ART.length, ...items); return "sheet"; }
  } catch (e) { console.warn("Couldn't read the Google Sheet, using the backup list in art.js.", e); }
  return "art.js";
}

function prepare() {
  const seen = {};
  ART.forEach(p => {
    p.status = /sold/i.test(p.status) ? "sold" : "available";
    if (!isUrl(p.file)) p.file = String(p.file).replace(/^.*[\\/]/, ""); // filenames only, no folders
    if (!isUrl(p.buyLink)) p.buyLink = "";                               // only https payment links
    let s = isUrl(p.file) ? slugify(p.title) : slugify(p.file) || slugify(p.title);
    if (seen[s]) s += "-" + (++seen[s]); else seen[s] = 1;
    p.slug = s;
  });
}

// ---------- shared bits ----------
const priceText = p => isSold(p) ? "Sold" : (p.price ? p.price : "Price on request");
const metaText = p => [p.medium, p.size].filter(Boolean).join(" · ");
const statusHtml = p => isSold(p) ? `<span class="dot sold">Sold</span>` : `<span class="dot">Available</span> &nbsp;·&nbsp; ${esc(p.price || "Price on request")}`;

function card(p) {
  return `<a class="card" href="${esc(pageUrl(p))}"><div class="canvas">${img(p, true, 'loading="lazy"')}${isSold(p) ? '<span class="tag">Sold</span>' : ""}</div>
    <h3>${esc(p.title)}</h3><div class="meta">${esc(metaText(p))}</div><div class="st">${statusHtml(p)}</div></a>`;
}

function chrome() {
  document.querySelectorAll("[data-name]").forEach(e => e.textContent = name);
  document.querySelectorAll("[data-loc]").forEach(e => e.textContent = SITE.location);
  document.querySelectorAll("[data-city]").forEach(e => e.textContent = city);
  $("ribbon").hidden = !SITE.preview;
  const ph = t => SITE.preview ? `<span class="placeholder">${t}</span>` : "";
  const links = [esc(SITE.location)];
  links.push(SITE.email ? `<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>` : ph("her email"));
  links.push(isUrl(SITE.instagram) ? `<a href="${esc(SITE.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ph("Instagram"));
  $("footLinks").innerHTML = links.filter(Boolean).map(l => `<span>${l}</span>`).join("");
  $("copy").textContent = "© " + new Date().getFullYear() + " " + name + ". All paintings and images copyright the artist.";
}

// ---------- home page ----------
let filter = "";

function renderHome() {
  const avail = ART.filter(p => !isSold(p)), sold = ART.filter(isSold);
  $("kicker").textContent = SITE.kicker || "";
  $("heroTitle").textContent = SITE.tagline || name;

  // the magenta feature wall: Featured 1, 2 (big, middle), 3; gaps filled with available pieces
  const wall = [1, 2, 3].map(n => ART.find(p => String(p.featured).trim() === String(n)));
  const spare = avail.filter(p => !wall.includes(p));
  for (let i = 0; i < 3; i++) if (!wall[i]) wall[i] = spare.shift();
  const onWall = wall.filter(Boolean);
  $("wall").innerHTML = wall.map((p, i) => p ? `<a class="piece${i === 1 ? " big" : ""}" href="${esc(pageUrl(p))}"><div class="canvas">${img(p, false)}</div>
      <div class="label"><b>${esc(p.title)}</b><span>${esc(metaText(p))}</span><br>${statusHtml(p)}</div></a>` : "<div></div>").join("");

  // shop by bird
  const birds = [...BIRD_ORDER, ...new Set(ART.map(p => p.bird).filter(b => b && !BIRD_ORDER.includes(b) && !/^more$/i.test(b)))]
    .filter(b => ART.some(p => p.bird === b));
  $("circles").innerHTML = birds.map(b => {
    const inB = ART.filter(p => p.bird === b);
    const pic = inB.find(p => p.file === BIRD_PIC[b]) || inB.find(p => !isSold(p)) || inB[0];
    return `<button class="circle" data-bird="${esc(b)}" aria-pressed="false"><span class="ph">${img(pic, true, 'loading="lazy"')}</span>${esc(b)}</button>`;
  }).join("");
  document.querySelectorAll(".circle").forEach(c => c.onclick = () => { setFilter(filter === c.dataset.bird ? "" : c.dataset.bird); $("shop").scrollIntoView(); });
  $("showAll").onclick = () => setFilter("");

  const drawGrids = () => {
    document.querySelectorAll(".circle").forEach(c => c.setAttribute("aria-pressed", c.dataset.bird === filter));
    const a = filter ? avail.filter(p => p.bird === filter) : avail.filter(p => !onWall.includes(p));
    const s = filter ? sold.filter(p => p.bird === filter) : sold;
    $("shopTitle").textContent = filter ? filter + " for sale" : "More on the wall";
    $("shopSub").textContent = filter
      ? (a.length ? `${a.length} original${a.length > 1 ? "s" : ""} for sale. Tap one to see it up close.` : "")
      : `${avail.length} originals for sale in all, counting the three on the magenta wall. Tap any painting to see it up close.`;
    $("showAll").hidden = !filter;
    $("gridAvail").innerHTML = a.map(card).join("") || `<p class="empty">No ${esc(filter.toLowerCase())} for sale right now. The sold ones below show what she can do, and she's happy to paint one for you.<br><br><a class="btn" href="#contact" data-piece="Commission request">Ask about a commission</a></p>`;
    $("gridSold").innerHTML = s.map(card).join("") || `<p class="empty">None sold yet.</p>`;
    bindAsk();
  };
  const setFilter = b => { filter = b; drawGrids(); };
  drawGrids();

  // brushstroke band and about picture
  const stroke = ART.find(p => /crane-under-the-moon/.test(p.file)) || ART[0];
  if (stroke) $("strokes").style.backgroundImage = `url("${src(stroke.file).replace(/"/g, "%22")}")`;
  const ab = ART.find(p => /great-heron/.test(p.file)) || avail[0] || ART[0];
  if (ab) $("aboutPic").innerHTML = img(ab, false);
  $("aboutText").textContent = SITE.about;
  $("mailLine").innerHTML = SITE.email ? `Or email her directly:<br><a class="link" href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>` : (SITE.preview ? `Or email her directly: <span class="placeholder">her email goes here</span>` : "");

  // contact form
  $("fPiece").innerHTML = ["General question", "Commission request", ...avail.map(p => p.title), ...sold.map(p => "Something like " + p.title)].map(t => `<option>${esc(t)}</option>`).join("");
  const q = new URLSearchParams(location.search), piece = q.get("piece");
  if (piece) {
    const p = ART.find(x => x.title === piece || "Something like " + x.title === piece);
    const label = p ? (isSold(p) ? "Something like " + p.title : p.title) : piece;
    const msg = !p ? "" : isSold(p) ? `Hi! I love "${p.title}". Would you paint something similar?`
      : q.get("intent") === "reserve" ? `Hi! I'd like to reserve "${p.title}". Is it still available?` : `Hi! I have a question about "${p.title}": `;
    prefill(label, msg, false);
  }
  bindForm();
}

function prefill(piece, msg, scroll = true) {
  const sel = $("fPiece");
  if (![...sel.options].some(o => o.text === piece)) sel.insertAdjacentHTML("afterbegin", `<option>${esc(piece)}</option>`);
  sel.value = piece; if (msg) $("fMsg").value = msg;
  if (scroll) $("contact").scrollIntoView();
}
function bindAsk() {
  document.querySelectorAll("[data-piece]").forEach(a => a.onclick = e => { e.preventDefault(); prefill(a.dataset.piece, "Hi! I have an idea for a custom painting: "); setTimeout(() => $("fMsg").focus(), 400); });
}

function bindForm() {
  $("form").onsubmit = async e => {
    e.preventDefault();
    const f = e.target, st = $("fStatus");
    if (!f.reportValidity()) return;
    const d = Object.fromEntries(new FormData(f)), subject = "Art inquiry: " + d.piece;
    if (SITE.preview) { st.textContent = "Preview mode: nothing was sent. Once her email is set up, this goes straight to her inbox."; return; }
    if (SITE.formEndpoint && SITE.formKey) {
      st.textContent = "Sending…";
      try {
        const r = await fetch(SITE.formEndpoint, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ ...d, access_key: SITE.formKey, subject, from_name: name + " website", botcheck: "" }) });
        st.textContent = r.ok ? "Thanks! Your message is on its way." : "Something went wrong." + (SITE.email ? " Please email " + SITE.email : " Please try again later.");
        if (r.ok) f.reset();
      } catch { st.textContent = "Couldn't send." + (SITE.email ? " Please email " + SITE.email : " Please try again later."); }
    } else if (SITE.email) {
      location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(d.message + "\n\n— " + d.name + " (" + d.email + ")")}`;
      st.textContent = "Opening your email app. If nothing happens, email " + SITE.email;
    } else st.textContent = "Messages aren't switched on yet. Please check back soon.";
  };
}

// ---------- painting page ----------
function renderPainting() {
  const list = [...ART.filter(p => !isSold(p)), ...ART.filter(isSold)];
  const slug = new URLSearchParams(location.search).get("p");
  const i = list.findIndex(p => p.slug === slug), p = list[i];
  if (!p) {
    $("work").innerHTML = `<div><h1>That painting isn't here</h1><p class="mute">It may have been renamed or taken down.</p><a class="btn" href="./#shop">See the whole wall</a></div>`;
    $("moreBand").hidden = true; return;
  }
  document.title = p.title + " | " + name;
  const sold = isSold(p);
  $("pImg").innerHTML = img(p, false);
  $("pBird").textContent = p.bird && !/^more$/i.test(p.bird) ? p.bird : "Original painting";
  $("pTitle").textContent = p.title;
  $("pPrice").textContent = priceText(p); $("pPrice").classList.toggle("sold", sold);
  $("pNote").textContent = p.note || (sold ? "This one has found its home. She'd be happy to paint something in the same spirit." : "");
  const ask = (intent) => "./?piece=" + encodeURIComponent(sold ? "Something like " + p.title : p.title) + (intent ? "&intent=" + intent : "") + "#contact";
  $("pActs").innerHTML = sold
    ? `<a class="btn" href="${esc(ask())}">Ask about a similar piece</a>`
    : p.buyLink
      ? `<a class="btn" href="${esc(p.buyLink)}" target="_blank" rel="noopener">Buy now</a><a class="btn ghost" href="${esc(ask())}">Ask a question</a>`
      : `<a class="btn" href="${esc(ask("reserve"))}">Reserve it</a><a class="btn ghost" href="${esc(ask())}">Ask a question</a>`;
  $("pPh").innerHTML = SITE.preview && !sold && !p.buyLink ? `<p class="note-ph">Preview note: a Buy now button shows here once a payment link is added in the Sheet's Buy link column.</p>` : "";
  const facts = [["Medium", p.medium], ["Size", p.size || (SITE.preview ? "To be added" : "")], ["Original", "One of a kind, signed Nyxx"], ["Pickup", `Near ${city}, or delivery by arrangement`]];
  $("pFacts").innerHTML = facts.filter(f => f[1]).map(f => `<li><span>${esc(f[0])}</span><span>${esc(f[1])}</span></li>`).join("");
  const prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
  $("pPrev").href = pageUrl(prev); $("pPrev").textContent = "‹ " + prev.title;
  $("pNext").href = pageUrl(next); $("pNext").textContent = next.title + " ›";
  const realBird = p.bird && !/^more$/i.test(p.bird);
  const same = list.filter(x => x !== p && realBird && x.bird === p.bird);
  const more = [...same, ...list.filter(x => x !== p && !same.includes(x) && !isSold(x))].slice(0, 4);
  $("moreTitle").textContent = same.length >= more.length ? "More " + p.bird.toLowerCase() : "You might also like";
  $("gridMore").innerHTML = more.map(card).join("");
}

// ---------- go ----------
chrome();
loadSheet().then(from => {
  prepare();
  document.body.dataset.source = from;
  if (document.body.dataset.page === "painting") renderPainting(); else renderHome();
});
}
