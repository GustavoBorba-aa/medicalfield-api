package br.com.medicalfield.api.security;

import java.io.IOException;
import java.util.UUID;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.web.filter.OncePerRequestFilter;

public class ActorFilter extends OncePerRequestFilter {
    private final UsuarioAtual usuarioAtual;

    public ActorFilter(UsuarioAtual usuarioAtual) {
        this.usuarioAtual = usuarioAtual;
    }

    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws IOException, ServletException {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken)) {
            var profissional = usuarioAtual.getProfissional();
            if (!profissional.getAtivo()) {
                res.sendError(401);
                return;
            }
            req.setAttribute("professionalId", profissional.getId());
        }
        chain.doFilter(req, res);
    }
}

