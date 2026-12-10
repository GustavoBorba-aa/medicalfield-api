package br.com.medicalfield.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.*;
import java.time.*;
import java.math.BigDecimal;

import br.com.medicalfield.api.entity.SinaisVitais;

public class LoteLogsDTO {
    @NotEmpty
    @Size(max = 100)
    private List<@NotNull @Valid LogOfflineDTO> eventos;

    public List<LogOfflineDTO> getEventos() {
        return eventos;
    }

    public void setEventos(List<LogOfflineDTO> eventos) {
        this.eventos = eventos;
    }

}

