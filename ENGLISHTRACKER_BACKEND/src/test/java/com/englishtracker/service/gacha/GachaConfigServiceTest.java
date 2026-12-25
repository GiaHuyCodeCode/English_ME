package com.englishtracker.service.gacha;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.service.gacha.GachaConfigService.GachaConfig;
import java.time.LocalDate;
import java.util.Set;
import org.junit.jupiter.api.Test;

class GachaConfigServiceTest {
    private final GachaCatalog catalog = new GachaCatalog();
    private final GachaConfigService service = new GachaConfigService(new InMemoryGachaStore(), catalog);

    @Test
    void defaultsToBilingualWithNoAnimeBags() {
        GachaConfig c = service.get();
        assertEquals("BI", c.factMode());
        assertTrue(c.animeEnabled().isEmpty());
        assertNull(c.weeklySchool());
    }

    @Test
    void updateRoundTrips() {
        service.update(new GachaConfig(Set.of("One Piece"), "EN", "ki", null));
        GachaConfig c = service.get();
        assertEquals("EN", c.factMode());
        assertEquals(Set.of("One Piece"), c.animeEnabled());
        assertEquals("ki", c.weeklySchool());
    }

    @Test
    void factModeOnlyAcceptsEnOrBi() {
        assertThrows(IllegalArgumentException.class, () -> service.update(new GachaConfig(Set.of(), "VI", null, null)));
    }

    @Test
    void rejectsUnknownWeeklySchoolOrAnime() {
        assertThrows(IllegalArgumentException.class, () -> service.update(new GachaConfig(Set.of(), "BI", "nope", null)));
        assertThrows(IllegalArgumentException.class, () -> service.update(new GachaConfig(Set.of("Nope"), "BI", null, null)));
    }

    @Test
    void autoRotationIsStableWithinAWeekAndChangesNextWeek() {
        LocalDate monday = LocalDate.of(2026, 3, 2);
        String first = service.currentWeeklySchool(monday);
        for (int i = 1; i < 7; i++) assertEquals(first, service.currentWeeklySchool(monday.plusDays(i)));
        assertNotEquals(first, service.currentWeeklySchool(monday.plusDays(7)));
        assertTrue(catalog.schools().contains(first));
    }

    @Test
    void pinnedSchoolBeatsRotation() {
        service.update(new GachaConfig(Set.of(), "BI", "ki", null));
        assertEquals("ki", service.currentWeeklySchool(LocalDate.of(2026, 3, 2)));
    }
}
