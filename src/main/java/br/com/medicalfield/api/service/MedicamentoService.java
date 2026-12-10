package br.com.medicalfield.api.service;

import java.util.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import br.com.medicalfield.api.entity.*;
import br.com.medicalfield.api.dto.MedicamentoDTO;
import br.com.medicalfield.api.repository.*;
import br.com.medicalfield.api.exception.RegraNegocioException;

@Service
public class MedicamentoService {
    private final MedicamentoRepository repository;
    private final RegraSegurancaRepository regras;
    private final AuditoriaService auditoria;

    public MedicamentoService(MedicamentoRepository repository, RegraSegurancaRepository regras, AuditoriaService auditoria) {
        this.repository = repository;
        this.regras = regras;
        this.auditoria = auditoria;
    }

    public List<Medicamento> listar() {
        return repository.findAll();
    }

    public List<RegraSeguranca> listarRegras() {
        return regras.findAll();
    }

    public Medicamento buscar(UUID id) {
        return repository.findById(id).orElseThrow(() -> new RegraNegocioException(404, "Medicamento não encontrado"));
    }

    @Transactional
    public Medicamento criar(MedicamentoDTO dto) {
        Medicamento medicamento = new Medicamento();
        if (dto.getId() != null) medicamento.setId(dto.getId());
        if (repository.existsById(medicamento.getId()))
            throw new RegraNegocioException(409, "Medicamento já cadastrado");
        preencher(medicamento, dto);
        return repository.saveAndFlush(medicamento);
    }

    @Transactional
    public Medicamento atualizar(UUID id, MedicamentoDTO dto) {
        if (dto.getId() != null && !id.equals(dto.getId()))
            throw new RegraNegocioException(400, "O identificador do medicamento não pode ser trocado.");
        Medicamento medicamento = buscar(id);
        String anterior = auditoria.foto(medicamento);
        preencher(medicamento, dto);
        medicamento = repository.saveAndFlush(medicamento);
        if (!anterior.equals(auditoria.foto(medicamento)))
            auditoria.registrar("MEDICAMENTO", id, anterior, medicamento);
        return medicamento;
    }

    @Transactional
    public Medicamento inativar(UUID id) {
        Medicamento medicamento = buscar(id);
        if (medicamento.getAtivo()) {
            String anterior = auditoria.foto(medicamento);
            medicamento.setAtivo(false);
            medicamento = repository.saveAndFlush(medicamento);
            auditoria.registrar("MEDICAMENTO", id, anterior, medicamento);
        }
        return medicamento;
    }

    private void preencher(Medicamento medicamento, MedicamentoDTO dto) {
        medicamento.setNome(dto.getNome().trim());
        medicamento.setApresentacao(dto.getApresentacao().trim());
        medicamento.setUnidade(dto.getUnidade().trim());
        if (dto.getAtivo() != null) medicamento.setAtivo(dto.getAtivo());
    }
}

