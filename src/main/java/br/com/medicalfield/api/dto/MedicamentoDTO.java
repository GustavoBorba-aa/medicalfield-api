package br.com.medicalfield.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.*;
import java.time.*;
import java.math.BigDecimal;

import br.com.medicalfield.api.entity.SinaisVitais;

public class MedicamentoDTO {

    private UUID id;

    @NotBlank(message = "Informe o nome do medicamento.")
    @Size(max = 150, message = "O nome deve ter até 150 caracteres.")
    private String nome;

    @NotBlank(message = "Informe a apresentação do medicamento.")
    @Size(max = 150, message = "A apresentação deve ter até 150 caracteres.")
    private String apresentacao;

    @NotBlank(message = "Informe a unidade do medicamento.")
    @Size(max = 30, message = "A unidade deve ter até 30 caracteres.")
    private String unidade;

    private Boolean ativo;

    public Boolean getAtivo() {
        return ativo;
    }

    public void setAtivo(Boolean ativo) {
        this.ativo = ativo;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getApresentacao() {
        return apresentacao;
    }

    public void setApresentacao(String apresentacao) {
        this.apresentacao = apresentacao;
    }

    public String getUnidade() {
        return unidade;
    }

    public void setUnidade(String unidade) {
        this.unidade = unidade;
    }

}

