package br.com.medicalfield.api.audit;

import java.time.Instant;
import java.util.UUID;

/**
 * Evento sem senha, token, query string ou conteúdo de prontuário.
 */
public record AccessEvent(Instant dataHora, String ipCliente, UUID profissionalId, String metodo, String rota,
                          int statusCode, long duracaoMs) {
}
