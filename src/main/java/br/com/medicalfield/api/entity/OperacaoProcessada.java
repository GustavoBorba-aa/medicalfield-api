package br.com.medicalfield.api.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.util.*;
import java.time.*;
import java.math.BigDecimal;

@Entity
@Table(name = "operacao_processada", uniqueConstraints = @UniqueConstraint(columnNames = {"profissionalId", "chave"}))
public class OperacaoProcessada {
    @Id
    private UUID id = UUID.randomUUID();

    @Column(nullable = false)
    private UUID profissionalId;

    @Column(nullable = false)
    private UUID chave;

    @Column(nullable = false, length = 64)
    private String hashRequisicao;

    @Column(length = 200000)
    private String resposta;

    public OperacaoProcessada() {
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getProfissionalId() {
        return profissionalId;
    }

    public void setProfissionalId(UUID profissionalId) {
        this.profissionalId = profissionalId;
    }

    public UUID getChave() {
        return chave;
    }

    public void setChave(UUID chave) {
        this.chave = chave;
    }

    public String getHashRequisicao() {
        return hashRequisicao;
    }

    public void setHashRequisicao(String hashRequisicao) {
        this.hashRequisicao = hashRequisicao;
    }

    public String getResposta() {
        return resposta;
    }

    public void setResposta(String resposta) {
        this.resposta = resposta;
    }


}

