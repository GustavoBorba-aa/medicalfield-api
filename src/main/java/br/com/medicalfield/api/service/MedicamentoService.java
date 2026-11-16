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
    public MedicamentoService(MedicamentoRepository repository, RegraSegurancaRepository regras) { this.repository = repository; this.regras = regras; }
    public List<Medicamento> listar() { return repository.findAll(); }
    public List<RegraSeguranca> listarRegras() { return regras.findAll(); }
    public Medicamento buscar(UUID id) { return repository.findById(id).orElseThrow(() -> new RegraNegocioException(404, "Medicamento não encontrado")); }
    @Transactional
    public Medicamento criar(MedicamentoDTO dto) {
        Medicamento medicamento = new Medicamento();
        if (dto.getId() != null) medicamento.setId(dto.getId());
        if (repository.existsById(medicamento.getId())) throw new RegraNegocioException(409, "Medicamento já cadastrado");
        medicamento.setNome(dto.getNome()); medicamento.setApresentacao(dto.getApresentacao()); medicamento.setUnidade(dto.getUnidade());
        return repository.saveAndFlush(medicamento);
    }
}

