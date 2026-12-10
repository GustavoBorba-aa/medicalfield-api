package br.com.medicalfield.api.service;

import java.util.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import br.com.medicalfield.api.entity.*;
import br.com.medicalfield.api.dto.*;
import br.com.medicalfield.api.repository.AtendimentoRepository;
import br.com.medicalfield.api.exception.RegraNegocioException;
import br.com.medicalfield.api.sync.ConflitoVersaoStrategy;
import br.com.medicalfield.api.security.UsuarioAtual;

@Service
public class AtendimentoService {
    private final AtendimentoRepository repository;
    private final ProntuarioService prontuarioService;
    private final PessoaService pessoaService;
    private final MedicamentoService medicamentoService;
    private final UsuarioAtual usuarioAtual;
    private final AuditoriaService auditoria;
    private final ConflitoVersaoStrategy conflito;

    public AtendimentoService(AtendimentoRepository repository, ProntuarioService prontuarioService, PessoaService pessoaService,
                              MedicamentoService medicamentoService, UsuarioAtual usuarioAtual, AuditoriaService auditoria, ConflitoVersaoStrategy conflito) {
        this.repository = repository;
        this.prontuarioService = prontuarioService;
        this.pessoaService = pessoaService;
        this.medicamentoService = medicamentoService;
        this.usuarioAtual = usuarioAtual;
        this.auditoria = auditoria;
        this.conflito = conflito;
    }

    public List<Atendimento> listar() {
        return repository.findAll();
    }

    public Atendimento buscar(UUID id) {
        return repository.findById(id).orElseThrow(() -> new RegraNegocioException(404, "Atendimento não encontrado"));
    }

    public List<Atendimento> buscarPorPessoa(UUID pessoaId) {
        pessoaService.buscar(pessoaId);
        return repository.findByProntuarioPessoaIdOrderByOcorridoEm(pessoaId);
    }

    @Transactional
    public Atendimento criar(AtendimentoDTO dto) {
        Atendimento atendimento = new Atendimento();
        if (dto.getId() != null) atendimento.setId(dto.getId());
        if (repository.existsById(atendimento.getId()))
            throw new RegraNegocioException(409, "Atendimento já cadastrado");
        atendimento.setProntuario(prontuarioService.buscar(dto.getProntuarioId()));
        atendimento.setProfissional(usuarioAtual.getProfissional());
        preencher(atendimento, dto);
        atendimento = repository.saveAndFlush(atendimento);
        auditoria.registrar("ATENDIMENTO", atendimento.getId(), null, atendimento);
        return atendimento;
    }

    @Transactional
    public Atendimento atualizar(UUID id, AtendimentoDTO dto) {
        Atendimento atendimento = buscar(id);
        conflito.validar(dto.getVersao(), atendimento.getVersao(), atendimento);
        if (!atendimento.getProntuario().getId().equals(dto.getProntuarioId()))
            throw new RegraNegocioException(422, "O prontuário do atendimento não pode ser trocado");
        String anterior = auditoria.foto(atendimento);
        preencher(atendimento, dto);
        atendimento = repository.saveAndFlush(atendimento);
        auditoria.registrar("ATENDIMENTO", id, anterior, atendimento);
        return atendimento;
    }

    private void preencher(Atendimento atendimento, AtendimentoDTO dto) {
        Set<String> cores = "START".equals(dto.getProtocoloTriagem()) ? Set.of("VERMELHO", "AMARELO", "VERDE", "PRETO")
                : Set.of("VERMELHO", "LARANJA", "AMARELO", "VERDE", "AZUL");
        if (!cores.contains(dto.getClassificacao()))
            throw new RegraNegocioException(422, "Classificação incompatível com o protocolo");
        atendimento.setOcorridoEm(dto.getOcorridoEm());
        atendimento.setGlasgow(dto.getGlasgow());
        atendimento.setProtocoloTriagem(dto.getProtocoloTriagem());
        atendimento.setClassificacao(dto.getClassificacao());
        atendimento.setSinaisVitais(dto.getSinaisVitais());
        atendimento.setObservacoes(dto.getObservacoes());
        var anteriores = new ArrayList<>(atendimento.getMedicamentos());
        atendimento.getMedicamentos().clear();
        for (MedicamentoAdministradoDTO item : dto.getMedicamentos()) {
            Medicamento medicamento = medicamentoService.buscar(item.getMedicamentoId());
            if (!medicamento.getAtivo()) {
                // Uma administração histórica pode ser mantida ao corrigir outros campos da ficha.
                var anterior = anteriores.stream().filter(a -> mesmaAdministracao(a, item)).findFirst()
                        .orElseThrow(() -> new RegraNegocioException(422, medicamento.getNome() + ": medicamento inativo para novas administrações."));
                anteriores.remove(anterior);
            }
            MedicamentoAdministrado administrado = new MedicamentoAdministrado();
            administrado.setMedicamento(medicamento);
            administrado.setDose(item.getDose());
            administrado.setUnidade(item.getUnidade());
            administrado.setVia(item.getVia());
            administrado.setAdministradoEm(item.getAdministradoEm());
            atendimento.getMedicamentos().add(administrado);
        }
    }

    private boolean mesmaAdministracao(MedicamentoAdministrado anterior, MedicamentoAdministradoDTO item) {
        return anterior.getMedicamento().getId().equals(item.getMedicamentoId())
                && anterior.getDose().compareTo(item.getDose()) == 0
                && anterior.getUnidade().equals(item.getUnidade()) && anterior.getVia().equals(item.getVia())
                && anterior.getAdministradoEm().equals(item.getAdministradoEm());
    }
}

