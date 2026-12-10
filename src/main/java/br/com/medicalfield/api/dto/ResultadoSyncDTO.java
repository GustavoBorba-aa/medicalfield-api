package br.com.medicalfield.api.dto;

import java.util.UUID;

public class ResultadoSyncDTO {
    private final UUID operacaoId;
    private final String status;
    private final Object registro;
    private final String erro;
    private final int codigo;

    public ResultadoSyncDTO(UUID operacaoId, String status, Object registro, String erro, int codigo) {
        this.operacaoId = operacaoId;
        this.status = status;
        this.registro = registro;
        this.erro = erro;
        this.codigo = codigo;
    }

    public UUID getOperacaoId() {
        return operacaoId;
    }

    public String getStatus() {
        return status;
    }

    public Object getRegistro() {
        return registro;
    }

    public String getErro() {
        return erro;
    }

    public int getCodigo() {
        return codigo;
    }
}

