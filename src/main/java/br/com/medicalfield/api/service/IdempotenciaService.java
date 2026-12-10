package br.com.medicalfield.api.service;

import java.util.*;
import java.util.function.Supplier;

import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.dao.DataIntegrityViolationException;
import br.com.medicalfield.api.entity.OperacaoProcessada;
import br.com.medicalfield.api.repository.OperacaoProcessadaRepository;
import br.com.medicalfield.api.security.UsuarioAtual;
import br.com.medicalfield.api.exception.RegraNegocioException;

/**
 * Código técnico de reenvio. Os services de cadastro continuam com criar/buscar/atualizar.
 */
@Service
public class IdempotenciaService {
    private final OperacaoProcessadaRepository repository;
    private final UsuarioAtual usuarioAtual;
    private final JsonService json;
    private final TransactionTemplate transaction;

    public IdempotenciaService(OperacaoProcessadaRepository repository, UsuarioAtual atual, JsonService json, TransactionTemplate transaction) {
        this.repository = repository;
        this.usuarioAtual = atual;
        this.json = json;
        this.transaction = transaction;
    }

    public <T> T executar(UUID chave, String acao, Object dados, Class<T> tipo, Supplier<T> trabalho) {
        UUID profissionalId = usuarioAtual.getId();
        String hash = json.hash(Map.of("acao", acao, "dados", dados));
        try {
            return transaction.execute(status -> {
                var anterior = repository.findByProfissionalIdAndChave(profissionalId, chave);
                if (anterior.isPresent()) return respostaAnterior(anterior.get(), hash, tipo);
                OperacaoProcessada operacao = new OperacaoProcessada();
                operacao.setProfissionalId(profissionalId);
                operacao.setChave(chave);
                operacao.setHashRequisicao(hash);
                operacao = repository.saveAndFlush(operacao);
                T resposta = trabalho.get();
                operacao.setResposta(json.escrever(resposta));
                repository.saveAndFlush(operacao);
                return resposta;
            });
        } catch (DataIntegrityViolationException e) {
            var anterior = repository.findByProfissionalIdAndChave(profissionalId, chave);
            if (anterior.isPresent()) return respostaAnterior(anterior.get(), hash, tipo);
            throw e;
        }
    }

    private <T> T respostaAnterior(OperacaoProcessada operacao, String hash, Class<T> tipo) {
        if (!operacao.getHashRequisicao().equals(hash))
            throw new RegraNegocioException(409, "Chave reutilizada com dados diferentes");
        if (operacao.getResposta() == null) throw new RegraNegocioException(409, "Operação ainda em processamento");
        return json.converter(json.ler(operacao.getResposta()), tipo);
    }
}

