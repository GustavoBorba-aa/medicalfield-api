package br.com.medicalfield.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.*;
import java.time.*;
import java.math.BigDecimal;

import br.com.medicalfield.api.entity.SinaisVitais;

public class AtendimentoDTO {

    private UUID id;

    @Min(0)
    private Long versao;

    @NotNull
    private UUID prontuarioId;

    @NotNull
    private Instant ocorridoEm;

    @Valid
    private SinaisVitais sinaisVitais;

    @Min(3)
    @Max(15)
    private Integer glasgow;

    @NotBlank
    @Pattern(regexp = "MANCHESTER|START")
    private String protocoloTriagem;

    @NotBlank
    private String classificacao;

    @NotNull
    @Size(max = 20000)
    private String observacoes;

    @NotNull
    @Size(max = 100)
    private List<@NotNull @Valid MedicamentoAdministradoDTO> medicamentos = new ArrayList<>();

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public Long getVersao() {
        return versao;
    }

    public void setVersao(Long versao) {
        this.versao = versao;
    }

    public UUID getProntuarioId() {
        return prontuarioId;
    }

    public void setProntuarioId(UUID prontuarioId) {
        this.prontuarioId = prontuarioId;
    }

    public Instant getOcorridoEm() {
        return ocorridoEm;
    }

    public void setOcorridoEm(Instant ocorridoEm) {
        this.ocorridoEm = ocorridoEm;
    }

    public SinaisVitais getSinaisVitais() {
        return sinaisVitais;
    }

    public void setSinaisVitais(SinaisVitais sinaisVitais) {
        this.sinaisVitais = sinaisVitais;
    }

    public Integer getGlasgow() {
        return glasgow;
    }

    public void setGlasgow(Integer glasgow) {
        this.glasgow = glasgow;
    }

    public String getProtocoloTriagem() {
        return protocoloTriagem;
    }

    public void setProtocoloTriagem(String protocoloTriagem) {
        this.protocoloTriagem = protocoloTriagem;
    }

    public String getClassificacao() {
        return classificacao;
    }

    public void setClassificacao(String classificacao) {
        this.classificacao = classificacao;
    }

    public String getObservacoes() {
        return observacoes;
    }

    public void setObservacoes(String observacoes) {
        this.observacoes = observacoes;
    }

    public List<MedicamentoAdministradoDTO> getMedicamentos() {
        return medicamentos;
    }

    public void setMedicamentos(List<MedicamentoAdministradoDTO> medicamentos) {
        this.medicamentos = medicamentos;
    }

}

