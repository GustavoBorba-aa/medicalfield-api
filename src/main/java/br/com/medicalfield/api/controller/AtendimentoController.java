package br.com.medicalfield.api.controller;

import java.util.*;

import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import br.com.medicalfield.api.entity.Atendimento;
import br.com.medicalfield.api.dto.AtendimentoDTO;
import br.com.medicalfield.api.service.*;

@RestController
@RequestMapping("/atendimento")
public class AtendimentoController {
    private final AtendimentoService service;
    private final IdempotenciaService idempotencia;

    public AtendimentoController(AtendimentoService service, IdempotenciaService idempotencia) {
        this.service = service;
        this.idempotencia = idempotencia;
    }

    @GetMapping
    public List<Atendimento> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public List<Atendimento> porPessoa(@PathVariable UUID id) {
        return service.buscarPorPessoa(id);
    }

    @GetMapping("/detalhe/{id}")
    public Atendimento detalhe(@PathVariable UUID id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<Atendimento> criar(@Valid @RequestBody AtendimentoDTO dto, @RequestHeader("Idempotency-Key") UUID chave) {
        Atendimento resultado = idempotencia.executar(chave, "ATENDIMENTO_CRIAR", dto, Atendimento.class, () -> service.criar(dto));
        return ResponseEntity.status(HttpStatus.CREATED).body(resultado);
    }

    @PutMapping("/{id}")
    public Atendimento atualizar(@PathVariable UUID id, @Valid @RequestBody AtendimentoDTO dto, @RequestHeader("Idempotency-Key") UUID chave) {
        dto.setId(id);
        return idempotencia.executar(chave, "ATENDIMENTO_ATUALIZAR", dto, Atendimento.class, () -> service.atualizar(id, dto));
    }
}

