package com.englishtracker.pvp;

import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class ExecutorMatchScheduler implements MatchScheduler {
    private static final Logger log = LoggerFactory.getLogger(ExecutorMatchScheduler.class);
    private final ScheduledThreadPoolExecutor executor = new ScheduledThreadPoolExecutor(2, r -> {
        Thread t = new Thread(r, "pvp-scheduler");
        t.setDaemon(true);
        return t;
    });

    public ExecutorMatchScheduler() {
        executor.setRemoveOnCancelPolicy(true);
    }

    @Override
    public Cancellable every(long periodMs, Runnable task) {
        ScheduledFuture<?> f = executor.scheduleAtFixedRate(guard(task), periodMs, periodMs, TimeUnit.MILLISECONDS);
        return () -> f.cancel(false);
    }

    @Override
    public Cancellable after(long delayMs, Runnable task) {
        ScheduledFuture<?> f = executor.schedule(guard(task), delayMs, TimeUnit.MILLISECONDS);
        return () -> f.cancel(false);
    }

    public void shutdown() {
        executor.shutdownNow();
    }

    /** A thrown exception would silently stop a periodic task, so log it and carry on. */
    private static Runnable guard(Runnable task) {
        return () -> {
            try {
                task.run();
            } catch (RuntimeException e) {
                log.error("PvP scheduled task failed", e);
            }
        };
    }
}
