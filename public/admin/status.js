/*
 * Tells the editor what happens after "Save": the site is rebuilt by GitHub and appears a minute or
 * two later. Reads only the public list of builds, without the editor's token.
 */
(() => {
  const RUNS =
    "https://api.github.com/repos/SamandarMansurkhodjaev2713/baburism-site/actions/workflows/deploy.yml/runs?branch=main&per_page=1";
  // Anonymous requests are limited to 60 an hour, so an idle editor asks rarely.
  const HISTORY = "https://github.com/SamandarMansurkhodjaev2713/baburism-site/actions/workflows/deploy.yml";
  const IDLE = 300_000;
  const BUSY = 25_000;
  // A build starts a few seconds after the editor returns from a saved entry to the list.
  const AFTER_ENTRY = 8_000;
  const LIMITED = 900_000;
  const DONE_VISIBLE = 15_000;

  const box = document.createElement("div");
  box.className = "site-status";
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  status.hidden = true;
  const help = document.createElement("a");
  help.href = "help.html";
  help.target = "_blank";
  help.rel = "noopener";
  box.append(status, help);
  document.body.append(box);

  const showHelp = () => {
    const inside = location.hash.startsWith("#/");
    box.classList.toggle("is-inside", inside);
    help.textContent = inside ? "Инструкция" : "Как войти: пошаговая инструкция";
  };
  const isEntry = (url) => /#\/collections\/[^/]+\/(?:entries\/|new)/.test(url);
  addEventListener("hashchange", (event) => {
    showHelp();
    if (!inEditor()) {
      clearTimeout(timer);
      say("", "");
      return;
    }
    if (!inEditor(new URL(event.oldURL).hash)) void check();
    if (isEntry(event.oldURL) && !isEntry(event.newURL)) {
      clearTimeout(timer);
      timer = setTimeout(check, AFTER_ENTRY);
    }
  });
  showHelp();

  let wasBusy = false;
  let timer = 0;
  const say = (state, text, link) => {
    status.hidden = !state;
    status.dataset.state = state;
    status.textContent = text;
    if (link) {
      const anchor = document.createElement("a");
      anchor.href = link;
      anchor.target = "_blank";
      anchor.rel = "noopener";
      anchor.textContent = "Подробности";
      status.append(" ", anchor);
    }
  };

  const inEditor = (hash = location.hash) => hash.startsWith("#/") && !hash.startsWith("#/login");
  let checking = false;
  let retryAfter = 0;
  const unavailable = () => {
    say("unavailable", "Статус публикации временно недоступен.", HISTORY);
    setTimeout(() => status.dataset.state === "unavailable" && say("", ""), DONE_VISIBLE);
  };
  const check = async () => {
    if (checking || document.hidden || !inEditor()) return;
    if (Date.now() < retryAfter) {
      clearTimeout(timer);
      timer = setTimeout(check, retryAfter - Date.now());
      return;
    }
    checking = true;
    clearTimeout(timer);
    let next = IDLE;
    try {
      const response = await fetch(RUNS, { cache: "no-store", credentials: "omit" });
      if (!inEditor()) return;
      if (!response.ok) {
        const reset = Number(response.headers.get("x-ratelimit-reset")) * 1000;
        next = reset > Date.now() ? Math.min(reset - Date.now() + 5000, 3600000) : LIMITED;
        retryAfter = Date.now() + next;
        unavailable();
      } else {
        const run = (await response.json()).workflow_runs?.[0];
        if (run && run.status !== "completed") {
          wasBusy = true;
          next = BUSY;
          say("busy", "Сайт обновляется. Обычно это занимает 1–2 минуты.");
        } else if (run?.conclusion === "failure") {
          wasBusy = false;
          say(
            "failed",
            "Последнее изменение не попало на сайт, там осталась прежняя версия. Проверьте то, что сохраняли последним.",
            run.html_url,
          );
        } else if (wasBusy && run?.conclusion === "success") {
          wasBusy = false;
          say("done", "Готово, изменения на сайте.");
          setTimeout(() => status.dataset.state === "done" && say("", ""), DONE_VISIBLE);
        } else say("", "");
      }
    } catch {
      if (inEditor()) unavailable();
    } finally {
      checking = false;
    }
    timer = setTimeout(() => (document.hidden ? undefined : check()), next);
  };
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) check();
  });
  check();
})();
