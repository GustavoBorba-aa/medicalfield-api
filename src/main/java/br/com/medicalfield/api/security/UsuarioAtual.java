package br.com.medicalfield.api.security;

import java.util.UUID;

import org.springframework.stereotype.Component;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import br.com.medicalfield.api.entity.Profissional;
import br.com.medicalfield.api.service.ProfissionalService;
import br.com.medicalfield.api.exception.RegraNegocioException;

@Component
public class UsuarioAtual {
    private final ProfissionalService profissionalService;

    public UsuarioAtual(ProfissionalService service) {
        this.profissionalService = service;
    }

    public Profissional getProfissional() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) throw new RegraNegocioException(401, "Autenticação necessária");
        if (auth.getPrincipal() instanceof Jwt jwt)
            return profissionalService.buscar(UUID.fromString(jwt.getSubject()));
        return profissionalService.buscarPorCredencial(auth.getName());
    }

    public UUID getId() {
        return getProfissional().getId();
    }
}

