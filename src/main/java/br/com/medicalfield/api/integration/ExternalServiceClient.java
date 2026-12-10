package br.com.medicalfield.api.integration;

import java.io.*;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import br.com.medicalfield.api.exception.RegraNegocioException;
import br.com.medicalfield.api.service.JsonService;

/**
 * Adapter: traduz o modelo Java para os contratos HTTP dos serviços Python e Node.js.
 */
@Component
public class ExternalServiceClient {
    private final String pdfUrl, emailUrl;
    private final JsonService json;
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();

    public ExternalServiceClient(@Value("${app.pdf-url:http://127.0.0.1:8001}") String pdf,
                                 @Value("${app.email-url:http://127.0.0.1:3001}") String email, JsonService j) {
        pdfUrl = pdf.replaceAll("/+$", "");
        emailUrl = email.replaceAll("/+$", "");
        json = j;
    }

    public byte[] pdf(FichaAtendimento report, String token) {
        byte[] bytes = post(pdfUrl + "/documentos/ficha", report, token, null, 10 * 1024 * 1024);
        if (bytes.length < 5 || !new String(bytes, 0, 5, StandardCharsets.US_ASCII).equals("%PDF-"))
            throw new RegraNegocioException(502, "O serviço de documentos não retornou um PDF válido");
        return bytes;
    }

    public void email(String destinatario, UUID atendimento, byte[] pdf, String token, UUID key) {
        Map<String, Object> body = Map.of("destinatario", destinatario, "assunto", "Ficha de atendimento MedicalField",
                "arquivo", Map.of("nome", "atendimento-" + atendimento + ".pdf", "contentType", "application/pdf", "base64", Base64.getEncoder().encodeToString(pdf)));
        post(emailUrl + "/notificacoes/email", body, token, key, 1024 * 1024);
    }

    private byte[] post(String url, Object data, String token, UUID key, int maxBytes) {
        try {
            var builder = HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(15))
                    .header("Authorization", "Bearer " + token).header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json.escrever(data), StandardCharsets.UTF_8));
            if (key != null) builder.header("Idempotency-Key", key.toString());
            if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes atual)
                builder.header("X-Forwarded-For", atual.getRequest().getRemoteAddr());
            var response = client.send(builder.build(), HttpResponse.BodyHandlers.ofInputStream());
            try (InputStream body = response.body()) {
                if (response.statusCode() < 200 || response.statusCode() >= 300) {
                    int codigo = response.statusCode();
                    String mensagem = "O serviço externo recusou a solicitação";
                    byte[] detalhe = body.readNBytes(16384);
                    try {
                        var erro = json.ler(new String(detalhe, StandardCharsets.UTF_8)).get("erro");
                        if (erro != null && erro.isTextual()) mensagem = erro.asText();
                    } catch (RuntimeException ignorado) { /* Resposta externa sem JSON válido. */ }
                    int status = Set.of(400, 401, 403, 409, 413, 503).contains(codigo) ? codigo : codigo == 422 ? 400 : 502;
                    throw new RegraNegocioException(status, mensagem);
                }
                byte[] result = body.readNBytes(maxBytes + 1);
                if (result.length > maxBytes)
                    throw new RegraNegocioException(502, "Resposta do serviço externo excedeu o limite permitido");
                return result;
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RegraNegocioException(503, "Solicitação interrompida");
        } catch (IOException e) {
            throw new RegraNegocioException(503, "Serviço de PDF ou e-mail indisponível");
        }
    }
}
