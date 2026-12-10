package br.com.medicalfield.api.exception;

public class RegraNegocioException extends RuntimeException {
    private final int status;
    private final Object registroAtual;

    public RegraNegocioException(int status, String mensagem) {
        this(status, mensagem, null);
    }

    public RegraNegocioException(int status, String mensagem, Object atual) {
        super(mensagem);
        this.status = status;
        this.registroAtual = atual;
    }

    public int getStatus() {
        return status;
    }

    public Object getRegistroAtual() {
        return registroAtual;
    }
}

