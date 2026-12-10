package br.com.medicalfield.api.controller;

import java.util.*;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import br.com.medicalfield.api.dto.*;
import br.com.medicalfield.api.sync.SincronizacaoFacade;
import br.com.medicalfield.api.service.LogOfflineService;

@RestController
public class SincronizacaoController {
    private final SincronizacaoFacade facade;
    private final LogOfflineService logs;

    public SincronizacaoController(SincronizacaoFacade facade, LogOfflineService logs) {
        this.facade = facade;
        this.logs = logs;
    }

    @GetMapping("/sync")
    public SnapshotDTO receber() {
        return facade.receberDados();
    }

    @PostMapping("/sync")
    public List<ResultadoSyncDTO> enviar(@Valid @RequestBody LoteSyncDTO dto) {
        return facade.enviarDados(dto);
    }

    @PostMapping("/log")
    public Map<String, Integer> logs(@Valid @RequestBody LoteLogsDTO dto) {
        int recebidos = logs.receber(dto);
        return Map.of("recebidos", recebidos, "repetidos", dto.getEventos().size() - recebidos);
    }
}

