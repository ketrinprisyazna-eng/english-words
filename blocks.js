/* ============ Блоки на главной: слова отдельно, правила отдельно — с паузой ============
   «Слова»:   новые (из последних уроков, ещё ни разу не повторяла) · с ошибками · выученные по расписанию.
   «Правила»: новые (из последних уроков и конспектов) · с ошибками.
   Учёт — по каждому слову и правилу: ответила верно — уходит до своего срока (1, 3, 7, 14, 30 дней),
   ошиблась — вернётся завтра в блоке «с ошибками». Поэтому одно и то же не крутится по кругу.

   Пауза: любую сессию можно закрыть на любой карточке — состояние сохраняется на этом устройстве
   (enapp_resume_v1), и при следующем входе блок продолжается с той же карточки.

   Использует: WORDS_DATA, getProgress, registerReview, studyGroups, findWordAny, allMistakes, rulesForWord,
   buildRuleIndex, RULES, ruleLearnedInfo, PHRASALS, KEY_PHRASES, allPuzzleNotes, shuffleArray, pickCardDirection,
   renderCard, SESSION, DIARY, saveReviewData, gradeFor, gradeWord (app.js / review.js / puzzle.js). */

const BLOCK_WORDS = 20;  // слов за один заход
const BLOCK_NEW_WORDS = 15; // новых слов за один заход
const BLOCK_RULES = 5;   // правил за заход (по 2 задания на правило)
const BLOCK_NOTE_EX = 6; // примеров из конспектов за заход
const BLOCKS = {
  "words-new": { group: "Слова", title: "Новые слова", sub: "из последних уроков — ещё ни разу не повторяла", icon: "sparkles" },
  "words-mistakes": { group: "Слова", title: "Слова с ошибками", sub: "где ошибалась — возвращаются на следующий день, пока не запомнишь", icon: "circle-x" },
  "words-due": { group: "Слова", title: "Слова на закрепление", sub: "ответила верно — возвращаются через 1, 3, 7, 14, 30 дней", icon: "refresh" },
  "rules-new": { group: "Правила", title: "Новые правила", sub: "из последних уроков и конспектов", icon: "sparkles" },
  "rules-mistakes": { group: "Правила", title: "Правила с ошибками", sub: "где были ошибки — твои же фразы", icon: "circle-x" },
  "rules-due": { group: "Правила", title: "Правила на закрепление", sub: "ответила верно — возвращаются через 1, 3, 7, 14, 30, 60 дней", icon: "refresh" },
};

/* ---------- учёт правил: по каждому правилу и примеру конспекта ---------- */
const LS_RULEP = "enapp_rulep_v1";
let RULE_P = loadJSON(LS_RULEP, {}); // { ruleId | "n:<en>": { n, wrong, box, next, last } }
const RULE_INTERVALS = [1, 3, 7, 14, 30, 60];
function saveRuleP() { saveJSON(LS_RULEP, RULE_P); if (window.CloudSync) window.CloudSync.schedulePush(); }
// только первый ответ на правило в заходе меняет его расписание
function ruleResult(key, ok, override) {
  if (!SESSION) return;
  SESSION.ruleSeen = SESSION.ruleSeen || {};
  const p = RULE_P[key] || (RULE_P[key] = { n: 0, wrong: 0, box: 0, next: 0, last: 0 });
  if (override) {
    if (SESSION.ruleSeen[key] !== false) return; // засчитываем вручную только первую неверную попытку
    p.wrong = Math.max(0, p.wrong - 1);
  } else {
    if (key in SESSION.ruleSeen) return;
    p.n++;
  }
  SESSION.ruleSeen[key] = ok;
  if (ok) p.box = Math.min(RULE_INTERVALS.length - 1, p.box + (override ? 1 : 1));
  else { p.box = 0; p.wrong++; }
  p.last = Date.now();
  p.next = Date.now() + (ok ? RULE_INTERVALS[p.box] : 1) * 86400000 - 3600000;
  saveRuleP();
}

/* ---------- состав блоков ---------- */
function blockStudyGroups() { return studyGroups().filter((g) => g.kind === "study").sort((a, b) => b.date.localeCompare(a.date)); }
function blockRecentWords() {
  const seen = new Set(), out = [];
  for (const g of blockStudyGroups()) for (const w of g.words) if (!seen.has(w.en)) { seen.add(w.en); out.push(w); }
  return out;
}
function wordIsMistake(p) { return p.lastWrong || (p.fails > 0 && p.box < 3); }
function blockWordPool(key) {
  const now = Date.now();
  if (key === "words-new") return blockRecentWords().filter((w) => getProgress(w.en).total === 0);
  if (key === "words-mistakes") return WORDS_DATA.filter((w) => { const p = getProgress(w.en); return p.total > 0 && wordIsMistake(p) && p.next <= now; })
    .sort((a, b) => (getProgress(b.en).lastWrong - getProgress(a.en).lastWrong) || (getProgress(b.en).fails - getProgress(a.en).fails));
  if (key === "words-due") return WORDS_DATA.filter((w) => { const p = getProgress(w.en); return p.total > 0 && !wordIsMistake(p) && p.next <= now; })
    .sort((a, b) => getProgress(a.en).next - getProgress(b.en).next);
  return [];
}
function blockMistakes() { return allMistakes().filter((m) => m.correct && /[a-z]/i.test(m.correct) && m.type !== "to-ru"); }
// правила по свежести: из ошибок и слов последних дней изучения
function blockRecentRules() {
  const order = [];
  const add = (id) => { if (!order.includes(id) && RULES.some((r) => r.id === id) && !ruleLearnedInfo(id)) order.push(id); };
  for (const g of blockStudyGroups()) {
    for (const m of g.mistakes) for (const id of m.rules || []) add(id);
    for (const w of g.words) for (const r of rulesForWord(w)) add(r.id);
  }
  return order;
}
function blockNoteExamples() {
  const out = [];
  const ok = (en, ru) => en && ru && /[a-z]/i.test(en) && /[а-яё]/i.test(ru);
  for (const n of (typeof allPuzzleNotes === "function" ? allPuzzleNotes() : [])) {
    if (n.by === "ты") continue;
    for (const rl of n.rules || []) for (const e of (rl.ex || []).filter((x) => ok(x[0], x[1])).slice(0, 1)) out.push({ tr: { ru: e[1], en: e[0], why: `${rl.title}. ${rl.text}`, src: n.title } });
    for (const l of n.lines || []) out.push({ tr: { ...l, src: n.title } });
  }
  return out;
}
function ruleTasksFor(id, mistakes, recent) {
  const tasks = [];
  for (const m of mistakes) if ((m.rules || []).includes(id) && tasks.length < 2) tasks.push({ ruleTask: { rule: id, kind: "mistake", m } });
  const idx = buildRuleIndex().byRule[id];
  const ruleWords = idx ? idx.words : [];
  const pool = shuffleArray(ruleWords.filter((w) => recent.has(w.en))).concat(shuffleArray(ruleWords));
  for (const w of pool) {
    if (tasks.length >= 2) break;
    if (tasks.some((t) => t.ruleTask.word === w)) continue;
    tasks.push({ ruleTask: { rule: id, kind: "word", word: w } });
  }
  return tasks;
}
function blockRulePool(key) {
  const now = Date.now();
  const mistakes = blockMistakes();
  const mistakeCount = {};
  for (const m of mistakes) for (const id of m.rules || []) mistakeCount[id] = (mistakeCount[id] || 0) + 1;
  const due = (k) => !RULE_P[k] || RULE_P[k].next <= now;
  let ids, notes;
  if (key === "rules-new") {
    ids = blockRecentRules().filter((id) => !RULE_P[id] && !mistakeCount[id]);
    notes = blockNoteExamples().filter((x) => !RULE_P["n:" + x.tr.en]);
  } else if (key === "rules-due") {
    const isMis = (k) => (mistakeCount[k] || (RULE_P[k] && RULE_P[k].wrong)) && !(RULE_P[k] && RULE_P[k].box >= 3);
    ids = Object.keys(RULE_P).filter((id) => !id.startsWith("n:") && RULES.some((r) => r.id === id) && !ruleLearnedInfo(id) && RULE_P[id].next <= now && !isMis(id))
      .sort((a, b) => RULE_P[a].next - RULE_P[b].next);
    notes = blockNoteExamples().filter((x) => { const p = RULE_P["n:" + x.tr.en]; return p && p.next <= now && !(p.wrong && p.box < 3); });
  } else {
    ids = Object.keys({ ...mistakeCount, ...RULE_P }).filter((id) => !id.startsWith("n:") && RULES.some((r) => r.id === id) && !ruleLearnedInfo(id))
      .filter((id) => (mistakeCount[id] || (RULE_P[id] && RULE_P[id].wrong)) && due(id) && !(RULE_P[id] && RULE_P[id].box >= 3))
      .sort((a, b) => ((RULE_P[b] || {}).wrong || 0) - ((RULE_P[a] || {}).wrong || 0) || (mistakeCount[b] || 0) - (mistakeCount[a] || 0));
    notes = blockNoteExamples().filter((x) => { const p = RULE_P["n:" + x.tr.en]; return p && p.wrong && p.box < 3 && p.next <= now; });
  }
  return { ids, notes, mistakes };
}
function blockCount(key) {
  if (key.startsWith("words")) return blockWordPool(key).length;
  const p = blockRulePool(key);
  return p.ids.length + p.notes.length;
}
function blockItems(key) {
  if (key.startsWith("words")) {
    let words = blockWordPool(key).slice(0, key === "words-due" ? 25 : key === "words-new" ? BLOCK_NEW_WORDS : BLOCK_WORDS);
    if (key === "words-new") words = shuffleArray(words);
    return words.map((w) => ({ word: w, dir: pickCardDirection() }));
  }
  const p = blockRulePool(key);
  const recent = new Set(blockRecentWords().slice(0, 300).map((w) => w.en));
  const items = [];
  for (const id of p.ids.slice(0, BLOCK_RULES)) items.push(...ruleTasksFor(id, p.mistakes, recent));
  items.push(...p.notes.slice(0, BLOCK_NOTE_EX));
  return shuffleArray(items);
}
function startBlock(key) {
  const queue = blockItems(key);
  if (!queue.length) { alert("Здесь пока пусто — загляни в другой блок."); return; }
  SESSION = {
    mode: "quiz", block: key, resumeKey: key, practice: BLOCKS[key].title, queue, idx: 0, correctCount: 0,
    revealed: false, showAssoc: false, typedChecked: false, typedValue: "", typedCorrect: null,
    stats: { all: { c: 0, t: 0 } }, seen: {},
  };
  document.getElementById("session-overlay").style.display = "flex";
  renderCard();
}

/* ---------- конец блока: оценка в дневник, следующая порция ---------- */
function blockSessionEnd() {
  if (!SESSION || !SESSION.block) return false;
  const key = SESSION.block, st = SESSION.stats.all;
  if (!SESSION.finishedBlock) {
    const pct = st.t ? Math.round((st.c / st.t) * 100) : 0;
    const grade = gradeFor(pct);
    DIARY.unshift({ date: todayStr(), at: Date.now(), grade, pct, title: BLOCKS[key].title, steps: {}, groups: [] });
    DIARY = DIARY.slice(0, 400);
    saveReviewData();
    SESSION.finishedBlock = { grade, pct };
  }
  const f = SESSION.finishedBlock;
  const more = blockCount(key);
  document.getElementById("flash-area").innerHTML = `
    <div class="session-done review-done">
      <div class="grade-big g${f.grade}">${f.grade}</div>
      <h2>${escapeHtml(BLOCKS[key].title)} — готово</h2>
      <p>Верно с первой попытки: <b>${st.c}</b> из <b>${st.t}</b> (${f.pct}%)</p>
      <p class="next-step">${key.startsWith("words") ? "Верные слова ушли в «Закрепление» до своего срока, ошибки вернутся завтра в «Слова с ошибками»." : "Верные правила ушли в «Закрепление» до своего срока, ошибки вернутся завтра в «Правила с ошибками»."}</p>
      ${more ? `<button class="reveal-btn" onclick="startBlock('${key}')">Ещё порция · осталось ${more}</button>` : ""}
      <button class="reveal-btn ${more ? "ghost" : ""}" onclick="closeSession()">Готово</button>
    </div>`;
  return true;
}

/* ---------- пауза и продолжение ---------- */
const LS_RESUME = "enapp_resume_v1";
function loadResume() { return loadJSON(LS_RESUME, {}); }
function serItem(it) {
  if (it.word) return { t: "w", en: it.word.en, dir: it.dir };
  if (it.ph) return { t: "ph", en: it.ph.en, kind: it.kind, ex: it.ex };
  if (it.kp) return { t: "kp", en: it.kp.en, ru: it.kp.ru, unit: it.kp.unit && it.kp.unit.unit };
  if (it.ruleTask) { const t = it.ruleTask; return { t: "r", rule: t.rule, kind: t.kind, mid: t.m && t.m.id, wen: t.word && t.word.en }; }
  if (it.fill) { const { w, ...f } = it.fill; return { t: "f", f, wen: w.en }; }
  if (it.tr) return { t: "tr", tr: it.tr };
  return null;
}
function hydItem(s) {
  if (!s) return null;
  if (s.t === "w") { const w = findWordAny(s.en); return w && { word: w, dir: s.dir }; }
  if (s.t === "ph") { const ph = (typeof PHRASALS !== "undefined" ? PHRASALS : []).find((p) => p.en === s.en); return ph && { ph, kind: s.kind, ex: s.ex }; }
  if (s.t === "kp") return { kp: { en: s.en, ru: s.ru, unit: (typeof KEY_PHRASES !== "undefined" ? KEY_PHRASES : []).find((k) => k.unit === s.unit) } };
  if (s.t === "r") {
    const m = s.mid ? allMistakes().find((x) => x.id === s.mid) : null;
    const w = s.wen ? findWordAny(s.wen) : null;
    if ((s.kind === "mistake" && !m) || (s.kind === "word" && !w)) return null;
    return { ruleTask: { rule: s.rule, kind: s.kind, m, word: w } };
  }
  if (s.t === "f") { const w = findWordAny(s.wen); return w && { fill: { ...s.f, w } }; }
  if (s.t === "tr") return { tr: s.tr };
  return null;
}
function saveResume() {
  if (!SESSION || !SESSION.resumeKey) return;
  const all = loadResume();
  const key = SESSION.resumeKey;
  const idx = SESSION.revealed ? SESSION.idx + 1 : SESSION.idx;
  const review = SESSION.mode === "review";
  const done = SESSION.finished || SESSION.finishedBlock || (!review && idx >= SESSION.queue.length);
  if (done) { if (all[key]) { delete all[key]; saveJSON(LS_RESUME, all); } return; }
  all[key] = {
    title: SESSION.practice || (SESSION.commute ? "В дорогу" : "Полное повторение"), at: Date.now(),
    mode: SESSION.mode, practice: SESSION.practice || "", commute: !!SESSION.commute, block: SESSION.block || "",
    groups: review ? SESSION.groups.map((g) => g.id) : null,
    steps: review ? SESSION.steps.map((s) => ({ key: s.key, items: s.items.map(serItem) })) : null,
    stepIdx: SESSION.stepIdx || 0,
    queue: review ? null : SESSION.queue.map(serItem),
    idx, correctCount: SESSION.correctCount, stats: SESSION.stats || null, seen: SESSION.seen || {}, ruleSeen: SESSION.ruleSeen || {},
  };
  saveJSON(LS_RESUME, all);
}
function resumeProgress(r) {
  const total = r.steps ? r.steps.reduce((a, s) => a + s.items.length, 0) : r.queue.length;
  const done = r.steps ? r.steps.slice(0, r.stepIdx).reduce((a, s) => a + s.items.length, 0) + r.idx : r.idx;
  return { done: Math.min(done, total), total };
}
function resumeSession(key) {
  const r = loadResume()[key];
  if (!r) return;
  const hyd = (arr) => arr.map(hydItem).filter(Boolean);
  let s = {
    mode: r.mode, practice: r.practice || undefined, commute: r.commute, block: r.block || undefined, resumeKey: key,
    idx: r.idx, correctCount: r.correctCount, stats: r.stats, seen: r.seen || {}, ruleSeen: r.ruleSeen || {},
    revealed: false, showAssoc: false, typedChecked: false, typedValue: "", typedCorrect: null,
  };
  if (r.mode === "review") {
    const ids = new Set(r.groups || []);
    s.groups = studyGroups().filter((g) => ids.has(g.id));
    s.steps = r.steps.map((x) => ({ key: x.key, items: hyd(x.items) }));
    s.stepIdx = r.stepIdx;
    s.queue = s.steps[s.stepIdx].items;
  } else s.queue = hyd(r.queue);
  if (!s.queue.length && s.mode !== "review") { dropResume(key); return; }
  SESSION = s;
  document.getElementById("session-overlay").style.display = "flex";
  renderCard();
}
function dropResume(key) { const all = loadResume(); delete all[key]; saveJSON(LS_RESUME, all); if (typeof renderReviewHome === "function") renderReviewHome(); }
// каждое изменение карточки сохраняется — закрыть можно в любой момент
const renderCardNoResume = renderCard;
renderCard = function () { renderCardNoResume(); saveResume(); };

/* ---------- главная: блоки ---------- */
function renderBlocksHome() {
  const saved = loadResume();
  const card = (key) => {
    const b = BLOCKS[key];
    const n = blockCount(key);
    const r = saved[key];
    const pr = r ? resumeProgress(r) : null;
    return `<div class="block-card-wrap"><button class="practice-card block-card${r ? " paused" : ""}" onclick="${r ? `resumeSession('${key}')` : `startBlock('${key}')`}"${n || r ? "" : " disabled"}>
        <span class="practice-ico">${ico(r ? "arrow-right" : b.icon)}</span>
        <span class="block-card-text"><b>${b.title}</b><small>${r ? `на паузе — продолжить с ${pr.done + 1} из ${pr.total}` : n ? b.sub : "сейчас пусто"}</small></span>
        <span class="block-count">${r ? `${pr.done}/${pr.total}` : n}</span>
      </button>${r ? `<button class="link-btn block-restart" onclick="dropResume('${key}')">начать заново</button>` : ""}</div>`;
  };
  // паузы других сессий: «В дорогу», полное повторение, тренировки
  const other = Object.keys(saved).filter((k) => !BLOCKS[k]);
  return `${other.map((k) => { const pr = resumeProgress(saved[k]); return `<div class="block-card-wrap"><button class="cta review-cta" onclick="resumeSession('${k}')"><span>Продолжить: ${escapeHtml(saved[k].title)}<small>на паузе — с ${pr.done + 1} из ${pr.total}</small></span>${ico("arrow-right")}</button><button class="link-btn block-restart" onclick="dropResume('${k}')">убрать</button></div>`; }).join("")}
    <h2 class="section-title">1 · Изучение</h2>
    <p class="block-note">Новое, что ещё ни разу не повторяла.</p>
    <div class="block-list">${card("words-new")}${card("rules-new")}</div>
    <h2 class="section-title">2 · Повторение</h2>
    <p class="block-note">Ошибки возвращаются на следующий день. Верные ответы уходят на закрепление по расписанию.</p>
    <div class="block-list">${card("words-mistakes")}${card("words-due")}${card("rules-mistakes")}${card("rules-due")}</div>
    <p class="block-note">Любой блок можно закрыть на любой карточке — в следующий раз он продолжится с того же места.</p>`;
}
