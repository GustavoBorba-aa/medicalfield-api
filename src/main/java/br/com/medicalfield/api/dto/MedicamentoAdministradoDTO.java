package br.com.medicalfield.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.*;
import java.time.*;
import java.math.BigDecimal;

import br.com.medicalfield.api.entity.SinaisVitais;

public class MedicamentoAdministradoDTO {
    @NotNull
    private UUID medicamentoId;

    @NotNull(message = "Informe a dose do medicamento")
    @DecimalMin(value = "0", inclusive = false, message = "A dose do medicamento deve ser maior que zero")
    @Digits(integer = 12, fraction = 6, message = "A dose do medicamento aceita até {integer} algarismos na parte inteira e {fraction} casas decimais")
    private BigDecimal dose;

    @NotBlank
    @Size(max = 30)
    private String unidade;

    @NotBlank
    @Size(max = 50)
    private String via;

    @NotNull
    private Instant administradoEm;

    public UUID getMedicamentoId() {
        return medicamentoId;
    }

    public void setMedicamentoId(UUID medicamentoId) {
        this.medicamentoId = medicamentoId;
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

