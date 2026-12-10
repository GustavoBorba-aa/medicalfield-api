package br.com.medicalfield.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.*;
import java.time.*;
import java.math.BigDecimal;

import br.com.medicalfield.api.entity.SinaisVitais;

public class LoteSyncDTO {
    @NotEmpty
    @Size(max = 100)
    private List<@NotNull @Valid OperacaoSyncDTO> operacoes;

    public List<OperacaoSyncDTO> getOperacoes() {
        return operacoes;
    }

    public void setOperacoes(List<OperacaoSyncDTO> operacoes) {
        this.operacoes = operacoes;
    }

}

