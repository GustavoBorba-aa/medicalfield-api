package br.com.medicalfield.api.controller;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import br.com.medicalfield.api.dto.MedicamentoDTO;
import br.com.medicalfield.api.entity.*;
import br.com.medicalfield.api.service.MedicamentoService;

@RestController
public class MedicamentoController {
    private final MedicamentoService service;
    public MedicamentoController(MedicamentoService service) { this.service = service; }
    @GetMapping("/medicamento") public List<Medicamento> listar() { return service.listar(); }
    @GetMapping("/regra") public List<RegraSeguranca> regras() { return service.listarRegras(); }
    @PostMapping("/medicamento") @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Medicamento> criar(@Valid @RequestBody MedicamentoDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(dto));
    }
}

