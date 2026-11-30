import assert from "node:assert/strict";
import test from "node:test";
import {
  currentSkills, gradeAssessment, initialProgress, isUnlocked, loadProgress,
  nextChallenge, submitAssessment, submitPractice, totalXP,
} from "../../public/thap-ielts/model.mjs";

test("practice draft resumes and XP is awarded once without changing skills", () => {
  const initial = initialProgress();
  initial.draft.practice = { 0: 0, 1: 0 };
  const restored = loadProgress(JSON.stringify({ version: 1, progress: initial }));
  assert.deepEqual(restored.draft.practice, { 0: 0, 1: 0 });
  assert.equal(submitPractice(restored), restored);

  restored.draft.practice[2] = 0;
  const missed = submitPractice(restored);
  assert.equal(missed.results.practice.status, "revise");
  assert.equal(totalXP(missed), 0);
  assert.equal(nextChallenge(missed), "practice");

  missed.draft.practice = { 0: 1, 1: 0, 2: 0 };
  const passed = submitPractice(missed);
  assert.equal(passed.results.practice.xp, 40);
  assert.deepEqual(currentSkills(passed), currentSkills(initial));
  assert.equal(nextChallenge(passed), "assessment");
  assert.equal(isUnlocked(passed), false);

  passed.draft.practice = { 0: 1, 1: 0, 2: 2 };
  const repeated = submitPractice(passed);
  assert.equal(repeated.results.practice.xp, 0);
  assert.equal(totalXP(repeated), 40);
});

test("an assessment waits for review, can be returned and reopens on passing only", () => {
  const initial = initialProgress();
  initial.draft.assessment = "A draft";
  const restored = loadProgress(JSON.stringify({ version: 1, progress: initial }));
  assert.equal(restored.draft.assessment, "A draft");
  assert.equal(submitAssessment(restored), restored);
  restored.draft.practice = { 0: 1, 1: 0, 2: 2 };
  const practiced = submitPractice(restored);
  const pending = submitAssessment(practiced);
  assert.equal(pending.results.assessment.status, "pending");
  assert.equal(isUnlocked(pending), false);
  assert.deepEqual(currentSkills(pending), currentSkills(initial));
  assert.equal(submitAssessment(pending), pending);

  const returned = gradeAssessment(pending, false);
  assert.equal(returned.results.assessment.status, "revise");
  assert.equal(isUnlocked(returned), false);
  returned.draft.assessment = "Visitors said they could not concentrate during classes.";
  const passed = gradeAssessment(submitAssessment(returned), true);
  assert.equal(passed.results.assessment.status, "pass");
  assert.deepEqual(currentSkills(passed), [3, 3, 2, null, 3]);
  assert.equal(isUnlocked(passed), true);
  assert.equal(nextChallenge(passed), null);
  assert.equal(totalXP(passed), 40);
  assert.equal(gradeAssessment(passed, false), passed);
});
