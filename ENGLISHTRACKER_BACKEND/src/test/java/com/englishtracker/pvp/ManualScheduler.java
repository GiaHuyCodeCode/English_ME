package com.englishtracker.pvp;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

/** Test double: tasks run only when the test moves the shared clock forward. */
class ManualScheduler implements MatchScheduler {
    private static final class Task implements Cancellable {
        long due;
        final long period;
        final Runnable run;
        boolean cancelled;

        Task(long due, long period, Runnable run) {
            this.due = due;
            this.period = period;
            this.run = run;
        }

        @Override public void cancel() { cancelled = true; }
    }

    private final AtomicLong clock;
    private final List<Task> tasks = new ArrayList<>();

    ManualScheduler(AtomicLong clock) {
        this.clock = clock;
    }

    @Override
    public Cancellable every(long periodMs, Runnable task) {
        Task t = new Task(clock.get() + periodMs, periodMs, task);
        tasks.add(t);
        return t;
    }

    @Override
    public Cancellable after(long delayMs, Runnable task) {
        Task t = new Task(clock.get() + delayMs, 0, task);
        tasks.add(t);
        return t;
    }

    /** Runs everything due up to {@code target} in time order, then leaves the clock at {@code target}. */
    void runUntil(long target) {
        while (true) {
            tasks.removeIf(t -> t.cancelled);
            Task next = tasks.stream().filter(t -> t.due <= target).min(Comparator.comparingLong(t -> t.due)).orElse(null);
            if (next == null) break;
            clock.set(Math.max(clock.get(), next.due));
            if (next.period > 0) next.due += next.period; else tasks.remove(next);
            next.run.run();
        }
        clock.set(target);
    }
}
