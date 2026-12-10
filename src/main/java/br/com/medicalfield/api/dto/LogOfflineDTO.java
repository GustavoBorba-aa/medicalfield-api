package br.com.medicalfield.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.*;
import java.time.*;
import java.math.BigDecimal;

import br.com.medicalfield.api.entity.SinaisVitais;

public class LogOfflineDTO {
    @NotNull
    private UUID eventoId;

    @NotNull
    private Instant ocorridoEm;

    @NotBlank
    @Size(max = 100)
    private String acao;


    private UUID entidadeId;

    @Size(max = 2000)
    private String detalhe;

    public UUID getEventoId() {
        return eventoId;
    }

    public void setEventoId(UUID eventoId) {
        this.eventoId = eventoId;
    }

    public Instant getOcorridoEm() {
        return ocorridoEm;
    }

    public void setOcorridoEm(Instant ocorridoEm) {
        this.ocorridoEm = ocorridoEm;
    }

    public String getAcao() {
        return acao;
    }

    public void setAcao(String acao) {
        this.acao = acao;
    }

    public UUID getEntidadeId() {
        return entidadeId;
    }

    public void setEntidadeId(UUID entidadeId) {
        this.entidadeId = entidadeId;
    }

    public String getDetalhe() {
        return detalhe;
    }

    public void setDetalhe(String detalhe) {
        this.detalhe = detalhe;
    }

}

