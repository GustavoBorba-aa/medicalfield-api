package br.com.medicalfield.api.config;

import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.*;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;
import br.com.medicalfield.api.dto.ProfissionalDTO;
import br.com.medicalfield.api.repository.ProfissionalRepository;
import br.com.medicalfield.api.service.ProfissionalService;
import br.com.medicalfield.api.service.JsonService;

/**
 * Primeiro acesso: senha fornecida externamente ou demonstração habilitada no perfil local.
 */
@Component
public class ProfissionalInicial implements CommandLineRunner {
    private final ProfissionalRepository repository;
    private final ProfissionalService service;
    private final JsonService json;
    private final String credencial, senha;
    private final boolean demonstracaoLocal;

    public ProfissionalInicial(ProfissionalRepository repository, ProfissionalService service, JsonService json,
                               @Value("${app.bootstrap.credential:}") String credencial,
                               @Value("${app.bootstrap.password:}") String senha,
                               @Value("${app.local-demo.enabled:false}") boolean demonstracaoLocal) {
        this.repository = repository;
        this.service = service;
        this.json = json;
        this.credencial = credencial;
        this.senha = senha;
        this.demonstracaoLocal = demonstracaoLocal;
    }

    public void run(String... args) throws Exception {
        boolean gerarAcesso = credencial.isBlank() && senha.isBlank() && demonstracaoLocal;
        if (credencial.isBlank() && senha.isBlank() && !demonstracaoLocal) return;
        String login = gerarAcesso ? "SOCORRISTA-DEMO" : credencial;
        if (repository.findByCredencial(ProfissionalService.normalizar(login)).isPresent()) return;
        String password = senha;
        if (gerarAcesso) {
            byte[] random = new byte[18];
            new SecureRandom().nextBytes(random);
            password = Base64.getUrlEncoder().withoutPadding().encodeToString(random);
        }
        if (login.isBlank() || password.length() < 12)
            throw new IllegalArgumentException("Informe credencial e senha inicial de pelo menos 12 caracteres");
        ProfissionalDTO dto = new ProfissionalDTO();
        dto.setNome(gerarAcesso ? "Administrador local de demonstração" : "Administrador inicial");
        dto.setTipoCredencial("SOCORRISTA");
        dto.setCredencial(login);
        dto.setSenha(password);
        dto.setAdministrador(true);
        service.criar(dto);
        if (gerarAcesso) {
            Path directory = Path.of(".local");
            Files.createDirectories(directory);
            Path access = directory.resolve("acesso-demo.json");
            Files.writeString(access, json.escrever(Map.of("credencial", login, "senha", password)),
                    StandardCharsets.UTF_8, StandardOpenOption.CREATE_NEW);
            System.out.println("Acesso local de demonstração salvo em " + access.toAbsolutePath());
        }
    }
}

