/* Сборщик для закладки «Мой английский».
   Закладка — короткий загрузчик, который подключает этот файл на
   puzzle-english.com. Он собирает свежие слова, ошибки и ключевые фразы и открывает
   приложение с данными в «хвосте» адреса (#import=…). Обновления этого файла
   доходят до закладки сами — переставлять её не нужно. */
function enappCollector(APP) {
  (async () => {
    const note = (t) => {
      let d = document.getElementById("enapp-note");
      if (!d) {
        d = document.createElement("div");
        d.id = "enapp-note";
        d.style.cssText = "position:fixed;z-index:2147483647;left:50%;top:16px;transform:translateX(-50%);background:#221C14;color:#FBF7EF;padding:12px 16px;border-radius:12px;font:15px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:90vw";
        document.body.appendChild(d);
      }
      d.textContent = t;
    };
    try {
      let payload;
      if (/(^|\.)puzzle-english\.com$/.test(location.hostname)) {
        note("Собираю слова из «Моего словаря» Puzzle English…");
        const out = [];
        const parse = (doc) => {
          for (const head of doc.querySelectorAll(".puzzle-card__head")) {
            const card = head.closest(".box-to-delete") || head.parentElement.parentElement;
            const t = (s) => ((card.querySelector(s) || {}).textContent || "").replace(/\s+/g, " ").trim();
            out.push([t(".puzzle-card__eng-word"), t(".puzzle-card__rus-word"), t(".puzzle-card__accents-text-transcription")]);
          }
        };
        const page = async (n) => new DOMParser().parseFromString(await fetch("/dictionary?view=cards&item=word&noredirect&page=" + n, { credentials: "include" }).then((r) => r.text()), "text/html");
        const first = await page(1);
        const pages = Math.max(1, ...[...first.querySelectorAll("a")].map((a) => { try { return +new URL(a.href).searchParams.get("page") || 0; } catch (e) { return 0; } }));
        parse(first);
        for (let n = 2; n <= pages; n++) parse(await page(n));
        // «История» Puzzle: что пройдено за последние 4 дня, и материалы для конспекта
        note("Смотрю, что ты прошла, и собираю материалы для конспекта…");
        const since = Date.now() / 1000 - 4 * 86400;
        const hist = await fetch("/api2/userLK/getHistory?offset=0", { credentials: "include" }).then((r) => r.json()).catch(() => ({}));
        const recent = ((hist.response && hist.response.historyItems) || [])
          .filter((h) => h.user_activity_date > since && /^(post|translate|dialogs|syncpodcast|book|writing)$/.test(h.post_type) && h.permalink)
          .slice(0, 10);
        const html = (p) => fetch(p, { credentials: "include" }).then((r) => r.text());
        const jsonAfter = (src, key) => {
          const k = src.indexOf(key);
          if (k < 0) return null;
          const st = src.indexOf("[", k);
          let dep = 0, e = st;
          for (; e < src.length; e++) { if (src[e] === "[") dep++; else if (src[e] === "]" && !--dep) break; }
          try { return JSON.parse(src.slice(st, e + 1)); } catch (x) { return null; }
        };
        const items = await Promise.all(recent.map(async (h) => {
          const path = h.permalink.replace(/^https?:\/\/puzzle-english\.com/, "").replace(/\/work$/, "");
          const it = { p: path, t: h.post_title || h.name_ru || "", ty: h.post_type, v: +h.value || 0, ts: h.user_activity_date };
          try {
            if (h.post_type === "post") {
              const subs = jsonAfter(await html(path), "var SUBTITLES");
              if (subs) it.c = subs.slice(0, 90).map((s) => [s.en, s.ru === s.en ? "" : s.ru]);
            } else if (h.post_type === "translate") {
              const d = new DOMParser().parseFromString(await html(path), "text/html");
              it.x = ((d.querySelector(".b-exersises__text") || {}).textContent || "").replace(/\s+/g, " ").trim().slice(0, 1500);
            } else if (h.post_type === "dialogs") {
              const j = await fetch("/api2/dialogs/dialog?title=" + path.split("/").pop(), { credentials: "include" }).then((r) => r.json());
              it.c = (j.phrases || []).map((p) => [p.text, p.translation]);
            } else if (h.post_type === "writing") {
              const src = await html(path);
              const k = src.indexOf("Текст задания на перевод");
              if (k > 0) it.x = src.slice(k, k + 12000).replace(/<br\s*\/?>|<\/(p|div|li)>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ")
                .replace(/\s+/g, " ").replace(/^Текст задания на перевод:?\s*/, "").split(/ Категория:| Начать| Ваш перевод/)[0].trim().slice(0, 1500);
            } else if (h.post_type === "syncpodcast") {
              const slug = path.split("/").pop();
              const par = jsonAfter(await html("/podcast/" + slug), "App.podcast.paragraphs") || [];
              it.c = par.flatMap((pp) => pp.sentences || []).slice(0, 70).map((s) => [
                (s.pieces || []).flatMap((pc) => pc.tokens || []).map((tk) => tk.text + (tk.after || "")).join("").trim(), s.translation || "",
              ]);
            }
          } catch (e) {}
          return it;
        }));
        payload = { src: "puzzle", at: Date.now(), words: out.filter((w) => w[0]), items };
      } else {
        alert("Открой puzzle-english.com и нажми закладку там.");
        return;
      }
      note("Отправляю в «Мой английский»…");
      const gz = await new Response(new Blob([new TextEncoder().encode(JSON.stringify(payload))]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
      const bytes = new Uint8Array(gz);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      location.href = APP + "#import=" + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    } catch (e) {
      note("Не получилось: " + e.message);
    }
  })();
}

enappCollector((document.currentScript && document.currentScript.src || "https://ketrinprisyazna-eng.github.io/english-words/collector.js").replace(/collector\.js.*$/, ""));
