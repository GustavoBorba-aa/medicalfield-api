package br.com.medicalfield.api;

import static org.junit.jupiter.api.Assertions.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.atomic.AtomicReference;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.*;
import tools.jackson.databind.json.JsonMapper;
import br.com.medicalfield.api.service.JsonService;
import br.com.medicalfield.api.entity.*;
import br.com.medicalfield.api.integration.*;
import br.com.medicalfield.api.exception.RegraNegocioException;

/** Testa os contratos de integração com servidores locais simulados, sem e-mail real. */
class DocumentoClientTests {
    private HttpServer server;
    private final JsonService json=new JsonService(JsonMapper.builder().findAndAddModules().build());
    private final byte[] pdf="%PDF-1.4\nDocumento ficticio de teste".getBytes(StandardCharsets.US_ASCII);
    @BeforeEach void preparar() throws Exception { server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0); }
    @AfterEach void encerrar() { server.stop(0); }
    ExternalServiceClient client() {
        String url="http://127.0.0.1:"+server.getAddress().getPort(); return new ExternalServiceClient(url,url,json);
    }
    FichaAtendimento ficha() {
        Pessoa pessoa=new Pessoa(); pessoa.setNome("Pessoa fictícia");
        Prontuario prontuario=new Prontuario(); prontuario.setPessoa(pessoa);
        Profissional profissional=new Profissional(); profissional.setNome("Profissional fictício");
        Atendimento atendimento=new Atendimento(); atendimento.setProntuario(prontuario); atendimento.setProfissional(profissional);
        return new FichaAtendimento.Builder().pessoa(pessoa).prontuario(prontuario).atendimento(atendimento).profissional(profissional).build();
    }
    @Test void encaminhaTokenPdfAnexoEChaveDeIdempotencia() {
        AtomicReference<String> authorization=new AtomicReference<>(),key=new AtomicReference<>(),body=new AtomicReference<>();
        server.createContext("/documentos/ficha",exchange->{
            authorization.set(exchange.getRequestHeaders().getFirst("Authorization")); exchange.getRequestBody().readAllBytes();
            exchange.sendResponseHeaders(200,pdf.length); exchange.getResponseBody().write(pdf); exchange.close();
        });
        server.createContext("/notificacoes/email",exchange->{
            key.set(exchange.getRequestHeaders().getFirst("Idempotency-Key")); body.set(new String(exchange.getRequestBody().readAllBytes(),StandardCharsets.UTF_8));
            exchange.sendResponseHeaders(202,-1); exchange.close();
        });
        server.start();
        byte[] recebido=client().pdf(ficha(),"token-ficticio");
        assertArrayEquals(pdf,recebido); assertEquals("Bearer token-ficticio",authorization.get());
        UUID chave=UUID.randomUUID(); client().email("teste@example.invalid",UUID.randomUUID(),recebido,"token-ficticio",chave);
        assertEquals(chave.toString(),key.get());
        assertArrayEquals(pdf,Base64.getDecoder().decode(json.ler(body.get()).get("arquivo").get("base64").asText()));
    }
    @Test void retornoQueNaoEPdfGeraErro() {
        server.createContext("/documentos/ficha",exchange->{
            exchange.getRequestBody().readAllBytes(); byte[] erro="nao e PDF".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200,erro.length); exchange.getResponseBody().write(erro); exchange.close();
        }); server.start();
        RegraNegocioException erro=assertThrows(RegraNegocioException.class,()->client().pdf(ficha(),"token-ficticio"));
        assertEquals(502,erro.getStatus());
    }
    @Test void builderExigeTodasAsPartesDaFicha() {
        assertThrows(NullPointerException.class,()->new FichaAtendimento.Builder().build());
    }
}
