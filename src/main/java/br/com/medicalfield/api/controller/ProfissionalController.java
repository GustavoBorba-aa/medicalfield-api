package br.com.medicalfield.api.controller;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import br.com.medicalfield.api.entity.Profissional;
import br.com.medicalfield.api.dto.ProfissionalDTO;
import br.com.medicalfield.api.service.ProfissionalService;

@RestController
@RequestMapping("/profissional")
@PreAuthorize("hasRole('ADMIN')")
public class ProfissionalController {
    private final ProfissionalService service;

    public ProfissionalController(ProfissionalService service) {
        this.service = service;
    }

    @GetMapping
    public List<Profissional> listar() {
        return service.listar();
    }

    @PostMapping
    public ResponseEntity<Profissional> criar(@Valid @RequestBody ProfissionalDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(dto));
    }
}

