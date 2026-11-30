export const axes = ["Listening", "Reading", "Writing", "Speaking", "Từ vựng & Ngữ pháp"];
export const milestones = ["Nhận biết", "Nắm nền tảng", "Vận dụng có dẫn chứng", "Vận dụng độc lập", "Vận dụng linh hoạt"];
export const baseline = [2, 2, 1, null, 2];
const startingSkills = [3, 2, 2, null, 3];
export const practiceXP = 40;
export const practiceGoal = 2;

export const floors = [
  { name: "Thư viện Nền Tảng", skill: "Reading", requirement: "Bắt đầu từ tầng này. Đạt 2/3 câu luyện và được giáo viên xác nhận Reading mốc 3 để mở tầng 02." },
  { name: "Phòng Vọng Âm", skill: "Listening", requirement: "Vượt cả bài luyện và bài đánh giá Reading của tầng 01." },
  { name: "Đài Quan Sát", skill: "Writing", requirement: "Đạt thử thách Listening bắt buộc của tầng 02. Thử thách này sẽ có ở bản sau." },
];

export const practice = {
  title: "Tìm ý qua cách diễn đạt lại",
  lead: "Đọc đoạn văn rồi chọn câu giữ đúng ý, kể cả khi cách diễn đạt thay đổi.",
  passageTitle: "A Library on Wheels",
  passage: "Every Saturday morning, a small van visits the villages around Brookfield. It carries books for people who live far from a public library. Readers can keep a book for two weeks, and returning it is free. In winter, the van stops at the village hall instead of the market square so that visitors can wait indoors.",
  questions: [
    { prompt: "Who is the mobile library designed to help?", choices: ["People who work at the Saturday market", "People without a library near their home", "People who want to buy new books"], answer: 1, note: "“Live far from a public library” nghĩa là không có thư viện gần nhà." },
    { prompt: "How long can readers borrow a book?", choices: ["For fourteen days", "Until the next morning", "Throughout the winter"], answer: 0, note: "“Two weeks” tương đương với 14 ngày." },
    { prompt: "Why does the van change its winter stop?", choices: ["To avoid selling books outdoors", "To visit a different village", "To give readers a place to wait inside"], answer: 2, note: "“Wait indoors” và “wait inside” cùng chỉ việc chờ trong nhà." },
  ],
};

export const assessment = {
  title: "Giải thích bằng dẫn chứng",
  lead: "Đọc văn bản mới và trả lời bằng tiếng Anh. Bạn có thể diễn đạt lại dẫn chứng bằng lời của mình.",
  passageTitle: "The Quiet Hour",
  passage: "The Oak Lane Library used to offer language classes in its main reading room on Wednesday evenings. Some visitors told the staff that they could not concentrate during the lessons. The library moved the classes to a room upstairs. It also set aside the hour before closing for silent reading. A month later, evening visits had increased, although the opening hours had stayed the same.",
  prompt: "Why did the library move the language classes upstairs? Support your answer with one detail from the text.",
};

export const initialProgress = () => ({
  draft: { practice: {}, assessment: "" },
  practiced: false,
  results: { practice: null, assessment: null },
  seenUnlock: false,
});

export function loadProgress(stored) {
  try {
    const saved = JSON.parse(stored);
    if (saved?.version === 1 && saved.progress?.draft && saved.progress?.results) return saved.progress;
  } catch {
    // An invalid saved record falls back to the default demo.
  }
  return initialProgress();
}

export function nextChallenge(progress) {
  if (!progress.practiced) return "practice";
  return isUnlocked(progress) ? null : "assessment";
}

export const isUnlocked = (progress) => progress.practiced && progress.results.assessment?.status === "pass";
export const totalXP = (progress) => progress.practiced ? practiceXP : 0;

export function currentSkills(progress) {
  const reading = progress.results.assessment?.milestone;
  return startingSkills.map((value, index) => index === 1 && reading ? reading : value);
}

export function submitPractice(progress) {
  const answers = progress.draft.practice;
  if (!practice.questions.every((question, index) => Object.hasOwn(answers, index) && question.choices[answers[index]])) return progress;
  const score = practice.questions.filter((question, index) => answers[index] === question.answer).length;
  const passed = score >= practiceGoal;
  return {
    ...progress,
    practiced: progress.practiced || passed,
    draft: { ...progress.draft, practice: {} },
    results: { ...progress.results, practice: {
      status: passed ? "pass" : "revise", score, answers, xp: passed && !progress.practiced ? practiceXP : 0,
    } },
  };
}

export function submitAssessment(progress) {
  const answer = progress.draft.assessment.trim();
  const previous = progress.results.assessment;
  if (!progress.practiced || !answer || previous?.status === "pending" || previous?.status === "pass") return progress;
  return {
    ...progress,
    draft: { ...progress.draft, assessment: "" },
    results: { ...progress.results, assessment: { status: "pending", answer, milestone: previous?.milestone } },
  };
}

export function gradeAssessment(progress, passed) {
  const submission = progress.results.assessment;
  if (submission?.status !== "pending") return progress;
  return { ...progress, results: { ...progress.results, assessment: {
    ...submission,
    status: passed ? "pass" : "revise",
    milestone: passed ? 3 : 2,
    feedback: passed
      ? "Bài đáp ứng hai tiêu chí: giải thích đúng lý do và đưa được một chi tiết phù hợp từ đoạn văn."
      : "Bài cần nêu rõ vì sao lớp học được chuyển lên tầng trên và dùng chi tiết về việc khách khó tập trung để hỗ trợ câu trả lời.",
  } } };
}
