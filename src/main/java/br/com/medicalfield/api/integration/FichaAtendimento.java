package br.com.medicalfield.api.integration;

import java.util.Objects;

import br.com.medicalfield.api.entity.*;

/**
 * Builder escolhido para montar a ficha a partir dos objetos do atendimento.
 */
public class FichaAtendimento {
    private final Pessoa pessoa;
    private final Prontuario prontuario;
    private final Atendimento atendimento;
    private final Profissional profissional;

    private FichaAtendimento(Builder builder) {
        pessoa = builder.pessoa;
        prontuario = builder.prontuario;
        atendimento = builder.atendimento;
        profissional = builder.profissional;
    }

    public Pessoa getPessoa() {
        return pessoa;
    }

    public Prontuario getProntuario() {
        return prontuario;
    }

    public Atendimento getAtendimento() {
        return atendimento;
    }

    public Profissional getProfissional() {
        return profissional;
    }

    public static class Builder {
        private Pessoa pessoa;
        private Prontuario prontuario;
        private Atendimento atendimento;
        private Profissional profissional;

        public Builder pessoa(Pessoa pessoa) {
            this.pessoa = pessoa;
            return this;
        }

        public Builder prontuario(Prontuario prontuario) {
            this.prontuario = prontuario;
            return this;
        }

        public Builder atendimento(Atendimento atendimento) {
            this.atendimento = atendimento;
            return this;
        }

        public Builder profissional(Profissional profissional) {
            this.profissional = profissional;
            return this;
        }

        public FichaAtendimento build() {
            Objects.requireNonNull(pessoa);
            Objects.requireNonNull(prontuario);
            Objects.requireNonNull(atendimento);
            Objects.requireNonNull(profissional);
            return new FichaAtendimento(this);
        }
    }
}

