/* ============ Календарь плана (раздел «Дневник») ============
   Месяц сеткой: на каждом дне видно, что запланировано (повторение по расписанию,
   день повторения недели) и что сделано (оценка за повторение, пройденный урок Puzzle,
   новый материал). Нажала на день — под календарём открывается план действий на него.

   Обычный день: повторение (15 мин) → новый урок Duolingo → урок Puzzle.
   День повторения (по умолчанию воскресенье): без нового — конспекты недели, тренировки,
   ошибки Duolingo, обновить данные закладкой, записать, что путаешь.
   Первый день повторения месяца — ещё и проверка уроков месячной давности.

   Использует: studyGroups, groupState, todaysSessionGroups, DIARY, startReview, startPractice (review.js),
   PUZZLE, pzCurrentLesson, pzLessonTitle, pzIsDone, pzItem, pzHref, allPuzzleNotes, openPuzzleNote (puzzle.js). */

const LS_PLAN = "enapp_plan_v1";
// reviewDay: 0 = воскресенье … 6 = суббота; checks: { "2026-11-04": { duo: true } }; notes: { дата: текст }
let PLAN = loadJSON(LS_PLAN, null) || { reviewDay: 0, checks: {}, notes: {} };
let planMonth = null; // "2026-11"
let planDay = null;   // выбранный день
const PLAN_WEEKDAYS = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];

function savePlan() {
  saveJSON(LS_PLAN, PLAN);
  if (window.CloudSync) window.CloudSync.schedulePush();
}
function planDow(date) { return new Date(date + "T12:00:00").getDay(); }
function planKind(date) {
  if (planDow(date) !== PLAN.reviewDay) return "day";
  return +date.slice(8) <= 7 ? "month" : "week";
}
function planChecked(date, task) { return !!((PLAN.checks[date] || {})[task]); }
function planToggle(date, task) {
  PLAN.checks[date] = PLAN.checks[date] || {};
  if (PLAN.checks[date][task]) delete PLAN.checks[date][task];
  else PLAN.checks[date][task] = true;
  savePlan();
  renderPlanCalendar();
}
let planNoteTimer = null;
function planNote(date, value) {
  PLAN.notes[date] = value;
  clearTimeout(planNoteTimer);
  planNoteTimer = setTimeout(savePlan, 600);
}
function planSetReviewDay(v) { PLAN.reviewDay = +v; savePlan(); renderPlanCalendar(); }
function planShiftMonth(d) {
  const [y, m] = planMonth.split("-").map(Number);
  const t = new Date(y, m - 1 + d, 1);
  planMonth = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0");
  renderPlanCalendar();
}
function planPick(date) { planDay = date; renderPlanCalendar(); document.getElementById("plan-day").scrollIntoView({ behavior: "smooth", block: "start" }); }

// что известно о днях: повторения по расписанию, оценки, уроки Puzzle, новый материал
function planFacts() {
  const today = todayStr();
  const reviews = {};
  for (const g of studyGroups()) {
    const st = groupState(g);
    const d = st.next < today ? today : st.next;
    (reviews[d] = reviews[d] || []).push(g);
  }
  const grades = {};
  for (const d of DIARY) (grades[d.date] = grades[d.date] || []).push(d);
  const studied = {};
  for (const g of studyGroups()) if (g.kind === "study") (studied[g.date] = studied[g.date] || []).push(g);
  const puzzleDone = {};
  for (const [p, d] of Object.entries(PUZZLE.done || {})) (puzzleDone[d] = puzzleDone[d] || []).push(p);
  const lessons = {};
  for (const l of PUZZLE.lessons) if (l.finished) (lessons[l.finished] = lessons[l.finished] || []).push(l);
  return { today, reviews, grades, studied, puzzleDone, lessons };
}

function renderPlanCalendar() {
  const el = document.getElementById("plan-calendar");
  if (!el) return;
  const f = planFacts();
  if (!planMonth) planMonth = f.today.slice(0, 7);
  if (!planDay) planDay = f.today;
  const [y, m] = planMonth.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const days = new Date(y, m, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // неделя с понедельника
  const title = first.toLocaleDateString("ru-RU", { month: "long", year: "numeric" });
  let cells = "";
  for (let i = 0; i < lead; i++) cells += `<span class="pc-cell pc-empty"></span>`;
  for (let d = 1; d <= days; d++) {
    const date = `${planMonth}-${String(d).padStart(2, "0")}`;
    const kind = planKind(date);
    const g = f.grades[date];
    const due = date >= f.today && (f.reviews[date] || []).length && !g;
    const did = (f.lessons[date] || []).length || (f.puzzleDone[date] || []).length || (f.studied[date] || []).length;
    const marks = [
      g ? `<span class="grade-chip g${g[g.length - 1].grade}" title="Оценка за повторение">${g[g.length - 1].grade}</span>` : "",
      due ? `<span class="pc-dot pc-due" title="Повторение по расписанию"></span>` : "",
      did ? `<span class="pc-dot pc-did" title="Был новый материал"></span>` : "",
    ].join("");
    const label = `${d} ${first.toLocaleDateString("ru-RU", { month: "long" })}${kind === "day" ? "" : kind === "week" ? ", день повторения" : ", день повторения и проверка месяца"}${g ? ", повторение сделано" : due ? ", есть повторение" : ""}`;
    cells += `<button class="pc-cell${date === f.today ? " today" : ""}${date === planDay ? " on" : ""}${kind !== "day" ? " pc-rev" : ""}${date < f.today ? " past" : ""}" onclick="planPick('${date}')" aria-label="${label}">
      <span class="pc-num">${d}</span><span class="pc-marks">${marks}</span>
    </button>`;
  }
  el.innerHTML = `<div class="card plan-cal">
      <div class="pc-head">
        <button class="pc-nav" onclick="planShiftMonth(-1)" aria-label="Предыдущий месяц">${ico("arrow-left")}</button>
        <b>${title[0].toUpperCase() + title.slice(1)}</b>
        <button class="pc-nav" onclick="planShiftMonth(1)" aria-label="Следующий месяц">${ico("arrow-right")}</button>
      </div>
      <div class="pc-grid">${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((x) => `<span class="pc-wd">${x}</span>`).join("")}${cells}</div>
      <div class="pc-legend">
        <span><span class="pc-dot pc-due"></span> повторение по плану</span>
        <span><span class="grade-chip g5">5</span> оценка</span>
        <span><span class="pc-dot pc-did"></span> новый материал</span>
        <span><span class="pc-rev-sample"></span> день повторения</span>
      </div>
      <label class="pc-setting">День повторения:
        <select onchange="planSetReviewDay(this.value)">${[1, 2, 3, 4, 5, 6, 0].map((i) => `<option value="${i}"${i === PLAN.reviewDay ? " selected" : ""}>${PLAN_WEEKDAYS[i]}</option>`).join("")}</select>
      </label>
    </div>
    <div id="plan-day">${renderPlanDay(planDay, f)}</div>`;
}

function renderPlanDay(date, f) {
  const kind = planKind(date);
  const isToday = date === f.today, past = date < f.today;
  const grades = f.grades[date] || [];
  const reviews = f.reviews[date] || [];
  const studied = f.studied[date] || [];
  const lessons = f.lessons[date] || [];
  const pzDone = f.puzzleDone[date] || [];
  const task = (id, auto, title, min, body, action) => {
    const done = auto || planChecked(date, id);
    return `<div class="plan-task${done ? " done" : ""}">
      <button class="pz-check" onclick="planToggle('${date}', '${id}')"${auto ? " disabled" : ""} aria-label="${done ? "Отметить как невыполненное" : "Отметить выполненным"}">${done ? ico("check") : ""}</button>
      <div class="plan-task-main">
        <div class="plan-task-title">${title}${min ? ` <small>· ${min}</small>` : ""}</div>
        ${body ? `<div class="plan-task-body">${body}</div>` : ""}
        ${action && !past ? `<div class="plan-task-act">${action}</div>` : ""}
      </div>
    </div>`;
  };
  const list = (arr, n = 3) => arr.slice(0, n).map(escapeHtml).join(" · ") + (arr.length > n ? ` · ещё ${arr.length - n}` : "");

  // 1. повторение — каждый день
  const revBody = grades.length
    ? `Сделано: оценка ${grades.map((g) => `<span class="grade-chip g${g.grade}">${g.grade}</span>`).join(" ")}`
    : reviews.length && !past ? `По расписанию: ${list(reviews.map((g) => (g.kind === "backlog" ? g.label : `${fmtDay(g.date)} · ${g.label}`)))}`
    : past ? "Повторения в этот день не было." : "По расписанию пусто — потренируй отдельно: слова, правила или «Вставь слово».";
  const revAct = isToday ? (reviews.length && !grades.length
    ? `<button class="small-btn learn-btn" onclick="startReview()">${ico("refresh")} Начать повторение</button>`
    : `<button class="small-btn" onclick="startPractice('fill')">${ico("pencil")} Вставь слово</button> <button class="small-btn" onclick="startPractice('rules')">${ico("ruler-2")} Правила</button>`) : "";
  let html = task("review", grades.length > 0, "Повторение в приложении", "15 мин", revBody, revAct);

  if (kind === "day") {
    // 2. Duolingo — новый урок
    const duoNew = studied.filter((g) => (DUO_LOG || []).some((e) => e.date === date && e.source === "duo"));
    html += task("duo", past && duoNew.length > 0, "Duolingo — новый урок", "10–15 мин",
      past && duoNew.length ? `Пройдено: ${escapeHtml(duoNew[0].label)}` : "Только новый раздел: старые слова Duolingo подмешивает сам, а повторяем мы в приложении.",
      `<a class="small-btn" href="https://www.duolingo.com/learn" target="_blank" rel="noopener">${ico("language")} Открыть Duolingo</a>`);
    // 3. Puzzle — урок
    const cur = typeof pzCurrentLesson === "function" ? pzCurrentLesson() : null;
    const left = cur ? cur.items.filter((p) => !pzIsDone(p)).length : 0;
    html += task("puzzle", lessons.length > 0, "Puzzle English — урок", "≈65 мин",
      lessons.length ? `Закончен: ${lessons.map((l) => escapeHtml(pzLessonTitle(l))).join(", ")}`
        : pzDone.length ? `Пройдено заданий: ${pzDone.length}`
        : cur ? `${escapeHtml(pzLessonTitle(cur))} — осталось ${left} из ${cur.items.length}` : "Урока нет — создай его в разделе Puzzle English.",
      `<button class="small-btn learn-btn" onclick="showView('puzzle')">${ico("puzzle")} ${cur ? "Открыть урок" : "Создать урок"}</button>`);
  } else {
    // день повторения: без нового
    const weekAgo = addDays(date, -7);
    const notes = allPuzzleNotes().filter((n) => n.date > weekAgo && n.date <= date);
    html += task("notes", false, "Перечитать конспекты недели", "10 мин",
      notes.length ? notes.map((n) => `<button class="link-btn" onclick="openPuzzleNote('${n.id}')">${escapeHtml(n.title)}</button>`).join(" · ") : "Конспектов за неделю нет — перечитай последние в Нотатнике.",
      notes.length ? "" : `<button class="small-btn" onclick="setPuzzleTab('notes'); showView('puzzle')">${ico("book-2")} Нотатник</button>`);
    const tr = allPuzzleNotes().find((n) => (n.lines || []).length);
    html += task("practice", false, "Тренировки", "15 мин", "«Вставь слово» по фразам недели и перевод транслейта.",
      `<button class="small-btn learn-btn" onclick="startPractice('fill')">${ico("pencil")} Вставь слово</button>${tr ? ` <button class="small-btn" onclick="puzzlePracticeTranslate('${tr.id}')">${ico("language")} Переведи сама</button>` : ""}`);
    html += task("duomistakes", false, "Ошибки Duolingo", "10 мин", "Duolingo → «Тренировка» → «Ошибки».",
      `<a class="small-btn" href="https://www.duolingo.com/practice-hub" target="_blank" rel="noopener">${ico("language")} Открыть тренировку</a>`);
    html += task("sync", false, "Обновить приложение", "5 мин", "Нажми закладку «Мой английский» на duolingo.com и на puzzle-english.com — или скажи Claude «обнови все с дуо и пазл инглиш». Так новое попадёт в повторение.", "");
    if (kind === "month") {
      // уроки грамматики месячной давности — пройти заново
      const from = addDays(date, -40), to = addDays(date, -25);
      const old = Object.entries(PUZZLE.done || {}).filter(([p, d]) => d >= from && d <= to && pzItem(p) && ["grammar", "lesson"].includes(pzItem(p).type)).slice(0, 3);
      html += task("monthcheck", false, "Проверка месяца", "20 мин",
        old.length ? `Пройди заново уроки месячной давности: ${old.map(([p]) => `<a href="${pzHref(p)}" target="_blank" rel="noopener">${escapeHtml(pzItem(p).title)}</a>`).join(" · ")}` : "Пройди заново 2–3 урока грамматики Puzzle, которые проходила месяц назад, — сразу видно, что держится.", "");
    }
    html += `<label class="plan-note"><span>3 вещи, которые до сих пор путаешь</span>
      <textarea rows="3" placeholder="Например: didn't use to / never used to" oninput="planNote('${date}', this.value)">${escapeHtml((PLAN.notes || {})[date] || "")}</textarea></label>`;
  }
  const kindLabel = kind === "day" ? "обычный день · ≈80–90 мин" : kind === "week" ? "день повторения · без нового, ≈40 мин" : "день повторения и проверка месяца · ≈60 мин";
  return `<h2 class="section-title plan-day-title">${fmtDay(date, true)}${isToday ? " · сегодня" : ""}</h2>
    <p class="plan-kind">${kindLabel}</p>
    <div class="plan-tasks">${html}</div>`;
}
