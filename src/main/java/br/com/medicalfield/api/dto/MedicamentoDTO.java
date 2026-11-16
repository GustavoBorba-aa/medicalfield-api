package br.com.medicalfield.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import java.time.*;
import java.math.BigDecimal;
import br.com.medicalfield.api.entity.SinaisVitais;

public class MedicamentoDTO {
    
    private UUID id;

    @NotBlank @Size(max = 150)
    private String nome;

    @NotBlank @Size(max = 150)
    private String apresentacao;

    @NotBlank @Size(max = 30)
    private String unidade;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getApresentacao() { return apresentacao; }
    public void setApresentacao(String apresentacao) { this.apresentacao = apresentacao; }

    public String getUnidade() { return unidade; }
    public void setUnidade(String unidade) { this.unidade = unidade; }

}

