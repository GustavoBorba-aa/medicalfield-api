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

    public DocumentoService(AtendimentoService service, ExternalServiceClient client, TokenService tokens, UsuarioAtual atual) {
        this.atendimentoService = service;
        this.client = client;
        this.tokens = tokens;
        this.usuarioAtual = atual;
    }

    public FichaAtendimento montarFicha(UUID id) {
        Atendimento atendimento = atendimentoService.buscar(id);
        return new FichaAtendimento.Builder().pessoa(atendimento.getProntuario().getPessoa())
                .prontuario(atendimento.getProntuario()).atendimento(atendimento).profissional(atendimento.getProfissional()).build();
    }

    public byte[] gerarPdf(UUID id) {
        return client.pdf(montarFicha(id), tokens.issue(usuarioAtual.getProfissional()));
    }

    public String enviarEmail(UUID id, String destinatario, UUID chave) {
        // A Node.js persiste e confirma a chave de envio. Nenhuma transação Java
        // fica aberta durante a geração remota do documento ou a comunicação SMTP.
        byte[] pdf = gerarPdf(id);
        client.email(destinatario, id, pdf, tokens.issue(usuarioAtual.getProfissional()), chave);
        return "E-mail aceito pelo servidor SMTP com a ficha em anexo";
    }
}

