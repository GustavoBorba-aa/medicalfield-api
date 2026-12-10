package br.com.medicalfield.api.controller;

import java.util.*;

import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import br.com.medicalfield.api.entity.Pessoa;
import br.com.medicalfield.api.dto.PessoaDTO;
import br.com.medicalfield.api.service.*;

@RestController
@RequestMapping("/pessoa")
public class PessoaController {
    private final PessoaService service;
    private final IdempotenciaService idempotencia;

    public PessoaController(PessoaService service, IdempotenciaService idempotencia) {
        this.service = service;
        this.idempotencia = idempotencia;
    }

    @GetMapping
    public List<Pessoa> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public Pessoa buscar(@PathVariable UUID id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<Pessoa> criar(@Valid @RequestBody PessoaDTO dto, @RequestHeader("Idempotency-Key") UUID chave) {
        Pessoa resultado = idempotencia.executar(chave, "PESSOA_CRIAR", dto, Pessoa.class, () -> service.criar(dto));
        return ResponseEntity.status(HttpStatus.CREATED).body(resultado);
    }

    @PutMapping("/{id}")
    public Pessoa atualizar(@PathVariable UUID id, @Valid @RequestBody PessoaDTO dto, @RequestHeader("Idempotency-Key") UUID chave) {
        dto.setId(id);
        return idempotencia.executar(chave, "PESSOA_ATUALIZAR", dto, Pessoa.class, () -> service.atualizar(id, dto));
    }
}

