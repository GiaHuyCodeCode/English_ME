package com.englishtracker.pvp;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Random;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Wires the PvP pieces; everything keeps its state in memory. */
@Configuration
public class PvpBeans {
    @Bean
    public RoomRegistry roomRegistry() {
        return new InMemoryRoomRegistry();
    }

    @Bean(destroyMethod = "shutdown")
    public ExecutorMatchScheduler matchScheduler() {
        return new ExecutorMatchScheduler();
    }

    @Bean
    public RoomService roomService(RoomRegistry registry, CardSource cards, ExecutorMatchScheduler scheduler) {
        RoomService service = new RoomService(registry, cards, System::currentTimeMillis, new Random());
        scheduler.every(60_000, service::expireStale);
        return service;
    }

    @Bean
    public Matchmaker matchmaker(RoomService roomService) {
        return new Matchmaker(roomService, System::currentTimeMillis);
    }

    @Bean
    public PvpTicketService pvpTicketService() {
        return new PvpTicketService(System::currentTimeMillis);
    }

    @Bean
    public SessionRegistry sessionRegistry(ObjectMapper mapper) {
        return new SessionRegistry(mapper);
    }

    @Bean
    public MatchRunner matchRunner(RoomRegistry registry, RoomService roomService, CardSource cards,
                                   SessionRegistry sessions, ExecutorMatchScheduler scheduler, PvpRewardService rewards) {
        MatchRunner runner = new MatchRunner(registry, roomService, cards, sessions, scheduler,
                System::currentTimeMillis, rewards, new Random());
        runner.audition(new AuditionRunner(registry, cards, sessions, scheduler, System::currentTimeMillis, new Random(),
                runner::broadcastRoom));
        runner.racing(new RacingRunner(registry, cards, sessions, scheduler, System::currentTimeMillis, new Random(),
                runner::broadcastRoom));
        return runner;
    }

    @Bean
    public PvpMessageRouter pvpMessageRouter(MatchRunner runner, ObjectMapper mapper, SessionRegistry sessions) {
        return new PvpMessageRouter(runner, mapper, sessions);
    }

    @Bean
    public PvpHandshakeInterceptor pvpHandshakeInterceptor(PvpTicketService tickets) {
        return new PvpHandshakeInterceptor(tickets);
    }

    @Bean
    public PvpWebSocketHandler pvpWebSocketHandler(SessionRegistry sessions, MatchRunner runner, PvpMessageRouter router) {
        return new PvpWebSocketHandler(sessions, runner, router);
    }
}
