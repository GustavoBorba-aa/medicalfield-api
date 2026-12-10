package br.com.medicalfield.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.*;
import java.time.*;
import java.math.BigDecimal;

import br.com.medicalfield.api.entity.SinaisVitais;

public class OperacaoSyncDTO {
    @NotNull
    private UUID operacaoId;

    @NotNull
    private UUID id;

    @NotBlank
    @Pattern(regexp = "PESSOA|PRONTUARIO|ATENDIMENTO")
    private String tipo;

    @NotBlank
    @Pattern(regexp = "CRIAR|ATUALIZAR")
    private String acao = "CRIAR";

    @Min(0)
    private Long versaoBase;

    @NotNull
    private tools.jackson.databind.JsonNode dados;

    public UUID getOperacaoId() {
        return operacaoId;
    }

    public void setOperacaoId(UUID operacaoId) {
        this.operacaoId = operacaoId;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public String getAcao() {
        return acao;
    }

    public void setAcao(String acao) {
        this.acao = acao;
    }

    public Long getVersaoBase() {
        return versaoBase;
    }

    public void setVersaoBase(Long versaoBase) {
        this.versaoBase = versaoBase;
    }

    public tools.jackson.databind.JsonNode getDados() {
        return dados;
    }

    public void setDados(tools.jackson.databind.JsonNode dados) {
        this.dados = dados;
    }

}

