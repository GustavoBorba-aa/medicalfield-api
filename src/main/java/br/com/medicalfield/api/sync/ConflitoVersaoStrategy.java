package br.com.medicalfield.api.sync;

/**
 * Strategy exigida no projeto: a política de conflito pode ser substituída.
 */
public interface ConflitoVersaoStrategy {
    void validar(Long versaoRecebida, Long versaoAtual, Object registroAtual);
}

