package br.com.medicalfield.api.controller;

import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.authentication.*;
import br.com.medicalfield.api.dto.*;
import br.com.medicalfield.api.entity.Profissional;
import br.com.medicalfield.api.service.ProfissionalService;
import br.com.medicalfield.api.security.*;

@RestController
@RequestMapping("/auth")
public class AuthController {
    private final AuthenticationManager authenticationManager;
    private final ProfissionalService profissionalService;
    private final TokenService tokenService;
    private final UsuarioAtual usuarioAtual;

    public AuthController(AuthenticationManager manager, ProfissionalService service, TokenService tokens, UsuarioAtual atual) {
        this.authenticationManager = manager;
        this.profissionalService = service;
        this.tokenService = tokens;
        this.usuarioAtual = atual;
    }

    @PostMapping("/login")
    public LoginResponseDTO login(@Valid @RequestBody LoginDTO dto, HttpServletRequest request) {
        authenticationManager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(dto.getCredencial(), dto.getSenha()));
        Profissional profissional = profissionalService.buscarPorCredencial(dto.getCredencial());
        request.setAttribute("professionalId", profissional.getId());
        return new LoginResponseDTO(tokenService.issue(profissional), tokenService.expiresInSeconds(), profissional);
    }

    @GetMapping("/me")
    public Profissional me() {
        return usuarioAtual.getProfissional();
    }

    @GetMapping(value = "/public-key", produces = "text/plain")
    public String chavePublica() {
        return tokenService.publicPem();
    }
}

