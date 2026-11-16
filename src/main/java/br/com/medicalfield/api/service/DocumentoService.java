package br.com.medicalfield.api.service;

import java.util.UUID;
import org.springframework.stereotype.Service;
import br.com.medicalfield.api.entity.Atendimento;
import br.com.medicalfield.api.integration.*;
import br.com.medicalfield.api.security.*;

@Service
public class DocumentoService {
    private final AtendimentoService atendimentoService;
    private final ExternalServiceClient client;
    private final TokenService tokens;
    private final UsuarioAtual usuarioAtual;
    private final IdempotenciaService idempotencia;
    public DocumentoService(AtendimentoService service, ExternalServiceClient client, TokenService tokens, UsuarioAtual atual, IdempotenciaService idempotencia) {
        this.atendimentoService = service; this.client = client; this.tokens = tokens; this.usuarioAtual = atual; this.idempotencia = idempotencia;
    }
    public FichaAtendimento montarFicha(UUID id) {
        Atendimento atendimento = atendimentoService.buscar(id);
        return new FichaAtendimento.Builder().pessoa(atendimento.getProntuario().getPessoa())
            .prontuario(atendimento.getProntuario()).atendimento(atendimento).profissional(atendimento.getProfissional()).build();
    }
    public byte[] gerarPdf(UUID id) { return client.pdf(montarFicha(id), tokens.issue(usuarioAtual.getProfissional())); }
    public String enviarEmail(UUID id, String destinatario, UUID chave) {
        return idempotencia.executar(chave, "EMAIL_" + id, destinatario, String.class, () -> {
            byte[] pdf = gerarPdf(id);
            client.email(destinatario, id, pdf, tokens.issue(usuarioAtual.getProfissional()), chave);
            return "Envio solicitado ao serviço de e-mail";
        });
    }
}

