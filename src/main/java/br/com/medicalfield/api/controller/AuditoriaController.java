package br.com.medicalfield.api.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import br.com.medicalfield.api.entity.*;
import br.com.medicalfield.api.repository.*;

@RestController
@RequestMapping("/auditoria")
@PreAuthorize("hasRole('ADMIN')")
public class AuditoriaController {
    private final LogAcessoRepository acessos;
    private final AuditoriaClinicaRepository alteracoes;
    private final LogOfflineRepository offline;

    public AuditoriaController(LogAcessoRepository acessos, AuditoriaClinicaRepository alteracoes, LogOfflineRepository offline) {
        this.acessos = acessos;
        this.alteracoes = alteracoes;
        this.offline = offline;
    }

    @GetMapping("/acessos")
    public List<LogAcesso> acessos() {
        return acessos.findTop200ByOrderByDataHoraDesc();
    }

    @GetMapping("/clinica")
    public List<AuditoriaClinica> clinica() {
        return alteracoes.findTop200ByOrderByOcorridoEmDesc();
    }

    @GetMapping("/offline")
    public List<LogOffline> offline() {
        return offline.findTop200ByOrderByOcorridoEmDesc();
    }
}

