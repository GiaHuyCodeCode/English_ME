package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.dto.TrackingAndVocabDtos.*;
import com.englishtracker.entity.AssignmentEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.SubmissionEntity;
import com.englishtracker.entity.VocabCardEntity;
import com.englishtracker.entity.VocabProgressEntity;
import com.englishtracker.repository.AssignmentRepository;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.SubmissionRepository;
import com.englishtracker.repository.VocabCardRepository;
import com.englishtracker.repository.VocabProgressRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class VocabularyService {
    public static final int[] STAGE_INTERVALS = {1, 3, 7, 14, 30};

    private final VocabCardRepository vocabCardRepository;
    private final VocabProgressRepository vocabProgressRepository;
    private final StudentRepository studentRepository;
    private final SubmissionRepository submissionRepository;
    private final AssignmentRepository assignmentRepository;

    public VocabularyService(
            VocabCardRepository vocabCardRepository,
            VocabProgressRepository vocabProgressRepository,
            StudentRepository studentRepository,
            SubmissionRepository submissionRepository,
            AssignmentRepository assignmentRepository
    ) {
        this.vocabCardRepository = vocabCardRepository;
        this.vocabProgressRepository = vocabProgressRepository;
        this.studentRepository = studentRepository;
        this.submissionRepository = submissionRepository;
        this.assignmentRepository = assignmentRepository;
    }

    public List<VocabCardDto> listCards(String search) {
        List<VocabCardEntity> all = vocabCardRepository.findAllByOrderByCreatedAtAsc();
        if (search == null || search.isBlank()) {
            return all.stream().map(this::toCardDto).toList();
        }
        String q = search.trim().toLowerCase();
        return all.stream()
                .filter(c -> c.getWord().toLowerCase().contains(q)
                        || c.getMeaning().toLowerCase().contains(q))
                .map(this::toCardDto)
                .toList();
    }

    @Transactional
    public void deleteCard(UUID cardId) {
        if (cardId == null) return;
        vocabCardRepository.findById(cardId).ifPresent(vocabCardRepository::delete);
    }

    @Transactional
    public List<VocabCardDto> syncVocabList(List<VocabCardDto> cards) {
        if (cards == null) return listCards(null);
        for (VocabCardDto dto : cards) {
            if (dto == null || dto.word() == null) continue;
            String word = dto.word().trim();
            if (word.isEmpty() || word.contains(",")) continue;
            upsertCard(word, dto.phonetic(), dto.synonyms(), dto.meaning(), dto.example(), dto.audioUrl(), dto.createdAt());
        }
        return listCards(null);
    }

    @Transactional
    public void upsertCardsFromMaps(List<Map<String, Object>> cardMaps, Instant fallbackCreatedAt) {
        if (cardMaps == null || cardMaps.isEmpty()) return;
        for (Map<String, Object> m : cardMaps) {
            if (m == null) continue;
            Object rawWord = m.get("word");
            if (rawWord == null) continue;
            String word = String.valueOf(rawWord).trim();
            if (word.isEmpty() || word.contains(",")) continue;

            String phonetic = m.get("phonetic") != null ? String.valueOf(m.get("phonetic")) : null;
            String meaning = m.get("meaning") != null ? String.valueOf(m.get("meaning")) : "";
            String example = m.get("example") != null ? String.valueOf(m.get("example")) : "";
            String audioUrl = m.get("audioUrl") != null ? String.valueOf(m.get("audioUrl")) : null;
            List<String> synonyms = extractStringList(m.get("synonyms"));
            Instant created = m.get("createdAt") != null
                    ? DateTimeUtils.parseCustomDate(String.valueOf(m.get("createdAt")))
                    : fallbackCreatedAt;
            upsertCard(word, phonetic, synonyms, meaning, example, audioUrl, created);
        }
    }

    @Transactional
    public VocabCardEntity upsertCard(
            String word,
            String phonetic,
            List<String> synonyms,
            String meaning,
            String example,
            String audioUrl,
            Instant createdAt
    ) {
        String cleanWord = word.trim();
        VocabCardEntity entity = vocabCardRepository.findByWordIgnoreCase(cleanWord).orElseGet(VocabCardEntity::new);
        entity.setWord(cleanWord);
        if (phonetic != null && !phonetic.isBlank()) entity.setPhonetic(phonetic.trim());
        if (synonyms != null && !synonyms.isEmpty()) entity.setSynonyms(synonyms);
        if (meaning != null && !meaning.isBlank()) entity.setMeaning(meaning);
        if (example != null && !example.isBlank()) entity.setExample(example);
        if (audioUrl != null && !audioUrl.isBlank()) entity.setAudioUrl(audioUrl);
        if (entity.getId() == null && createdAt != null) entity.setCreatedAt(createdAt);
        return vocabCardRepository.save(entity);
    }

    public List<VocabProgressDto> listProgress(UUID studentId) {
        List<VocabProgressEntity> list = studentId != null
                ? vocabProgressRepository.findByStudentIdWithRefs(studentId)
                : vocabProgressRepository.findAllWithRefs();
        return list.stream().map(this::toProgressDto).toList();
    }

    @Transactional
    public VocabProgressDto reviewWord(UUID studentId, UUID wordId, String rating) {
        StudentEntity student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên."));
        VocabCardEntity card = vocabCardRepository.findById(wordId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy thẻ từ vựng."));

        VocabProgressEntity vp = vocabProgressRepository.findByStudentIdAndWordId(studentId, wordId)
                .orElseGet(() -> {
                    VocabProgressEntity created = new VocabProgressEntity();
                    created.setStudent(student);
                    created.setWord(card);
                    created.setStage((short) 0);
                    created.setIntervalDays(0);
                    created.setRepetitions(0);
                    return created;
                });

        String normRating = rating != null ? rating.trim().toLowerCase() : "good";
        int prevStage = vp.getStage();
        int nextStage;
        int nextReps = vp.getRepetitions();

        switch (normRating) {
            case "again" -> {
                nextStage = 1;
                nextReps = 0;
            }
            case "hard" -> {
                nextStage = Math.max(1, prevStage);
                nextReps++;
            }
            case "easy" -> {
                nextStage = Math.min(5, prevStage + 2);
                nextReps++;
            }
            default -> {
                nextStage = Math.min(5, prevStage + 1);
                nextReps++;
            }
        }

        int interval = STAGE_INTERVALS[Math.max(0, Math.min(4, nextStage - 1))];
        Instant now = Instant.now();
        vp.setStage((short) nextStage);
        vp.setIntervalDays(interval);
        vp.setRepetitions(nextReps);
        vp.setLastReviewed(now);
        vp.setNextReviewDate(now.plus(interval, ChronoUnit.DAYS));
        vp = vocabProgressRepository.save(vp);
        return toProgressDto(vp);
    }

    @Transactional
    public Map<String, Integer> importExternal(UUID studentId, ImportExternalVocabRequest req) {
        StudentEntity student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên."));

        int stage = req.stage() != null ? Math.max(1, Math.min(5, req.stage())) : 1;
        int reps = req.repetitions() != null ? Math.max(0, req.repetitions()) : stage;
        int interval = STAGE_INTERVALS[stage - 1];
        Instant createdAt = DateTimeUtils.parseCustomDate(req.creationDate());
        Instant nextReview = createdAt.plus(interval, ChronoUnit.DAYS);

        int importedCards = 0;
        int updatedProgress = 0;
        if (req.cards() != null) {
            for (VocabCardDto c : req.cards()) {
                if (c == null || c.word() == null || c.word().isBlank() || c.word().contains(",")) continue;
                VocabCardEntity card = upsertCard(c.word(), c.phonetic(), c.synonyms(), c.meaning(), c.example(), c.audioUrl(), createdAt);
                importedCards++;

                VocabProgressEntity vp = vocabProgressRepository.findByStudentIdAndWordId(studentId, card.getId())
                        .orElseGet(() -> {
                            VocabProgressEntity created = new VocabProgressEntity();
                            created.setStudent(student);
                            created.setWord(card);
                            return created;
                        });
                vp.setStage((short) stage);
                vp.setIntervalDays(interval);
                vp.setRepetitions(reps);
                vp.setLastReviewed(createdAt);
                vp.setNextReviewDate(nextReview);
                vocabProgressRepository.save(vp);
                updatedProgress++;
            }
        }
        return Map.of("importedCardsCount", importedCards, "updatedProgressCount", updatedProgress);
    }

    @Transactional
    public int recalculateForStudent(UUID studentId) {
        StudentEntity student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên."));

        List<VocabProgressEntity> existing = vocabProgressRepository.findByStudentIdWithRefs(studentId);
        vocabProgressRepository.deleteAll(existing);

        List<SubmissionEntity> subs = submissionRepository.findByStudentIdWithRefs(studentId).stream()
                .filter(s -> {
                    String t = s.getAssignment().getType();
                    return "vocabulary".equals(t) || "repetition".equals(t);
                })
                .sorted(Comparator.comparing(SubmissionEntity::getSubmittedAt))
                .toList();

        Map<UUID, VocabProgressEntity> map = new LinkedHashMap<>();
        for (SubmissionEntity sub : subs) {
            List<Map<String, Object>> answers = sub.getVocabAnswers();
            if (answers == null) continue;
            for (Map<String, Object> ans : answers) {
                Object wObj = ans.get("word");
                if (wObj == null) continue;
                String word = String.valueOf(wObj).trim();
                if (word.isEmpty() || word.contains(",")) continue;
                Optional<VocabCardEntity> cardOpt = vocabCardRepository.findByWordIgnoreCase(word);
                if (cardOpt.isEmpty()) continue;
                VocabCardEntity card = cardOpt.get();
                boolean correct = Boolean.TRUE.equals(ans.get("isCorrect"));

                VocabProgressEntity vp = map.computeIfAbsent(card.getId(), k -> {
                    VocabProgressEntity p = new VocabProgressEntity();
                    p.setStudent(student);
                    p.setWord(card);
                    p.setStage((short) 0);
                    p.setIntervalDays(0);
                    p.setRepetitions(0);
                    return p;
                });

                int nextStage = correct ? Math.min(5, vp.getStage() + 1) : 1;
                int interval = STAGE_INTERVALS[nextStage - 1];
                vp.setStage((short) nextStage);
                vp.setIntervalDays(interval);
                vp.setRepetitions(correct ? vp.getRepetitions() + 1 : 0);
                vp.setLastReviewed(sub.getSubmittedAt());
                vp.setNextReviewDate(sub.getSubmittedAt().plus(interval, ChronoUnit.DAYS));
            }
        }

        // Seed stage 0 for vocabulary assignment cards not yet reviewed
        for (AssignmentEntity a : assignmentRepository.findByTypeOrderByCreatedAtDesc("vocabulary")) {
            if (a.getVocabCards() == null) continue;
            for (Map<String, Object> m : a.getVocabCards()) {
                Object wObj = m.get("word");
                if (wObj == null) continue;
                vocabCardRepository.findByWordIgnoreCase(String.valueOf(wObj).trim()).ifPresent(card -> {
                    map.computeIfAbsent(card.getId(), k -> {
                        VocabProgressEntity p = new VocabProgressEntity();
                        p.setStudent(student);
                        p.setWord(card);
                        p.setStage((short) 0);
                        p.setIntervalDays(0);
                        p.setRepetitions(0);
                        p.setNextReviewDate(Instant.now());
                        return p;
                    });
                });
            }
        }

        vocabProgressRepository.saveAll(map.values());
        return map.size();
    }

    @SuppressWarnings("unchecked")
    private List<String> extractStringList(Object raw) {
        if (raw instanceof List<?> list) {
            return list.stream().filter(Objects::nonNull).map(String::valueOf).toList();
        }
        return new ArrayList<>();
    }

    public VocabCardDto toCardDto(VocabCardEntity e) {
        return new VocabCardDto(
                e.getId(),
                e.getWord(),
                e.getPhonetic(),
                e.getSynonyms(),
                e.getMeaning(),
                e.getExample(),
                e.getAudioUrl(),
                e.getCreatedAt()
        );
    }

    public VocabProgressDto toProgressDto(VocabProgressEntity e) {
        return new VocabProgressDto(
                e.getId(),
                e.getStudent().getId(),
                e.getStudent().getName(),
                e.getWord().getId(),
                e.getWord().getWord(),
                e.getStage(),
                e.getIntervalDays(),
                e.getNextReviewDate(),
                e.getRepetitions(),
                e.getLastReviewed()
        );
    }
}
