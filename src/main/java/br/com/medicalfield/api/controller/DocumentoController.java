package br.com.medicalfield.api.controller;

import java.util.UUID;

import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import br.com.medicalfield.api.dto.EmailDTO;
import br.com.medicalfield.api.service.DocumentoService;

@RestController
public class DocumentoController {
    private final DocumentoService service;

    public DocumentoController(DocumentoService service) {
        this.service = service;
    }

    @GetMapping("/atendimento/{id}/pdf")
    public ResponseEntity<byte[]> pdf(@PathVariable UUID id) {
        return respostaPdf(id, service.gerarPdf(id));
    }

    @PostMapping("/atendimento/{id}/email")
    public String email(@PathVariable UUID id, @Valid @RequestBody EmailDTO dto, @RequestHeader("Idempotency-Key") UUID chave) {
        return service.enviarEmail(id, dto.getDestinatario(), chave);
    }

    public static ResponseEntity<byte[]> respostaPdf(UUID id, byte[] bytes) {
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).header(HttpHeaders.CONTENT_DISPOSITION,
                ContentDisposition.attachment().filename("atendimento-" + id + ".pdf").build().toString()).body(bytes);
    }
}

