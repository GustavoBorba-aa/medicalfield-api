package br.com.medicalfield.api.service;

import java.util.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import br.com.medicalfield.api.dto.ProntuarioDTO;
import br.com.medicalfield.api.entity.Prontuario;
import br.com.medicalfield.api.repository.ProntuarioRepository;
import br.com.medicalfield.api.exception.RegraNegocioException;
import br.com.medicalfield.api.sync.ConflitoVersaoStrategy;

@Service
public class ProntuarioService {
    private final ProntuarioRepository repository;
    private final PessoaService pessoaService;
    private final AuditoriaService auditoria;
    private final ConflitoVersaoStrategy conflito;

    public ProntuarioService(ProntuarioRepository repository, PessoaService pessoaService, AuditoriaService auditoria, ConflitoVersaoStrategy conflito) {
        this.repository = repository;
        this.pessoaService = pessoaService;
        this.auditoria = auditoria;
        this.conflito = conflito;
    }

    public List<Prontuario> listar() {
        return repository.findAll();
    }

    public Prontuario buscar(UUID id) {
        return repository.findById(id).orElseThrow(() -> new RegraNegocioException(404, "Prontuário não encontrado"));
    }

    public List<Prontuario> buscarPorPessoa(UUID pessoaId) {
        pessoaService.buscar(pessoaId);
        return repository.findByPessoaId(pessoaId);
    }

    @Transactional
    public Prontuario criar(ProntuarioDTO dto) {
        Prontuario prontuario = new Prontuario();
        if (dto.getId() != null) prontuario.setId(dto.getId());
        if (repository.existsById(prontuario.getId())) throw new RegraNegocioException(409, "Prontuário já cadastrado");
        prontuario.setPessoa(pessoaService.buscar(dto.getPessoaId()));
        preencher(prontuario, dto);
        prontuario = repository.saveAndFlush(prontuario);
        auditoria.registrar("PRONTUARIO", prontuario.getId(), null, prontuario);
        return prontuario;
    }

    @Transactional
    public Prontuario atualizar(UUID id, ProntuarioDTO dto) {
        Prontuario prontuario = buscar(id);
        conflito.validar(dto.getVersao(), prontuario.getVersao(), prontuario);
        if (!prontuario.getPessoa().getId().equals(dto.getPessoaId()))
            throw new RegraNegocioException(422, "A pessoa do prontuário não pode ser trocada");
        String anterior = auditoria.foto(prontuario);
        preencher(prontuario, dto);
        prontuario = repository.saveAndFlush(prontuario);
        auditoria.registrar("PRONTUARIO", id, anterior, prontuario);
        return prontuario;
    }

    private void preencher(Prontuario prontuario, ProntuarioDTO dto) {
        prontuario.setAlergias(dto.getAlergias());
        prontuario.setHistorico(dto.getHistorico());
    }
}

