package br.com.medicalfield.api.service;

import java.util.*;
import java.nio.charset.StandardCharsets;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import br.com.medicalfield.api.entity.Profissional;
import br.com.medicalfield.api.dto.ProfissionalDTO;
import br.com.medicalfield.api.repository.ProfissionalRepository;
import br.com.medicalfield.api.exception.RegraNegocioException;

@Service
public class ProfissionalService {
    private final ProfissionalRepository repository;
    private final PasswordEncoder passwordEncoder;

    public ProfissionalService(ProfissionalRepository repository, PasswordEncoder encoder) {
        this.repository = repository;
        this.passwordEncoder = encoder;
    }

    public List<Profissional> listar() {
        return repository.findAll();
    }

    public Profissional buscar(UUID id) {
        return repository.findById(id).orElseThrow(() -> new RegraNegocioException(404, "Profissional não encontrado"));
    }

    public Profissional buscarPorCredencial(String credencial) {
        return repository.findByCredencial(normalizar(credencial))
                .orElseThrow(() -> new RegraNegocioException(401, "Credencial ou senha inválida"));
    }

    public static String normalizar(String credencial) {
        return credencial.trim().toUpperCase(Locale.ROOT);
    }

    @Transactional
    public Profissional criar(ProfissionalDTO dto) {
        if (dto.getSenha().getBytes(StandardCharsets.UTF_8).length > 72)
            throw new RegraNegocioException(400, "Senha excede 72 bytes UTF-8");
        String credencial = normalizar(dto.getCredencial());
        if (repository.findByCredencial(credencial).isPresent())
            throw new RegraNegocioException(409, "Credencial já cadastrada");
        Profissional profissional = new Profissional();
        profissional.setNome(dto.getNome());
        profissional.setTipoCredencial(dto.getTipoCredencial());
        profissional.setCredencial(credencial);
        profissional.setSenhaHash(passwordEncoder.encode(dto.getSenha()));
        profissional.setAdministrador(dto.getAdministrador());
        return repository.saveAndFlush(profissional);
    }
}

