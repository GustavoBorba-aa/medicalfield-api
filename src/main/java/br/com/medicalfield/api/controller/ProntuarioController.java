package br.com.medicalfield.api.controller;

import java.util.*;

import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import br.com.medicalfield.api.entity.Prontuario;
import br.com.medicalfield.api.dto.ProntuarioDTO;
import br.com.medicalfield.api.service.*;

@RestController
@RequestMapping("/prontuario")
public class ProntuarioController {
    private final ProntuarioService service;
    private final IdempotenciaService idempotencia;

    public ProntuarioController(ProntuarioService service, IdempotenciaService idempotencia) {
        this.service = service;
        this.idempotencia = idempotencia;
    }

    @GetMapping
    public List<Prontuario> listar() {
        return service.listar();
    }

    // Nesta rota, o ID identifica a pessoa, como no enunciado.
    @GetMapping("/{id}")
    public List<Prontuario> porPessoa(@PathVariable UUID id) {
        return service.buscarPorPessoa(id);
    }

    @PostMapping
    public ResponseEntity<Prontuario> criar(@Valid @RequestBody ProntuarioDTO dto, @RequestHeader("Idempotency-Key") UUID chave) {
        Prontuario resultado = idempotencia.executar(chave, "PRONTUARIO_CRIAR", dto, Prontuario.class, () -> service.criar(dto));
        return ResponseEntity.status(HttpStatus.CREATED).body(resultado);
    }

    @PutMapping("/{id}")
    public Prontuario atualizar(@PathVariable UUID id, @Valid @RequestBody ProntuarioDTO dto, @RequestHeader("Idempotency-Key") UUID chave) {
        dto.setId(id);
        return idempotencia.executar(chave, "PRONTUARIO_ATUALIZAR", dto, Prontuario.class, () -> service.atualizar(id, dto));
    }
}

