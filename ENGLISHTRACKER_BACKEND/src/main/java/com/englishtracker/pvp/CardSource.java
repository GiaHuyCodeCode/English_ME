package com.englishtracker.pvp;

import java.util.List;

public interface CardSource {
    List<CardData> cardsFor(PvpSource source);
}
