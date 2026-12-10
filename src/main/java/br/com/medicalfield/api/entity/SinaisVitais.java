package br.com.medicalfield.api.entity;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

@Embeddable
public class SinaisVitais {
    @PositiveOrZero
    private Integer frequenciaCardiaca;

    @PositiveOrZero
    private Integer frequenciaRespiratoria;

    @PositiveOrZero
    private Integer pressaoSistolica;

    @PositiveOrZero
    private Integer pressaoDiastolica;

    @Min(0)
    @Max(100)
    private Integer saturacao;

    @DecimalMin("0.0")
    private BigDecimal temperatura;

    @PositiveOrZero
    private BigDecimal glicemia;

    public Integer getFrequenciaCardiaca() {
        return frequenciaCardiaca;
    }

    public void setFrequenciaCardiaca(Integer frequenciaCardiaca) {
        this.frequenciaCardiaca = frequenciaCardiaca;
    }

    public Integer getFrequenciaRespiratoria() {
        return frequenciaRespiratoria;
    }

    public void setFrequenciaRespiratoria(Integer frequenciaRespiratoria) {
        this.frequenciaRespiratoria = frequenciaRespiratoria;
    }

    public Integer getPressaoSistolica() {
        return pressaoSistolica;
    }

    public void setPressaoSistolica(Integer pressaoSistolica) {
        this.pressaoSistolica = pressaoSistolica;
    }

    public Integer getPressaoDiastolica() {
        return pressaoDiastolica;
    }

    public void setPressaoDiastolica(Integer pressaoDiastolica) {
        this.pressaoDiastolica = pressaoDiastolica;
    }

    public Integer getSaturacao() {
        return saturacao;
    }

    public void setSaturacao(Integer saturacao) {
        this.saturacao = saturacao;
    }

    public BigDecimal getTemperatura() {
        return temperatura;
    }

    public void setTemperatura(BigDecimal temperatura) {
        this.temperatura = temperatura;
    }

    public BigDecimal getGlicemia() {
        return glicemia;
    }

    public void setGlicemia(BigDecimal glicemia) {
        this.glicemia = glicemia;
    }

}

