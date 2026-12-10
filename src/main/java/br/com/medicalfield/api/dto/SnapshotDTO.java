package br.com.medicalfield.api.dto;

import java.util.List;

import br.com.medicalfield.api.entity.*;

public class SnapshotDTO {
    private final List<Pessoa> pessoas;
    private final List<Prontuario> prontuarios;
    private final List<Atendimento> atendimentos;
    private final List<Medicamento> medicamentos;
    private final List<RegraSeguranca> regras;

    public SnapshotDTO(List<Pessoa> pessoas, List<Prontuario> prontuarios, List<Atendimento> atendimentos, List<Medicamento> medicamentos, List<RegraSeguranca> regras) {
        this.pessoas = pessoas;
        this.prontuarios = prontuarios;
        this.atendimentos = atendimentos;
        this.medicamentos = medicamentos;
        this.regras = regras;
    }

    public List<Pessoa> getPessoas() {
        return pessoas;
    }

    public List<Prontuario> getProntuarios() {
        return prontuarios;
    }

    public List<Atendimento> getAtendimentos() {
        return atendimentos;
    }

    public List<Medicamento> getMedicamentos() {
        return medicamentos;
    }

    public List<RegraSeguranca> getRegras() {
        return regras;
    }
}

