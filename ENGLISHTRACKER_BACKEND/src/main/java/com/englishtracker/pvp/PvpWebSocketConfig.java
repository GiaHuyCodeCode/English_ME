package com.englishtracker.pvp;

import java.util.Arrays;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
import org.springframework.web.socket.server.standard.ServletServerContainerFactoryBean;

@Configuration
@EnableWebSocket
public class PvpWebSocketConfig implements WebSocketConfigurer {
    private final PvpWebSocketHandler handler;
    private final PvpHandshakeInterceptor interceptor;
    private final String[] allowedOrigins;

    public PvpWebSocketConfig(PvpWebSocketHandler handler, PvpHandshakeInterceptor interceptor,
                              @Value("${app.cors.allowed-origins}") String origins) {
        this.handler = handler;
        this.interceptor = interceptor;
        this.allowedOrigins = Arrays.stream(origins.split(",")).map(String::trim).toArray(String[]::new);
    }

    /**
     * Any origin may open the socket: it arrives through the site's own address (a phone, a tunnel, a LAN ip), which the
     * list of CORS origins cannot predict. What protects it is the one-time ticket, which only a signed-in page can mint.
     */
    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(handler, "/ws/pvp").addInterceptors(interceptor).setAllowedOriginPatterns("*");
    }

    /** A frame is a few hundred bytes; refuse anything much larger. */
    @Bean
    public ServletServerContainerFactoryBean pvpWebSocketContainer() {
        ServletServerContainerFactoryBean c = new ServletServerContainerFactoryBean();
        c.setMaxTextMessageBufferSize(8 * 1024);
        return c;
    }
}
