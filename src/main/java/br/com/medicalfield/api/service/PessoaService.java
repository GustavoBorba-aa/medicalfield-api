package br.com.medicalfield.api.service;

import java.util.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import br.com.medicalfield.api.dto.PessoaDTO;
import br.com.medicalfield.api.entity.Pessoa;
import br.com.medicalfield.api.repository.PessoaRepository;
import br.com.medicalfield.api.exception.RegraNegocioException;
import br.com.medicalfield.api.sync.ConflitoVersaoStrategy;

@Service
public class PessoaService {
    private final PessoaRepository repository;
    private final AuditoriaService auditoria;
    private final ConflitoVersaoStrategy conflito;

    public PessoaService(PessoaRepository repository, AuditoriaService auditoria, ConflitoVersaoStrategy conflito) {
        this.repository = repository;
        this.auditoria = auditoria;
        this.conflito = conflito;
    }

    public List<Pessoa> listar() {
        return repository.findAll();
    }

    public Pessoa buscar(UUID id) {
        return repository.findById(id).orElseThrow(() -> new RegraNegocioException(404, "Pessoa não encontrada"));
    }

    @Transactional
    public Pessoa criar(PessoaDTO dto) {
        Pessoa pessoa = new Pessoa();
        if (dto.getId() != null) pessoa.setId(dto.getId());
        if (repository.existsById(pessoa.getId())) throw new RegraNegocioException(409, "Pessoa já cadastrada");
        preencher(pessoa, dto);
        pessoa = repository.saveAndFlush(pessoa);
        auditoria.registrar("PESSOA", pessoa.getId(), null, pessoa);
        return pessoa;
    }

    @Transactional
    public Pessoa atualizar(UUID id, PessoaDTO dto) {
        Pessoa pessoa = buscar(id);
        conflito.validar(dto.getVersao(), pessoa.getVersao(), pessoa);
        String anterior = auditoria.foto(pessoa);
        preencher(pessoa, dto);
        pessoa = repository.saveAndFlush(pessoa);
        auditoria.registrar("PESSOA", id, anterior, pessoa);
        return pessoa;
    }

    private void preencher(Pessoa pessoa, PessoaDTO dto) {
        pessoa.setNome(dto.getNome().trim());
        pessoa.setDocumento(dto.getDocumento());
        pessoa.setDataNascimento(dto.getDataNascimento());
    }
}

