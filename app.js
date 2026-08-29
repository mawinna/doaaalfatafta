/* Quran Memorization Hub — Abu Bakr Ash-Shatri */
const AUDIO_BASE = "https://everyayah.com/data/Abu_Bakr_Ash-Shaatree_128kbps/";
const pad = n => String(n).padStart(3, "0");
const audioUrl = (s, a) => `${AUDIO_BASE}${pad(s)}${pad(a)}.mp3`;

const $ = id => document.getElementById(id);
const player = $("player");

let quran = [];
let cur = { surah: 1, ayah: 1 };
let playing = false;
let repeatCount = 0;

// ---- persistence ----
const store = {
  get memorized() { try { return JSON.parse(localStorage.mem || "{}"); } catch { return {}; } },
  set memorized(v) { localStorage.mem = JSON.stringify(v); },
  get last() { try { return JSON.parse(localStorage.last || "null"); } catch { return null; } },
  set last(v) { localStorage.last = JSON.stringify(v); }
};
const memKey = (s, a) => `${s}:${a}`;

// ---- init ----
fetch("quran.json").then(r => r.json()).then(data => {
  quran = data;
  buildSurahList();
  const last = store.last;
  loadSurah(last?.surah || 1, last?.ayah || 1);
});

function buildSurahList(filter = "") {
  const ul = $("surahList");
  ul.innerHTML = "";
  const mem = store.memorized;
  quran.forEach(s => {
    const label = `${s.n}. ${s.name}`;
    if (filter && !(`${s.n} ${s.name} ${s.en}`.toLowerCase().includes(filter.toLowerCase()))) return;
    const doneCount = s.ayahs.reduce((t, _, i) => t + (mem[memKey(s.n, i + 1)] ? 1 : 0), 0);
    const li = document.createElement("li");
    li.dataset.n = s.n;
    li.innerHTML = `<span>${label}</span><span class="${doneCount === s.ayahs.length ? "done" : "en"}">` +
      (doneCount === s.ayahs.length ? "✓ حفظت" : `<span dir="ltr">${s.en} · ${s.ayahs.length}</span>`) + `</span>`;
    li.onclick = () => loadSurah(s.n, 1);
    if (s.n === cur.surah) li.classList.add("active");
    ul.appendChild(li);
  });
}
$("surahSearch").oninput = e => buildSurahList(e.target.value);

function loadSurah(n, startAyah = 1) {
  stopAudio();
  cur = { surah: n, ayah: startAyah };
  const s = quran[n - 1];
  document.querySelectorAll("#surahList li").forEach(li =>
    li.classList.toggle("active", +li.dataset.n === n));

  // range selectors
  const from = $("rangeFrom"), to = $("rangeTo");
  from.innerHTML = to.innerHTML = "";
  s.ayahs.forEach((_, i) => {
    from.add(new Option(i + 1, i + 1));
    to.add(new Option(i + 1, i + 1));
  });
  from.value = 1; to.value = s.ayahs.length;

  // verses
  const box = $("verses");
  box.innerHTML = "";
  if (n !== 1 && n !== 9) {
    const b = document.createElement("div");
    b.className = "basmala";
    b.textContent = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";
    box.appendChild(b);
  }
  const mem = store.memorized;
  s.ayahs.forEach((text, i) => {
    const a = i + 1;
    const div = document.createElement("div");
    div.className = "ayah" + (mem[memKey(n, a)] ? " memorized" : "");
    div.dataset.a = a;
    div.innerHTML = `<span class="txt">${text}</span><span class="num">${s.name.replace("سُورَةُ ", "")} ${a}</span>` +
      `<button class="memBtn" title="mark memorized">✅</button>`;
    div.querySelector(".memBtn").onclick = ev => { ev.stopPropagation(); toggleMem(n, a, div); };
    div.onclick = ev => {
      if ($("hideMode").checked && !div.classList.contains("revealed")) {
        div.classList.add("revealed");
        setTimeout(() => div.classList.remove("revealed"), 2500);
        return;
      }
      playFrom(a);
    };
    box.appendChild(div);
  });
  box.scrollTop = 0;
  updateProgressCount();
  store.last = { surah: n, ayah: startAyah };
}

function toggleMem(s, a, div) {
  const mem = store.memorized;
  if (mem[memKey(s, a)]) delete mem[memKey(s, a)];
  else mem[memKey(s, a)] = 1;
  store.memorized = mem;
  div.classList.toggle("memorized");
  updateProgressCount();
  buildSurahList($("surahSearch").value);
}
function updateProgressCount() {
  $("progressCount").textContent = Object.keys(store.memorized).length;
}
$("progressBtn").onclick = () => {
  const total = Object.keys(store.memorized).length;
  alert(`You have marked ${total} ayah${total === 1 ? "" : "s"} as memorized. ما شاء الله — keep going!`);
};

// ---- playback ----
function ayahDiv(a) { return document.querySelector(`.ayah[data-a="${a}"]`); }

function playFrom(a) {
  cur.ayah = a;
  repeatCount = 0;
  playing = true;
  playCurrent();
}
function playCurrent() {
  const { surah, ayah } = cur;
  document.querySelectorAll(".ayah.playing").forEach(d => d.classList.remove("playing", "revealTemp"));
  const div = ayahDiv(ayah);
  if (div) {
    div.classList.add("playing", "revealTemp");
    div.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  player.src = audioUrl(surah, ayah);
  player.playbackRate = +$("speed").value;
  player.play().catch(() => {});
  $("playBtn").textContent = "⏸ Pause";
  store.last = { surah, ayah };
}
function stopAudio() {
  playing = false;
  player.pause();
  $("playBtn").textContent = "▶ Play";
  document.querySelectorAll(".ayah.playing").forEach(d => d.classList.remove("playing", "revealTemp"));
}

player.onended = () => {
  if (!playing) return;
  const rep = +$("repeatEach").value === Infinity ? Infinity : +$("repeatEach").value;
  repeatCount++;
  if (repeatCount < rep) { playCurrent(); return; }
  repeatCount = 0;
  const from = +$("rangeFrom").value, to = +$("rangeTo").value;
  if (cur.ayah < to) { cur.ayah++; playCurrent(); }
  else if ($("loopRange").checked) { cur.ayah = from; playCurrent(); }
  else stopAudio();
};

$("playBtn").onclick = () => {
  if (playing) { stopAudio(); return; }
  const from = +$("rangeFrom").value, to = +$("rangeTo").value;
  if (cur.ayah < from || cur.ayah > to) cur.ayah = from;
  playFrom(cur.ayah);
};
$("speed").onchange = () => { player.playbackRate = +$("speed").value; };
$("hideMode").onchange = e => document.body.classList.toggle("hideOn", e.target.checked);
$("rangeFrom").onchange = () => { if (+$("rangeTo").value < +$("rangeFrom").value) $("rangeTo").value = $("rangeFrom").value; };
