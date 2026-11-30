import {
  assessment, axes, baseline, currentSkills, floors, gradeAssessment, initialProgress,
  isUnlocked, loadProgress, milestones, nextChallenge, practice, practiceGoal, practiceXP,
  submitAssessment, submitPractice, totalXP,
} from "./model.mjs";
import { drawLearningRoom, drawSprite, drawTower } from "./tower-art.mjs";

const icons = {
  map: "M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2V6zm5-2v14m6-12v14",
  stats: "M12 3l9 6-3.5 11h-11L3 9l9-6zm0 0v9m9-3l-9 3 5.5 8m-11 0L12 12l-9-3",
  book: "M12 6v14m0-14C9 3 5 3 3 4v14c3-1 6 0 9 2 3-2 6-3 9-2V4c-2-1-6-1-9 2z",
  lock: "M6 10h12v10H6zM8 10V7a4 4 0 018 0v3m-4 4v2",
  open: "M6 10h12v10H6zM8 10V7a4 4 0 017-3m-3 10v2",
  pin: "M12 21s6-5 6-11a6 6 0 00-12 0c0 6 6 11 6 11zm0-13v4m-2-2h4",
  check: "M5 12l4 4L19 6",
  star: "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2z",
  clock: "M12 22a10 10 0 100-20 10 10 0 000 20zm0-15v5l3 2",
  pen: "M5 16l-1 4 4-1L20 7l-3-3L5 16zm9-9l3 3",
  flask: "M9 3h6m-5 0v7l-5 8a2 2 0 002 3h10a2 2 0 002-3l-5-8V3m-6 12h8",
  back: "M14 6l-6 6 6 6",
  info: "M12 22a10 10 0 100-20 10 10 0 000 20zm0-11v6m0-10v1",
};

const icon = (name, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const crest = `<svg width="24" height="24" viewBox="0 0 20 20" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M6 3h2v2h1V3h2v2h1V3h2v4h-1v8h2v2H5v-2h2V7H6zm3 6v2h2V9z"/><path d="M2 6h1V5h1v1h1v1H4v1H3V7H2zm13 4h1V9h1v1h1v1h-1v1h-1v-1h-1z" opacity=".65"/></svg>`;
const escapeText = (text) => text.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const storageKey = "me-english:thap-ielts:v1";
const main = document.querySelector("#main");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
let progress = initialProgress();
let storageAvailable = true;
let selectedFloor;

try {
  progress = loadProgress(localStorage.getItem(storageKey));
} catch {
  storageAvailable = false;
  showStorageStatus();
}

function showStorageStatus() {
  const status = document.querySelector("#storage-status");
  status.textContent = storageAvailable ? "Tiến độ lưu trên trình duyệt này" : "Trình duyệt không lưu được tiến độ";
  status.setAttribute("role", "status");
}

function save(next) {
  progress = next;
  if (!storageAvailable) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify({ version: 1, progress }));
  } catch {
    storageAvailable = false;
    showStorageStatus();
  }
}

function floorState(index) {
  const unlocked = isUnlocked(progress);
  if (index === (unlocked ? 1 : 0)) return { label: unlocked ? "Đã mở" : "Tầng hiện tại", className: "current", symbol: unlocked ? "open" : "pin" };
  if (index === 0) return { label: "Đã hoàn thành", className: "done", symbol: "check" };
  return { label: "Đang khóa", className: "locked", symbol: "lock" };
}

function floorButton(floor, index) {
  const state = floorState(index);
  return `<button class="floor-button ${state.className}" type="button" data-floor="${index}" aria-expanded="${selectedFloor === index}" aria-controls="floor-detail">
    <span class="floor-icon">${icon(state.symbol, 16)}</span>
    <span><span class="floor-number">TẦNG 0${index + 1} · ${floor.skill}</span>
    <strong>${floor.name}</strong><span class="floor-status">${state.label}</span></span>
  </button>`;
}

function radar(values) {
  const names = [
    [148, 17, "middle", "Listening"], [232, 72, "start", "Reading"],
    [199, 177, "start", "Writing"], [98, 177, "end", "Speaking"],
    [65, 69, "end", "Từ vựng &", "Ngữ pháp"],
  ];
  const point = (index, value) => {
    const angle = index * 2 * Math.PI / 5 - Math.PI / 2;
    return [148 + Math.cos(angle) * value * 16, 109 + Math.sin(angle) * value * 16];
  };
  const points = (values) => values.map((value, index) => point(index, value).join(",")).join(" ");
  function series(values, style) {
    return values.map((value, index) => {
      if (value === null) return "";
      const next = (index + 1) % values.length;
      const [x, y] = point(index, value);
      const [nx, ny] = point(next, values[next]);
      const segment = values[next] === null ? "" : `<line x1="${x}" y1="${y}" x2="${nx}" y2="${ny}"/>`;
      return `${segment}<circle cx="${x}" cy="${y}" r="${style === "baseline" ? 2 : 3}"/>`;
    }).join("");
  }
  return `<svg class="radar" viewBox="0 0 296 189" aria-hidden="true">
    <g class="radar-grid">
      ${[5, 4, 3, 2, 1].map((level) => `<polygon points="${points(Array(5).fill(level))}"/>`).join("")}
      ${axes.map((_, index) => {
        const [x, y] = point(index, 5);
        return `<line x1="148" y1="109" x2="${x}" y2="${y}"/>`;
      }).join("")}
    </g>
    <g class="radar-baseline">${series(baseline, "baseline")}</g>
    <g class="radar-current">${series(values, "current")}</g>
    ${names.map(([x, y, anchor, first, second]) => `<text x="${x}" y="${y}" text-anchor="${anchor}">${first}${second ? `<tspan x="${x}" dy="13">${second}</tspan>` : ""}</text>`).join("")}
  </svg>`;
}

function profile() {
  const values = currentSkills(progress);
  return `<aside id="profile" class="profile" aria-labelledby="profile-title">
    <div class="profile-heading"><span class="profile-heading-icon">${icon("stats", 17)}</span><h2 id="profile-title" tabindex="-1">Hồ sơ học viên</h2></div>
    <div class="identity">
      <div class="avatar"><canvas width="32" height="32" aria-hidden="true"></canvas></div>
      <div><strong>Minh Anh</strong><span>Học viên IELTS</span></div>
      <span class="xp" aria-label="${totalXP(progress)} điểm kinh nghiệm">${icon("star", 13)} <b>${totalXP(progress)} XP</b></span>
    </div>
    <div class="skills">
      <div class="skills-title"><h3>Chỉ số kỹ năng</h3><span>5 mốc nội bộ</span></div>
      ${radar(values)}
      <div class="chart-key"><span><i class="dashed"></i>Đầu vào</span><span><i></i>Hiện tại</span></div>
      <dl class="skill-table">${axes.map((axis, i) => `<div><dt>${axis}</dt><dd aria-label="Đầu vào ${baseline[i] ?? "chưa đo"}, hiện tại ${values[i] ?? "chưa đo"}">
        ${values[i] === null ? `<span class="unmeasured">Chưa đo</span>` : `<span class="measure">${baseline[i]}</span><span class="measure-divider" aria-hidden="true">›</span><strong class="measure now">${values[i]}</strong>`}
      </dd></div>`).join("")}</dl>
      <details class="milestones"><summary>Cách đọc 5 mốc kỹ năng</summary><ol>${milestones.map((name) => `<li>${name}</li>`).join("")}</ol><p>Thang minh họa dùng để theo dõi luyện tập trong lớp.</p></details>
    </div>
  </aside>`;
}

function nextTask() {
  const next = nextChallenge(progress);
  const pending = progress.results.assessment?.status === "pending";
  const hasDraft = next === "practice" ? Object.keys(progress.draft.practice).length : progress.draft.assessment.trim();
  const label = !next ? "Xem kết quả" : pending ? "Xem bài đã nộp" : "Tiếp tục thử thách";
  const action = !next || pending ? "ket-qua-danh-gia" : next === "practice" ? "luyen-tap" : "danh-gia";
  const title = !next ? "Đã mở Phòng Vọng Âm" : pending ? "Bài đánh giá đang chờ chấm" : (next === "practice" ? practice : assessment).title;
  const note = !next ? "Tầng 02 đã sáng đèn và mở cửa." : pending ? "Chờ nhận xét" : hasDraft ? "Đang làm · Đã lưu bản nháp" : next === "practice" ? "Bài luyện Reading · 3 câu" : "Bài đánh giá Reading · 1 câu tự luận";
  return `<div class="next-task"><span class="task-icon">${icon(!next ? "open" : pending ? "clock" : "book", 21)}</span>
    <div class="task-text"><strong>${title}</strong><span>${note}</span></div>
    <a class="button primary" href="#${action}">${label}</a>
  </div>`;
}

function updateFloorDetail() {
  const detail = document.querySelector("#floor-detail");
  if (selectedFloor === undefined) {
    detail.hidden = true;
    return;
  }
  detail.hidden = false;
  detail.innerHTML = `${icon("info", 16)}<p><strong>Điều kiện tầng 0${selectedFloor + 1}</strong> · ${floors[selectedFloor].requirement}</p>`;
}

function renderMap(route) {
  const unlocked = isUnlocked(progress);
  main.innerHTML = `<div class="intro">
    <p class="eyebrow"><span></span> HÀNH TRÌNH HỌC TẬP</p>
    <h1 tabindex="-1">Tháp IELTS</h1>
    <p>Vượt thử thách tiếng Anh để thắp sáng từng tầng thư viện.</p>
  </div>
  <div class="dashboard ${route === "chi-so" ? "show-profile" : ""}">
    <section class="map-panel" aria-labelledby="map-title">
      <div class="map-heading"><div>${icon("map", 19)}<h2 id="map-title">Bản đồ tháp</h2></div><span>TẦNG 0${unlocked ? 2 : 1} <i>/</i> 03</span></div>
      <div class="scene">
        <canvas width="420" height="280" role="img" aria-label="Mặt cắt tháp thư viện ba tầng về đêm. ${unlocked ? "Tầng 02 sáng đèn, cửa đã mở và Minh Anh lên tầng 02." : "Tầng 01 đang sáng đèn, Minh Anh đứng trong thư viện."}"></canvas>
        <div class="floor-markers" aria-label="Các tầng thư viện">${[2, 1, 0].map((index) => floorButton(floors[index], index)).join("")}</div>
      </div>
      ${nextTask()}
      <div class="floor-list" aria-label="Lộ trình các tầng">${floors.map(floorButton).join("")}</div>
      <div id="floor-detail" class="floor-detail" role="region" aria-label="Điều kiện mở tầng" aria-live="polite"></div>
    </section>
    ${profile()}
  </div>`;
  updateFloorDetail();
  const avatar = main.querySelector(".avatar canvas");
  drawSprite(avatar.getContext("2d"), 6, 3);
  const announceArrival = () => {
    document.querySelector("#announcement").textContent = "Đã mở tầng 02. Đèn sáng, cửa mở và Minh Anh đã lên Phòng Vọng Âm.";
  };
  const firstArrival = unlocked && !progress.seenUnlock && route !== "chi-so";
  drawTower(main.querySelector(".scene canvas"), unlocked, firstArrival && !motion.matches, announceArrival);
  if (firstArrival) {
    save({ ...progress, seenUnlock: true });
    if (motion.matches) announceArrival();
  }
}

function lessonHeading(item, isPractice) {
  return `<a class="back" href="#hanh-trinh">${icon("back", 16)} Về bản đồ</a>
    <div class="lesson-intro">
      <div><p class="eyebrow"><span></span> TẦNG 01 · ${isPractice ? "TỦ CHÌA KHÓA" : "BÀN BIÊN TẬP"}</p>
        <h1 tabindex="-1">${item.title}</h1><p>${item.lead}</p></div>
      <canvas class="room-preview" width="196" height="76" aria-hidden="true"></canvas>
    </div>`;
}

function renderLesson(isPractice) {
  const item = isPractice ? practice : assessment;
  const draft = isPractice ? progress.draft.practice : progress.draft.assessment;
  main.innerHTML = `<div class="lesson">
    ${lessonHeading(item, isPractice)}
    <div class="study">
      <div class="study-source">
        <section class="paper passage"><p class="small-label">${icon("book", 17)} VĂN BẢN ĐỌC</p>
          <h2 lang="en">${item.passageTitle}</h2><p class="passage-text" lang="en">${item.passage}</p></section>
        <aside class="paper criteria"><h2>Tiêu chí đạt</h2>
          <p><strong>Kỹ năng</strong> · Reading</p>
          ${isPractice ? `<p>Trả lời đúng ít nhất ${practiceGoal}/${practice.questions.length} câu. Lần đầu đạt nhận ${practiceXP} XP.</p>` : `<ul><li>Nêu đúng lý do lớp học được chuyển lên tầng trên.</li><li>Dùng một chi tiết phù hợp từ văn bản.</li></ul><p>Giáo viên xác nhận mốc 3 khi đáp ứng cả hai tiêu chí.</p>`}
        </aside>
      </div>
      <form id="exercise" class="paper questions" data-type="${isPractice ? "practice" : "assessment"}">
        <h2>${isPractice ? "Câu hỏi" : "Câu trả lời của bạn"}</h2>
        ${isPractice ? practice.questions.map((question, index) => `<fieldset lang="en">
          <legend><span>${index + 1}</span> ${question.prompt}</legend>
          ${question.choices.map((choice, option) => `<label class="choice"><input type="radio" name="q${index}" value="${option}" required ${draft[index] === option ? "checked" : ""}><span class="choice-key" aria-hidden="true">${String.fromCharCode(65 + option)}</span><span>${choice}</span></label>`).join("")}
        </fieldset>`).join("") : `<label for="response" class="question-prompt" lang="en">${item.prompt}</label>
          <textarea id="response" name="response" lang="en" required maxlength="2000" rows="7" placeholder="Write your answer here…"></textarea>`}
        <div class="form-actions"><small id="draft-status" role="status">${(isPractice ? Object.keys(draft).length : draft.length) && storageAvailable ? "Đã lưu bản nháp" : ""}</small><button class="button primary" type="submit">Nộp bài</button></div>
      </form>
    </div></div>`;
  if (!isPractice) main.querySelector("#response").value = draft;
  drawLearningRoom(main.querySelector(".room-preview"), isPractice ? "multiple_choice" : "rewrite_vocab");
}

function renderResult(isPractice) {
  const item = isPractice ? practice : assessment;
  const result = progress.results[isPractice ? "practice" : "assessment"];
  const pending = result.status === "pending";
  const passed = result.status === "pass";
  const status = pending ? "Chờ nhận xét" : passed ? (isPractice ? "Đạt bài luyện" : "Đã vượt tầng 01") : "Cần sửa";
  const summary = isPractice ? `Bạn trả lời đúng ${result.score}/${practice.questions.length} câu. Tiêu chí đạt là ${practiceGoal}/${practice.questions.length} câu.`
    : pending ? "Bài đánh giá đã được nộp và đang chờ giáo viên chấm." : result.feedback;
  main.innerHTML = `<div class="result">
    <a class="back" href="#hanh-trinh">${icon("back", 16)} Về bản đồ</a>
    <article class="paper result-card">
      <div class="result-banner ${result.status}"><span class="result-icon">${icon(pending ? "clock" : passed ? "check" : "pen", 28)}</span>
        <p class="small-label">${item.title}</p><h1 tabindex="-1">${status}</h1><p>${summary}</p>
      </div>
      <div class="result-body">
        ${result.xp ? `<div class="result-reward">${icon("star")}<strong>+${result.xp} XP</strong><span>Mốc luyện Reading</span></div>` : ""}
        ${!isPractice && !pending ? `<div class="result-reward">${icon("stats")}<strong>Reading · Mốc ${result.milestone}</strong><span>${milestones[result.milestone - 1]}</span></div>` : ""}
        ${!isPractice && passed ? `<div class="result-reward">${icon("open")}<strong>Đã mở tầng 02</strong><span>Phòng Vọng Âm đã sáng đèn</span></div>` : ""}
        ${isPractice ? `<h2>Phản hồi từng câu</h2><ul class="feedback-list">${practice.questions.map((question, index) => {
          const correct = result.answers[index] === question.answer;
          return `<li><span class="${correct ? "right" : "retry"}">${icon(correct ? "check" : "pen", 15)} Câu ${index + 1} · ${correct ? "Đúng" : "Cần sửa"}</span><p>${question.note}</p><p lang="en"><strong>${question.choices[question.answer]}</strong></p></li>`;
        }).join("")}</ul>` : `<h2>Bài đã nộp</h2><blockquote lang="en">${escapeText(result.answer)}</blockquote>`}
        ${pending ? `<details class="teacher-demo"><summary>Chấm thử để xem kết quả minh họa</summary><p>Chọn một nhận xét mẫu của giáo viên.</p>
          <div class="demo-actions"><button class="button secondary" type="button" data-grade="revise">Trả bài cần sửa</button><button class="button secondary" type="button" data-grade="pass">Xác nhận đạt</button></div>
        </details>` : ""}
        <div class="result-actions">
          ${pending || (passed && !isPractice) ? `<a class="button primary" href="#hanh-trinh">${passed ? "Xem tầng vừa mở" : "Về bản đồ"}</a>`
            : passed ? `<a class="button secondary" href="#luyen-tap">Luyện lại</a><a class="button primary" href="#danh-gia">Làm bài đánh giá</a>`
            : `<a class="button primary" href="#${isPractice ? "luyen-tap" : "danh-gia"}" ${isPractice ? "" : "data-retry"}>Thử lại</a>`}
        </div>
      </div>
    </article></div>`;
}

function render(focus = false) {
  const requestedRoute = location.hash.slice(1);
  let route = requestedRoute;
  const result = progress.results.assessment?.status;
  if (route === "danh-gia" && (result === "pending" || result === "pass")) route = "ket-qua-danh-gia";
  if (route === "danh-gia" && !progress.practiced) route = "hanh-trinh";
  if (route === "ket-qua-danh-gia" && !result) route = "hanh-trinh";
  if (route === "ket-qua-luyen-tap" && !progress.results.practice) route = "hanh-trinh";
  if (route !== requestedRoute) history.replaceState(null, "", "#" + route);
  const onProfile = route === "chi-so";
  const onMap = route === "hanh-trinh" || !route || onProfile;
  document.querySelector("#topbar").innerHTML = `<div class="shell topbar-inner">
    <a class="brand" href="#hanh-trinh"><span class="brand-mark">${crest}</span><span>THÁP <b>IELTS</b></span></a>
    <nav aria-label="Điều hướng Tháp IELTS">
      <a href="#hanh-trinh" ${onMap && !onProfile ? 'aria-current="page"' : ""}>${icon("map", 17)} Hành trình</a>
      <a href="#chi-so" ${onProfile ? 'aria-current="page"' : ""}>${icon("stats", 17)} Chỉ số</a>
      <a href="/student/assignments">${icon("book", 17)} Bài tập lớp</a>
    </nav>
    <span class="demo-badge">${icon("flask", 15)} Dữ liệu minh họa</span>
  </div>`;
  if (route === "luyen-tap" || route === "danh-gia") renderLesson(route === "luyen-tap");
  else if (route === "ket-qua-luyen-tap" || route === "ket-qua-danh-gia") renderResult(route === "ket-qua-luyen-tap");
  else renderMap(route);
  if (focus) {
    window.scrollTo(0, 0);
    main.querySelector(onProfile ? "#profile-title" : "h1")?.focus({ preventScroll: true });
  }
}

main.addEventListener("input", (event) => {
  const input = event.target;
  if (input.name === "response") {
    input.setCustomValidity("");
    save({ ...progress, draft: { ...progress.draft, assessment: input.value } });
  } else if (input.type === "radio") {
    const index = Number(input.name.slice(1));
    save({ ...progress, draft: { ...progress.draft, practice: { ...progress.draft.practice, [index]: Number(input.value) } } });
  } else return;
  document.querySelector("#draft-status").textContent = storageAvailable ? "Đã lưu bản nháp" : "Bản nháp chỉ lưu đến khi bạn rời trang";
});

main.addEventListener("submit", (event) => {
  event.preventDefault();
  const isPractice = event.target.dataset.type === "practice";
  const answers = new FormData(event.target);
  if (!isPractice && !answers.get("response").trim()) {
    const input = event.target.elements.response;
    input.setCustomValidity("Hãy nhập câu trả lời trước khi nộp.");
    input.reportValidity();
    return;
  }
  const draft = isPractice
    ? { ...progress.draft, practice: Object.fromEntries([...answers].map(([name, value]) => [name.slice(1), Number(value)])) }
    : { ...progress.draft, assessment: answers.get("response") };
  const completedForm = { ...progress, draft };
  const next = isPractice ? submitPractice(completedForm) : submitAssessment(completedForm);
  if (next === completedForm) return;
  save(next);
  location.hash = isPractice ? "ket-qua-luyen-tap" : "ket-qua-danh-gia";
});

main.addEventListener("click", (event) => {
  const floor = event.target.closest("[data-floor]");
  if (floor) {
    const index = Number(floor.dataset.floor);
    selectedFloor = selectedFloor === index ? undefined : index;
    for (const button of main.querySelectorAll("[data-floor]")) {
      button.setAttribute("aria-expanded", String(Number(button.dataset.floor) === selectedFloor));
    }
    updateFloorDetail();
    if (selectedFloor !== undefined) {
      document.querySelector("#floor-detail").scrollIntoView({ block: "nearest", behavior: motion.matches ? "instant" : "smooth" });
    }
  }
  const grade = event.target.closest("[data-grade]");
  if (grade) {
    save(gradeAssessment(progress, grade.dataset.grade === "pass"));
    render(true);
  }
  if (event.target.closest("[data-retry]") && !progress.draft.assessment) {
    save({ ...progress, draft: { ...progress.draft, assessment: progress.results.assessment.answer } });
  }
});

document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
});
window.addEventListener("hashchange", () => { selectedFloor = undefined; render(true); });
window.addEventListener("storage", (event) => {
  if (event.key !== storageKey) return;
  progress = loadProgress(event.newValue);
  if (document.activeElement?.closest("#exercise")) return;
  render();
});
render();
