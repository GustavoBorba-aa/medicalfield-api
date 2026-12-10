package br.com.medicalfield.api.entity;

import jakarta.persistence.*;

import java.time.Instant;
import java.math.BigDecimal;

@Embeddable
public class MedicamentoAdministrado {
    @ManyToOne(optional = false)
    @JoinColumn(name = "medicamento_id")
    private Medicamento medicamento;

    @Column(nullable = false, precision = 18, scale = 6)
    private BigDecimal dose;

    @Column(nullable = false)
    private String unidade;

    @Column(nullable = false)
    private String via;

    @Column(nullable = false)
    private Instant administradoEm;

    public Medicamento getMedicamento() {
        return medicamento;
    }

    public void setMedicamento(Medicamento medicamento) {
        this.medicamento = medicamento;
    }

    public BigDecimal getDose() {
        return dose;
    }

    public void setDose(BigDecimal dose) {
        this.dose = dose;
    }

    public String getUnidade() {
        return unidade;
    }

    public void setUnidade(String unidade) {
        this.unidade = unidade;
    }

    public String getVia() {
        return via;
    }

    public void setVia(String via) {
        this.via = via;
    }

    public Instant getAdministradoEm() {
        return administradoEm;
    }

    public void setAdministradoEm(Instant administradoEm) {
        this.administradoEm = administradoEm;
    }

}

