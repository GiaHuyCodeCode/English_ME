package com.englishtracker.pvp;

public interface MatchScheduler {
    Cancellable every(long periodMs, Runnable task);

    Cancellable after(long delayMs, Runnable task);

    interface Cancellable {
        void cancel();
    }
}
