package br.com.medicalfield.api.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.util.*;
import java.time.*;
import java.math.BigDecimal;

@Entity
@Table(name = "log_offline", uniqueConstraints = @UniqueConstraint(columnNames = {"profissionalId", "eventoId"}))
public class LogOffline {
    @Id
    private UUID id = UUID.randomUUID();

    @Column(nullable = false)
    private UUID eventoId;

    @Column(nullable = false)
    private UUID profissionalId;


    private Instant ocorridoEm;


    private Instant recebidoEm = Instant.now();


    private String acao;


    private UUID entidadeId;

    @Column(length = 2000)
    private String detalhe;

    public LogOffline() {
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getEventoId() {
        return eventoId;
    }

    public void setEventoId(UUID eventoId) {
        this.eventoId = eventoId;
    }

    public UUID getProfissionalId() {
        return profissionalId;
    }

    public void setProfissionalId(UUID profissionalId) {
        this.profissionalId = profissionalId;
    }

    public Instant getOcorridoEm() {
        return ocorridoEm;
    }

    public void setOcorridoEm(Instant ocorridoEm) {
        this.ocorridoEm = ocorridoEm;
    }

    public Instant getRecebidoEm() {
        return recebidoEm;
    }

    public void setRecebidoEm(Instant recebidoEm) {
        this.recebidoEm = recebidoEm;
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

