package com.englishtracker.service.gacha;

import com.englishtracker.common.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class HeroGateService {
    public record HeroGateStatus(int heroCount, int starterLeft, boolean gateRequired) {}

    private final JdbcTemplate jdbc;

    public HeroGateService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public HeroGateStatus statusFor(UUID studentId) {
        if (studentId == null) {
            return new HeroGateStatus(0, 4, true);
        }
        Integer heroCount = jdbc.queryForObject(
                "SELECT count(*) FROM hero_cards WHERE student_id = ?",
                Integer.class,
                studentId
        );
        Integer starterLeft = jdbc.queryForObject(
                "SELECT COALESCE((SELECT starter_left FROM gacha_state WHERE student_id = ?), 4)",
                Integer.class,
                studentId
        );
        int heroes = heroCount == null ? 0 : heroCount;
        int left = starterLeft == null ? 4 : starterLeft;
        boolean gateRequired = heroes == 0 || left > 0;
        return new HeroGateStatus(heroes, left, gateRequired);
    }

    public void requireUnlocked(UUID studentId) {
        if (statusFor(studentId).gateRequired()) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "HERO_REQUIRED",
                    "Bạn cần mở hết 4 rương khởi đầu tại Túi Mê trước khi bắt đầu làm bài."
            );
        }
    }
}
