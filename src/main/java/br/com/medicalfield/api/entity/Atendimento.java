package br.com.medicalfield.api.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.util.*;
import java.time.*;
import java.math.BigDecimal;

@Entity
@Table(name = "atendimento")
public class Atendimento {
    @Id
    private UUID id = UUID.randomUUID();

    @Version
    private Long versao;

    @Column(nullable = false, updatable = false)
    private Instant criadoEm;

    @Column(nullable = false)
    private Instant atualizadoEm;

    @ManyToOne(optional = false)
    @JoinColumn(name = "prontuario_id")
    private Prontuario prontuario;

    @ManyToOne(optional = false)
    @JoinColumn(name = "profissional_id")
    private Profissional profissional;

    @Column(nullable = false)
    private Instant ocorridoEm;


    private Integer glasgow;

    @Column(nullable = false)
    private String protocoloTriagem;

    @Column(nullable = false)
    private String classificacao;

    @Column(nullable = false, length = 20000)
    private String observacoes;

    @Embedded
    private SinaisVitais sinaisVitais;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "atendimento_medicamento", joinColumns = @JoinColumn(name = "atendimento_id"))
    private List<MedicamentoAdministrado> medicamentos = new ArrayList<>();

    public Atendimento() {
    }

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

    public Instant getCriadoEm() {
        return criadoEm;
    }

    public void setCriadoEm(Instant criadoEm) {
        this.criadoEm = criadoEm;
    }

    public Instant getAtualizadoEm() {
        return atualizadoEm;
    }

    public void setAtualizadoEm(Instant atualizadoEm) {
        this.atualizadoEm = atualizadoEm;
    }

    public Prontuario getProntuario() {
        return prontuario;
    }

    public void setProntuario(Prontuario prontuario) {
        this.prontuario = prontuario;
    }

    public Profissional getProfissional() {
        return profissional;
    }

    public void setProfissional(Profissional profissional) {
        this.profissional = profissional;
    }

    public Instant getOcorridoEm() {
        return ocorridoEm;
    }

    public void setOcorridoEm(Instant ocorridoEm) {
        this.ocorridoEm = ocorridoEm;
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

    public SinaisVitais getSinaisVitais() {
        return sinaisVitais;
    }

    public void setSinaisVitais(SinaisVitais sinaisVitais) {
        this.sinaisVitais = sinaisVitais;
    }

    public List<MedicamentoAdministrado> getMedicamentos() {
        return medicamentos;
    }

    public void setMedicamentos(List<MedicamentoAdministrado> medicamentos) {
        this.medicamentos = medicamentos;
    }

    @PrePersist
    public void antesDeCriar() {
        criadoEm = Instant.now();
        atualizadoEm = criadoEm;
    }

    @PreUpdate
    public void antesDeAtualizar() {
        atualizadoEm = Instant.now();
    }
}

