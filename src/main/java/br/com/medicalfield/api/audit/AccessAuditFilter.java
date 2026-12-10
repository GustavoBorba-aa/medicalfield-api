package br.com.medicalfield.api.audit;

import java.io.IOException;
import java.time.Instant;
import java.util.UUID;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Intercepta inclusive respostas 401/403 que não chegam aos Controllers.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class AccessAuditFilter extends OncePerRequestFilter {
    private final ApplicationEventPublisher events;

    public AccessAuditFilter(ApplicationEventPublisher e) {
        events = e;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws IOException, ServletException {
        Instant time = Instant.now();
        long started = System.nanoTime();
        boolean failed = false;
        try {
            chain.doFilter(req, res);
        } catch (IOException | ServletException | RuntimeException e) {
            failed = true;
            throw e;
        } finally {
            String uri = req.getRequestURI();
            if (uri.length() > 512) uri = uri.substring(0, 512);
            events.publishEvent(new AccessEvent(time, req.getRemoteAddr(), (UUID) req.getAttribute("professionalId"),
                    req.getMethod(), uri, failed ? 500 : res.getStatus(), (System.nanoTime() - started) / 1_000_000));
        }
    }
}
