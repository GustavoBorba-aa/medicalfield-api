package br.com.medicalfield.api.sync;

import java.util.*;

import jakarta.validation.Validator;
import org.springframework.stereotype.Service;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import br.com.medicalfield.api.dto.*;
import br.com.medicalfield.api.entity.*;
import br.com.medicalfield.api.service.*;
import br.com.medicalfield.api.exception.RegraNegocioException;

/**
 * Facade: coordena os services existentes, sem duplicar as regras de cadastro.
 */
@Service
public class SincronizacaoFacade {
    private final PessoaService pessoas;
    private final ProntuarioService prontuarios;
    private final AtendimentoService atendimentos;
    private final MedicamentoService medicamentos;
    private final IdempotenciaService idempotencia;
    private final JsonService json;
    private final Validator validator;

    public SincronizacaoFacade(PessoaService pessoas, ProntuarioService prontuarios, AtendimentoService atendimentos,
                               MedicamentoService medicamentos, IdempotenciaService idempotencia, JsonService json, Validator validator) {
        this.pessoas = pessoas;
        this.prontuarios = prontuarios;
        this.atendimentos = atendimentos;
        this.medicamentos = medicamentos;
        this.idempotencia = idempotencia;
        this.json = json;
        this.validator = validator;
    }

    // Todas as listas representam a mesma leitura do banco, mesmo com cadastros simultâneos.
    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public SnapshotDTO receberDados() {
        return new SnapshotDTO(pessoas.listar(), prontuarios.listar(), atendimentos.listar(),
                medicamentos.listar(), medicamentos.listarRegras());
    }

    public List<ResultadoSyncDTO> enviarDados(LoteSyncDTO lote) {
        List<ResultadoSyncDTO> resultados = new ArrayList<>();
        for (OperacaoSyncDTO operacao : lote.getOperacoes()) {
            try {
                Object registro = executar(operacao);
                resultados.add(new ResultadoSyncDTO(operacao.getOperacaoId(), "SINCRONIZADO", registro, null, 200));
            } catch (RegraNegocioException e) {
                resultados.add(new ResultadoSyncDTO(operacao.getOperacaoId(), e.getStatus() == 409 ? "CONFLITO" : "ERRO", e.getRegistroAtual(), e.getMessage(), e.getStatus()));
            } catch (DataIntegrityViolationException | ObjectOptimisticLockingFailureException e) {
                resultados.add(new ResultadoSyncDTO(operacao.getOperacaoId(), "CONFLITO", null, "Registro duplicado, referência inválida ou alteração concorrente", 409));
            }
        }
        return resultados;
    }

    private Object executar(OperacaoSyncDTO op) {
        if (op.getDados() == null || !op.getDados().isObject()) {
            throw new RegraNegocioException(400, "O campo dados deve conter um objeto JSON");
        }
        boolean criar = "CRIAR".equals(op.getAcao());
        String acao = op.getTipo() + "_" + op.getAcao();
        switch (op.getTipo()) {
            case "PESSOA": {
                PessoaDTO dto = json.converter(op.getDados(), PessoaDTO.class);
                dto.setId(op.getId());
                dto.setVersao(op.getVersaoBase());
                validar(dto);
                return idempotencia.executar(op.getOperacaoId(), acao, dto, Pessoa.class,
                        () -> criar ? pessoas.criar(dto) : pessoas.atualizar(op.getId(), dto));
            }
            case "PRONTUARIO": {
                ProntuarioDTO dto = json.converter(op.getDados(), ProntuarioDTO.class);
                dto.setId(op.getId());
                dto.setVersao(op.getVersaoBase());
                validar(dto);
                return idempotencia.executar(op.getOperacaoId(), acao, dto, Prontuario.class,
                        () -> criar ? prontuarios.criar(dto) : prontuarios.atualizar(op.getId(), dto));
            }
            case "ATENDIMENTO": {
                AtendimentoDTO dto = json.converter(op.getDados(), AtendimentoDTO.class);
                dto.setId(op.getId());
                dto.setVersao(op.getVersaoBase());
                validar(dto);
                return idempotencia.executar(op.getOperacaoId(), acao, dto, Atendimento.class,
                        () -> criar ? atendimentos.criar(dto) : atendimentos.atualizar(op.getId(), dto));
            }
            default:
                throw new RegraNegocioException(400, "Tipo de operação inválido");
        }
    }

    private void validar(Object dto) {
        var erros = validator.validate(dto).stream()
                .map(erro -> erro.getPropertyPath() + ": " + erro.getMessage()).sorted().toList();
        if (!erros.isEmpty()) throw new RegraNegocioException(400, String.join("; ", erros));
    }
}

