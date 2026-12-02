/* ============ Календарь плана (раздел «Дневник») ============
   График нерегулярный (смены по 12 часов), поэтому выходные отмечаешь сама: нажала на день →
   «Рабочий день» / «Выходной». По умолчанию день рабочий.

   Рабочий день — две поездки по ~20 минут:
     утро — «В дорогу» (короткое повторение по расписанию),
     вечер — короткое задание из урока Puzzle (диалог, подкаст, видео) или тренировка.
   Выходной — большая лекция: блок 0 (повторение) + урок Puzzle (~65 мин);
   если разбора недели не было 7 дней — ещё «Разбор недели» (конспекты, ошибки, обновить
   данные), а раз в месяц — «Проверка месяца». Duolingo больше не используется.

   Месяц сеткой: синяя точка — повторение по расписанию, кружок — оценка, зелёная точка —
   новый материал, бежевая клетка — выходной. Нажала на день — под календарём план на него.

   Использует: studyGroups, groupState, DIARY, startReview, startPractice, addDays, fmtDay (review.js),
   PUZZLE, pzCurrentLesson, pzLessonTitle, pzIsDone, pzItem, pzHref, allPuzzleNotes, openPuzzleNote (puzzle.js). */

const LS_PLAN = "enapp_plan_v1";
// days: { "2026-12-05": "off" } — выходные; checks: { дата: { task: true } }; notes: { дата: текст }
let PLAN = loadJSON(LS_PLAN, null) || {};
PLAN.days = PLAN.days || {};
PLAN.checks = PLAN.checks || {};
PLAN.notes = PLAN.notes || {};
let planMonth = null; // "2026-12"
let planDay = null;   // выбранный день

function savePlan() {
  saveJSON(LS_PLAN, PLAN);
  if (window.CloudSync) window.CloudSync.schedulePush();
}
function planIsOff(date) { return PLAN.days[date] === "off"; }
function planSetDay(date, kind) {
  if (kind === "off") PLAN.days[date] = "off"; else delete PLAN.days[date];
  savePlan();
  renderPlanCalendar();
  if (typeof renderReviewHome === "function") renderReviewHome();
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
function planShiftMonth(d) {
  const [y, m] = planMonth.split("-").map(Number);
  const t = new Date(y, m - 1 + d, 1);
  planMonth = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0");
  renderPlanCalendar();
}
function planPick(date) { planDay = date; renderPlanCalendar(); document.getElementById("plan-day").scrollIntoView({ behavior: "smooth", block: "start" }); }
// когда в последний раз отмечен пункт (разбор недели, проверка месяца) — до этой даты включительно
function planLastChecked(task, date) {
  return Object.keys(PLAN.checks).filter((d) => d <= date && PLAN.checks[d][task]).sort().pop() || null;
}

// строка на главной: какой сегодня день и что в нём
function planTodayLine() {
  const today = todayStr();
  const off = planIsOff(today);
  return `<p class="plan-today">${ico("target")} ${off
    ? "Сегодня выходной: большая лекция — блок 0 и урок Puzzle."
    : "Сегодня рабочий день: утром «В дорогу», вечером — короткое задание Puzzle или тренировка."} <a href="#" onclick="planDay = todayStr(); showView('diary'); return false;">план</a></p>`;
}

// что известно о днях: повторения по расписанию, оценки, уроки Puzzle, новый материал
function planFacts() {
  const today = todayStr();
  const reviews = {};
  const groups = studyGroups();
  for (const g of groups) {
    const st = groupState(g);
    const d = st.next < today ? today : st.next;
    (reviews[d] = reviews[d] || []).push(g);
  }
  const grades = {};
  for (const d of DIARY) (grades[d.date] = grades[d.date] || []).push(d);
  const studied = {};
  for (const g of groups) if (g.kind === "study") (studied[g.date] = studied[g.date] || []).push(g);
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
  const monthName = first.toLocaleDateString("ru-RU", { month: "long" });
  let cells = "";
  for (let i = 0; i < lead; i++) cells += `<span class="pc-cell pc-empty"></span>`;
  for (let d = 1; d <= days; d++) {
    const date = `${planMonth}-${String(d).padStart(2, "0")}`;
    const off = planIsOff(date);
    const g = f.grades[date];
    const due = date >= f.today && (f.reviews[date] || []).length && !g;
    const did = (f.lessons[date] || []).length || (f.puzzleDone[date] || []).length || (f.studied[date] || []).length;
    const marks = [
      g ? `<span class="grade-chip g${g[g.length - 1].grade}" title="Оценка за повторение">${g[g.length - 1].grade}</span>` : "",
      due ? `<span class="pc-dot pc-due" title="Повторение по расписанию"></span>` : "",
      did ? `<span class="pc-dot pc-did" title="Был новый материал"></span>` : "",
    ].join("");
    const label = `${d} ${monthName}${off ? ", выходной" : ""}${g ? ", повторение сделано" : due ? ", есть повторение" : ""}`;
    cells += `<button class="pc-cell${date === f.today ? " today" : ""}${date === planDay ? " on" : ""}${off ? " pc-rev" : ""}${date < f.today ? " past" : ""}" onclick="planPick('${date}')" aria-label="${label}">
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
        <span><span class="pc-rev-sample"></span> выходной</span>
      </div>
      <p class="pc-hint">Выходные отмечай сама: нажми на день → «Выходной». Остальные дни — рабочие.</p>
    </div>
    <div id="plan-day">${renderPlanDay(planDay, f)}</div>`;
}

function renderPlanDay(date, f) {
  const off = planIsOff(date);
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
  const dueText = reviews.length && !past ? `По расписанию: ${list(reviews.map((g) => (g.kind === "backlog" ? g.label : `${fmtDay(g.date)} · ${g.label}`)))}` : "";
  const gradeText = (gs) => `Сделано: оценка ${gs.map((g) => `<span class="grade-chip g${g.grade}">${g.grade}</span>`).join(" ")}`;
  const cur = typeof pzCurrentLesson === "function" ? pzCurrentLesson() : null;
  // вечером в дороге — короткое (до 10 минут) задание текущего урока Puzzle: диалог, подкаст, видео
  const short = cur ? cur.items.map((q) => ({ q, it: pzItem(q) })).find((x) => x.it && !pzIsDone(x.q) && x.it.min <= 10 && ["dialog", "podcast", "video", "lesson"].includes(x.it.type)) : null;
  const shortBtn = short ? `<a class="small-btn learn-btn" href="${pzHref(short.q)}" target="_blank" rel="noopener">${ico("puzzle")} ${escapeHtml(PZ_TYPE[short.it.type].label)}</a>` : "";
  let html = "";

  if (!off) {
    // рабочий день: две поездки
    html += task("am", grades.length > 0, "Утро · дорога на работу", "20 мин",
      grades.length ? gradeText(grades.slice(0, 1)) : dueText || (past ? "Повторения в этот день не было." : "По расписанию пусто — тренировка слов, в которых ошибалась."),
      isToday ? `<button class="small-btn learn-btn" onclick="startReview(true)">${ico("arrow-right")} В дорогу</button>` : "");
    html += task("pm", grades.length > 1, "Вечер · дорога домой", "20 мин",
      grades.length > 1 ? gradeText(grades.slice(1)) : short ? `Короткое задание из урока Puzzle (в наушниках): ${escapeHtml(short.it.title)} — ${short.it.min} мин. Осталось время — «Вставь слово».` : "«Вставь слово» или второй заход «В дорогу». Устала — просто «Повторить слова».",
      isToday ? `${shortBtn} <button class="small-btn" onclick="startPractice('fill')">${ico("pencil")} Вставь слово</button> <button class="small-btn" onclick="startReview(true)">${ico("arrow-right")} В дорогу</button>` : "");
    if (lessons.length) html += task("puzzle", true, "Лекция Puzzle", "", `Закончен: ${lessons.map((l) => escapeHtml(pzLessonTitle(l))).join(", ")}`, "");
  } else {
    // выходной: большая лекция
    html += task("review", grades.length > 0, "Повторение · блок 0", "15 мин", grades.length ? gradeText(grades) : dueText || (past ? "Повторения в этот день не было." : "По расписанию пусто — можно сразу к лекции."),
      isToday && reviews.length && !grades.length ? `<button class="small-btn learn-btn" onclick="startReview()">${ico("refresh")} Полное повторение</button>` : "");
    const left = cur ? cur.items.filter((p) => !pzIsDone(p)).length : 0;
    html += task("puzzle", lessons.length > 0, "Лекция Puzzle English", "≈65 мин",
      lessons.length ? `Закончен: ${lessons.map((l) => escapeHtml(pzLessonTitle(l))).join(", ")}`
        : pzDone.length ? `Пройдено заданий: ${pzDone.length}`
        : cur ? `${escapeHtml(pzLessonTitle(cur))} — осталось ${left} из ${cur.items.length}. После — напиши Claude «прошла урок», будет конспект для повторения в дороге.` : "Урока нет — создай его в разделе Puzzle English.",
      `<button class="small-btn learn-btn" onclick="showView('puzzle')">${ico("puzzle")} ${cur ? "Открыть урок" : "Создать урок"}</button>`);
    // разбор недели — если его не было 7 дней
    const lastWeek = planLastChecked("weekly", addDays(date, -1));
    if (!lastWeek || lastWeek <= addDays(date, -7) || planChecked(date, "weekly")) {
      const notes = allPuzzleNotes().filter((n) => n.date > addDays(date, -7) && n.date <= date);
      html += task("weekly", false, "Разбор недели", "20 мин",
        `Перечитай конспекты недели${notes.length ? ": " + notes.map((n) => `<button class="link-btn" onclick="openPuzzleNote('${n.id}')">${escapeHtml(n.title)}</button>`).join(" · ") : " в Нотатнике"}. Пройди «Повторить правила» — там правила из твоих ошибок. Обнови приложение: закладка «Мой английский» на puzzle-english.com или скажи Claude «обнови пазл».`,
        `<button class="small-btn" onclick="startPractice('rules')">${ico("ruler-2")} Повторить правила</button>`);
      const lastMonth = planLastChecked("monthcheck", addDays(date, -1));
      if (!lastMonth || lastMonth <= addDays(date, -28) || planChecked(date, "monthcheck")) {
        const from = addDays(date, -40), to = addDays(date, -25);
        const old = Object.entries(PUZZLE.done || {}).filter(([p, d]) => d >= from && d <= to && pzItem(p) && ["grammar", "lesson"].includes(pzItem(p).type)).slice(0, 3);
        html += task("monthcheck", false, "Проверка месяца", "20 мин",
          old.length ? `Пройди заново уроки месячной давности: ${old.map(([p]) => `<a href="${pzHref(p)}" target="_blank" rel="noopener">${escapeHtml(pzItem(p).title)}</a>`).join(" · ")}` : "Пройди заново 2–3 урока грамматики Puzzle, которые проходила месяц назад, — сразу видно, что держится.", "");
      }
      html += `<label class="plan-note"><span>3 вещи, которые до сих пор путаешь</span>
        <textarea rows="3" placeholder="Например: didn't use to / never used to" oninput="planNote('${date}', this.value)">${escapeHtml(PLAN.notes[date] || "")}</textarea></label>`;
    }
  }
  return `<h2 class="section-title plan-day-title">${fmtDay(date, true)}${isToday ? " · сегодня" : ""}</h2>
    <div class="plan-switch" role="group" aria-label="Тип дня">
      <button class="filter-chip${off ? "" : " active"}" onclick="planSetDay('${date}', 'work')">Рабочий день · 2 × 20 мин</button>
      <button class="filter-chip${off ? " active" : ""}" onclick="planSetDay('${date}', 'off')">Выходной · лекция</button>
    </div>
    <div class="plan-tasks">${html}</div>`;
}
