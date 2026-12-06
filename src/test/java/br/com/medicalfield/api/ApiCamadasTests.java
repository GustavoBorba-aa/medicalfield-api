package br.com.medicalfield.api;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import java.util.*;
import java.math.BigDecimal;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.security.crypto.password.PasswordEncoder;
import br.com.medicalfield.api.entity.*;
import br.com.medicalfield.api.repository.*;
import br.com.medicalfield.api.security.TokenService;
import br.com.medicalfield.api.service.JsonService;

@SpringBootTest(properties={
    "spring.datasource.url=jdbc:h2:mem:camadas;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
    "spring.datasource.username=sa", "spring.datasource.password=", "spring.jpa.hibernate.ddl-auto=create-drop",
    "spring.jpa.open-in-view=false", "app.jwt.key-directory=target/chaves-teste", "app.bootstrap.credential=", "app.bootstrap.password=",
    "app.local-demo.enabled=false"})
@AutoConfigureMockMvc
class ApiCamadasTests {
    @Autowired MockMvc mvc;
    @Autowired JsonService json;
    @Autowired PasswordEncoder encoder;
    @Autowired TokenService tokens;
    @Autowired ProfissionalRepository profissionais;
    @Autowired PessoaRepository pessoas;
    @Autowired ProntuarioRepository prontuarios;
    @Autowired AtendimentoRepository atendimentos;
    @Autowired MedicamentoRepository medicamentos;
    @Autowired LogAcessoRepository logs;
    @Autowired LogOfflineRepository logsOffline;
    @Autowired AuditoriaClinicaRepository auditorias;
    @Autowired OperacaoProcessadaRepository operacoes;
    @org.springframework.test.context.bean.override.mockito.MockitoSpyBean
    br.com.medicalfield.api.integration.ExternalServiceClient documentosExternos;
    String token, tokenAdmin;
    @BeforeEach void preparar() {
        logsOffline.deleteAll(); logs.deleteAll(); auditorias.deleteAll(); operacoes.deleteAll();
        atendimentos.deleteAll(); prontuarios.deleteAll(); pessoas.deleteAll(); medicamentos.deleteAll(); profissionais.deleteAll();
        String hash=encoder.encode("senha-exclusiva-teste");
        Profissional profissional=new Profissional(); profissional.setNome("Profissional fictício"); profissional.setTipoCredencial("COREN");
        profissional.setCredencial("COREN-TESTE"); profissional.setSenhaHash(hash); profissional=profissionais.saveAndFlush(profissional);
        Profissional admin=new Profissional(); admin.setNome("Administrador fictício"); admin.setTipoCredencial("SOCORRISTA");
        admin.setCredencial("ADMIN-TESTE"); admin.setSenhaHash(hash); admin.setAdministrador(true); admin=profissionais.saveAndFlush(admin);
        token=tokens.issue(profissional); tokenAdmin=tokens.issue(admin);
    }
    String corpo(Object valor) { return json.escrever(valor); }
    Map<String,Object> pessoa(UUID id,String nome) { return Map.of("id",id,"nome",nome); }
    org.springframework.test.web.servlet.ResultActions criarPessoa(UUID id,UUID chave,String nome) throws Exception {
        return mvc.perform(post("/pessoa").header("Authorization","Bearer "+token).header("Idempotency-Key",chave)
            .contentType("application/json").content(corpo(pessoa(id,nome))));
    }
    @Test void clienteWebCarregaEApiClinicaContinuaProtegida() throws Exception {
        mvc.perform(get("/cliente/index.html")).andExpect(status().isOk());
        mvc.perform(get("/cliente/sw.js")).andExpect(status().isOk());
        mvc.perform(get("/pessoa")).andExpect(status().isUnauthorized());
        mvc.perform(get("/sync")).andExpect(status().isUnauthorized());
        mvc.perform(post("/cliente/index.html")).andExpect(status().isUnauthorized());
    }
    @Test void faviconsPublicosNaoLiberamAsRotasDaApi() throws Exception {
        var svg=mvc.perform(get("/favicon.svg")).andExpect(status().isOk()).andReturn();
        assertTrue(svg.getResponse().getContentType().startsWith("image/svg+xml"));
        assertTrue(svg.getResponse().getContentAsString().contains("<svg"));
        var ico=mvc.perform(get("/favicon.ico")).andExpect(status().isOk()).andReturn();
        assertArrayEquals(new byte[]{0,0,1,0},Arrays.copyOf(ico.getResponse().getContentAsByteArray(),4));
        mvc.perform(post("/favicon.ico")).andExpect(status().isUnauthorized());
        mvc.perform(get("/atendimento")).andExpect(status().isUnauthorized());
    }
    @Test void loginNaoDevolveSenhaEPermiteConsultarPerfil() throws Exception {
        var resposta=mvc.perform(post("/auth/login").contentType("application/json")
            .content(corpo(Map.of("credencial","coren-teste","senha","senha-exclusiva-teste"))))
            .andExpect(status().isOk()).andExpect(jsonPath("$.profissional.senhaHash").doesNotExist()).andReturn();
        String novoToken=json.ler(resposta.getResponse().getContentAsString()).get("token").asText();
        mvc.perform(get("/auth/me").header("Authorization","Bearer "+novoToken)).andExpect(status().isOk()).andExpect(jsonPath("$.credencial").value("COREN-TESTE"));
    }
    @Test void acessoSemLoginESenhaIncorretaGeram401EAuditoria() throws Exception {
        mvc.perform(get("/pessoa")).andExpect(status().isUnauthorized());
        mvc.perform(post("/auth/login").contentType("application/json").content(corpo(Map.of("credencial","COREN-TESTE","senha","incorreta"))))
            .andExpect(status().isUnauthorized());
        assertEquals(2,logs.findAll().stream().filter(l->l.getStatusCode()==401).count());
    }
    @Test void usuarioComumNaoCadastraProfissional() throws Exception {
        mvc.perform(post("/profissional").header("Authorization","Bearer "+token).contentType("application/json")
            .content(corpo(Map.of("nome","Outro profissional","tipoCredencial","CRM","credencial","CRM-TESTE","senha","senha-apenas-teste"))))
            .andExpect(status().isForbidden());
    }
    @Test void tokenAlteradoEProfissionalDesativadoSaoRecusados() throws Exception {
        String[] partes=token.split("\\."); partes[2]=(partes[2].startsWith("A")?"B":"A")+partes[2].substring(1);
        mvc.perform(get("/pessoa").header("Authorization","Bearer "+String.join(".",partes))).andExpect(status().isUnauthorized());
        var profissional=profissionais.findByCredencial("COREN-TESTE").orElseThrow(); profissional.setAtivo(false); profissionais.saveAndFlush(profissional);
        mvc.perform(get("/pessoa").header("Authorization","Bearer "+token)).andExpect(status().isUnauthorized());
    }
    @Test void criarEConsultarPessoaUsaEntityRepositoryServiceController() throws Exception {
        UUID id=UUID.randomUUID();
        criarPessoa(id,UUID.randomUUID(),"Paciente fictício").andExpect(status().isCreated()).andExpect(jsonPath("$.versao").value(0));
        mvc.perform(get("/pessoa/"+id).header("Authorization","Bearer "+token)).andExpect(status().isOk()).andExpect(jsonPath("$.nome").value("Paciente fictício"));
        assertEquals(1,auditorias.count());
    }
    @Test void repeticaoNaoDuplicaEChaveNaoPodeMudarConteudo() throws Exception {
        UUID id=UUID.randomUUID(),chave=UUID.randomUUID();
        criarPessoa(id,chave,"Paciente fictício").andExpect(status().isCreated());
        criarPessoa(id,chave,"Paciente fictício").andExpect(status().isCreated());
        criarPessoa(id,chave,"Outro nome").andExpect(status().isConflict());
        assertEquals(1,pessoas.count()); assertEquals(1,auditorias.count());
    }
    @Test void atualizacaoComVersaoAntigaNaoSobrescreveDados() throws Exception {
        UUID id=UUID.randomUUID(); criarPessoa(id,UUID.randomUUID(),"Nome inicial").andExpect(status().isCreated());
        mvc.perform(put("/pessoa/"+id).header("Authorization","Bearer "+token).header("Idempotency-Key",UUID.randomUUID())
            .contentType("application/json").content(corpo(Map.of("nome","Nome novo","versao",0))))
            .andExpect(status().isOk()).andExpect(jsonPath("$.versao").value(1));
        mvc.perform(put("/pessoa/"+id).header("Authorization","Bearer "+token).header("Idempotency-Key",UUID.randomUUID())
            .contentType("application/json").content(corpo(Map.of("nome","Versão antiga","versao",0))))
            .andExpect(status().isConflict()).andExpect(jsonPath("$.registroAtual.versao").value(1));
        assertEquals("Nome novo",pessoas.findById(id).orElseThrow().getNome());
    }
    @Test void sincronizaPessoaProntuarioAtendimentoSemDuplicarEComAtorAutenticado() throws Exception {
        UUID pessoa=UUID.randomUUID(),prontuario=UUID.randomUUID(),atendimento=UUID.randomUUID();
        List<?> lote=List.of(
            Map.of("operacaoId",UUID.randomUUID(),"tipo","PESSOA","id",pessoa,"dados",Map.of("nome","Pessoa fictícia")),
            Map.of("operacaoId",UUID.randomUUID(),"tipo","PRONTUARIO","id",prontuario,"dados",Map.of("pessoaId",pessoa,"alergias","Não informadas","historico","Não informado")),
            Map.of("operacaoId",UUID.randomUUID(),"tipo","ATENDIMENTO","id",atendimento,"dados",Map.of("prontuarioId",prontuario,"ocorridoEm","2026-01-01T10:00:00Z","glasgow",15,"protocoloTriagem","START","classificacao","VERDE","observacoes","Caso fictício")));
        for(int i=0;i<2;i++) mvc.perform(post("/sync").header("Authorization","Bearer "+token).contentType("application/json").content(corpo(Map.of("operacoes",lote))))
            .andExpect(status().isOk()).andExpect(jsonPath("$[2].status").value("SINCRONIZADO"));
        assertEquals(1,atendimentos.count()); assertEquals(3,auditorias.count());
        assertEquals("COREN-TESTE",atendimentos.findById(atendimento).orElseThrow().getProfissional().getCredencial());
        mvc.perform(get("/sync").header("Authorization","Bearer "+token)).andExpect(status().isOk()).andExpect(jsonPath("$.pessoas[0].id").value(pessoa.toString()));
        mvc.perform(get("/atendimento/"+pessoa).header("Authorization","Bearer "+token)).andExpect(status().isOk()).andExpect(jsonPath("$[0].profissional.senhaHash").doesNotExist());
        var login=mvc.perform(post("/login").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf())
            .param("username","ADMIN-TESTE").param("password","senha-exclusiva-teste")).andExpect(status().is3xxRedirection()).andReturn();
        var session=(org.springframework.mock.web.MockHttpSession)login.getRequest().getSession(false);
        mvc.perform(get("/portal/atendimento/"+atendimento).session(session)).andExpect(status().isOk())
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.content().string(org.hamcrest.Matchers.containsString("Caso fictício")));
    }
    @Test void falhaEmUmaOperacaoNaoImpedeAsOutras() throws Exception {
        var lote=List.of(
            Map.of("operacaoId",UUID.randomUUID(),"tipo","PRONTUARIO","id",UUID.randomUUID(),"dados",Map.of("pessoaId",UUID.randomUUID(),"alergias","","historico","")),
            Map.of("operacaoId",UUID.randomUUID(),"tipo","PESSOA","id",UUID.randomUUID(),"dados",Map.of("nome","Pessoa fictícia")));
        mvc.perform(post("/sync").header("Authorization","Bearer "+token).contentType("application/json").content(corpo(Map.of("operacoes",lote))))
            .andExpect(status().isOk()).andExpect(jsonPath("$[0].status").value("ERRO")).andExpect(jsonPath("$[1].status").value("SINCRONIZADO"));
        assertEquals(1,operacoes.count());
    }
    @Test void logsOfflineRepetidosNaoSaoDuplicados() throws Exception {
        var lote=Map.of("eventos",List.of(Map.of("eventoId",UUID.randomUUID(),"ocorridoEm","2026-01-01T10:00:00Z","acao","REGISTRAR_ATENDIMENTO")));
        mvc.perform(post("/log").header("Authorization","Bearer "+token).contentType("application/json").content(corpo(lote))).andExpect(status().isOk()).andExpect(jsonPath("$.recebidos").value(1));
        mvc.perform(post("/log").header("Authorization","Bearer "+token).contentType("application/json").content(corpo(lote))).andExpect(status().isOk()).andExpect(jsonPath("$.repetidos").value(1));
    }
    @Test void validacoesRetornam400() throws Exception {
        criarPessoa(UUID.randomUUID(),UUID.randomUUID()," ").andExpect(status().isBadRequest());
        mvc.perform(post("/pessoa").header("Authorization","Bearer "+token).contentType("application/json").content(corpo(Map.of("nome","Teste"))))
            .andExpect(status().isBadRequest());
    }
    @Test void reenviosSimultaneosGeramUmRegistro() throws Exception {
        UUID id=UUID.randomUUID(),chave=UUID.randomUUID();
        try(var executor=java.util.concurrent.Executors.newFixedThreadPool(4)) {
            List<java.util.concurrent.Callable<Integer>> chamadas=new ArrayList<>();
            for(int i=0;i<4;i++) chamadas.add(()->criarPessoa(id,chave,"Pessoa fictícia").andReturn().getResponse().getStatus());
            for(var resposta:executor.invokeAll(chamadas)) assertEquals(201,resposta.get());
        }
        assertEquals(1,pessoas.count()); assertEquals(1,auditorias.count());
    }
    @Test void portalTemLoginConsultaEProtecaoCsrf() throws Exception {
        mvc.perform(get("/login")).andExpect(status().isOk())
            .andExpect(content().string(org.hamcrest.Matchers.containsString("Acessar o portal")));
        var login=mvc.perform(post("/login").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf())
            .param("username","ADMIN-TESTE").param("password","senha-exclusiva-teste"))
            .andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/portal")).andReturn();
        var session=(org.springframework.mock.web.MockHttpSession)login.getRequest().getSession(false);
        mvc.perform(get("/portal").session(session)).andExpect(status().isOk())
            .andExpect(content().string(org.hamcrest.Matchers.containsString("Painel de atendimentos")));
        mvc.perform(post("/logout").session(session)).andExpect(status().isForbidden());
        mvc.perform(post("/logout").session(session).with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()))
            .andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/login?saiu"));
    }
    @Autowired RegraSegurancaRepository regras;

    @Test void portalPaginaListasSemPerderContagemOuRepetirPessoas() throws Exception {
        for (int i = 0; i < 23; i++) {
            Pessoa pessoa = new Pessoa(); pessoa.setNome("Pessoa fictícia " + i); pessoas.saveAndFlush(pessoa);
        }
        var primeira = mvc.perform(get("/portal").with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user("ADMIN-TESTE").roles("ADMIN")))
            .andExpect(status().isOk()).andReturn();
        var segunda = mvc.perform(get("/portal").param("paginaPessoas", "1")
            .with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user("ADMIN-TESTE").roles("ADMIN")))
            .andExpect(status().isOk()).andReturn();
        var pagina = (org.springframework.data.domain.Page<?>) primeira.getModelAndView().getModel().get("pessoasPagina");
        var finalPagina = (org.springframework.data.domain.Page<?>) segunda.getModelAndView().getModel().get("pessoasPagina");
        assertEquals(23, pagina.getTotalElements()); assertEquals(20, pagina.getNumberOfElements());
        assertEquals(3, finalPagina.getNumberOfElements());
        var ids = pagina.getContent().stream().map(p -> ((Pessoa) p).getId()).toList();
        assertTrue(finalPagina.getContent().stream().map(p -> ((Pessoa) p).getId()).noneMatch(ids::contains));
    }

    @Test void envioRemotoNaoMantemTransacaoJavaEEncaminhaAMesmaChaveNoReenvio() throws Exception {
        var dados = criarProntuario();
        mvc.perform(post("/atendimento").header("Authorization", "Bearer " + token)
            .header("Idempotency-Key", UUID.randomUUID()).contentType("application/json").content(corpo(dados)))
            .andExpect(status().isCreated());
        UUID id = (UUID) dados.get("id"), chave = UUID.randomUUID();
        org.mockito.Mockito.doAnswer(chamada -> {
            assertFalse(org.springframework.transaction.support.TransactionSynchronizationManager.isActualTransactionActive());
            return "%PDF-1.4 teste fictício".getBytes(java.nio.charset.StandardCharsets.UTF_8);
        }).when(documentosExternos).pdf(org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.anyString());
        org.mockito.Mockito.doAnswer(chamada -> {
            assertFalse(org.springframework.transaction.support.TransactionSynchronizationManager.isActualTransactionActive());
            assertEquals(chave, chamada.getArgument(4));
            return null;
        }).when(documentosExternos).email(org.mockito.ArgumentMatchers.anyString(), org.mockito.ArgumentMatchers.eq(id),
            org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.anyString(), org.mockito.ArgumentMatchers.eq(chave));
        for (int i = 0; i < 2; i++) mvc.perform(post("/atendimento/" + id + "/email")
            .header("Authorization", "Bearer " + token).header("Idempotency-Key", chave).contentType("application/json")
            .content(corpo(Map.of("destinatario", "ficticio@example.invalid")))).andExpect(status().isOk());
        org.mockito.Mockito.verify(documentosExternos, org.mockito.Mockito.times(2)).email(org.mockito.ArgumentMatchers.anyString(),
            org.mockito.ArgumentMatchers.eq(id), org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.anyString(), org.mockito.ArgumentMatchers.eq(chave));
    }

    Map<String, Object> criarProntuario() throws Exception {
        UUID pessoa = UUID.randomUUID();
        UUID prontuario = UUID.randomUUID();
        criarPessoa(pessoa, UUID.randomUUID(), "Paciente de demonstração").andExpect(status().isCreated());
        mvc.perform(post("/prontuario").header("Authorization", "Bearer " + token)
            .header("Idempotency-Key", UUID.randomUUID()).contentType("application/json")
            .content(corpo(Map.of("id", prontuario, "pessoaId", pessoa, "alergias", "Não informadas", "historico", "Demonstração"))))
            .andExpect(status().isCreated());
        return new LinkedHashMap<>(Map.of("id", UUID.randomUUID(), "prontuarioId", prontuario,
            "ocorridoEm", "2026-11-10T12:00:00Z", "glasgow", 15, "protocoloTriagem", "START",
            "classificacao", "VERDE", "observacoes", "Atendimento fictício para estudo"));
    }

    @Test void atendimentoOnlinePreservaMedicamentoDoseERegistroDeAcesso() throws Exception {
        UUID medicamento = UUID.randomUUID();
        mvc.perform(post("/medicamento").header("Authorization", "Bearer " + tokenAdmin).contentType("application/json")
            .content(corpo(Map.of("id", medicamento, "nome", "Medicamento fictício", "apresentacao", "Demonstração", "unidade", "unidade"))))
            .andExpect(status().isCreated());
        var atendimento = criarProntuario();
        atendimento.put("medicamentos", List.of(Map.of("medicamentoId", medicamento, "dose", new BigDecimal("0.125"),
            "unidade", "unidade", "via", "DEMONSTRACAO", "administradoEm", "2026-11-10T12:00:00Z")));
        UUID chave = UUID.randomUUID();
        for (int i = 0; i < 2; i++) {
            mvc.perform(post("/atendimento").header("Authorization", "Bearer " + token)
                .header("Idempotency-Key", chave).contentType("application/json").content(corpo(atendimento)))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.medicamentos[0].dose").value(0.125));
        }
        mvc.perform(get("/atendimento/detalhe/" + atendimento.get("id")).header("Authorization", "Bearer " + token))
            .andExpect(status().isOk()).andExpect(jsonPath("$.medicamentos[0].dose").value(0.125))
            .andExpect(jsonPath("$.profissional.credencial").value("COREN-TESTE"));
        assertEquals(1, atendimentos.count());
        assertEquals(3, auditorias.count());
        var log = logs.findAll().stream().filter(l -> "/atendimento".equals(l.getRota())).findFirst().orElseThrow();
        assertEquals(201, log.getStatusCode());
        assertEquals("POST", log.getMetodo());
        assertNotNull(log.getProfissionalId());
        assertNotNull(log.getDataHora());
        assertNotNull(log.getIpCliente());
        assertTrue(log.getDuracaoMs() >= 0);
    }

    @Test void doseInvalidaNaSincronizacaoIdentificaCampoEPermiteCorrigirSemDuplicar() throws Exception {
        UUID medicamento = UUID.randomUUID();
        mvc.perform(post("/medicamento").header("Authorization", "Bearer " + tokenAdmin).contentType("application/json")
            .content(corpo(Map.of("id", medicamento, "nome", "Medicamento fictício", "apresentacao", "Demonstração", "unidade", "unidade"))))
            .andExpect(status().isCreated());
        var atendimento = criarProntuario();
        for (String dose : List.of("1000000000000", "0.1234567")) {
            atendimento.put("medicamentos", List.of(Map.of("medicamentoId", medicamento, "dose", new BigDecimal(dose),
                "unidade", "unidade", "via", "DEMONSTRACAO", "administradoEm", "2026-11-10T12:00:00Z")));
            var operacao = Map.of("operacaoId", UUID.randomUUID(), "id", atendimento.get("id"),
                "tipo", "ATENDIMENTO", "acao", "CRIAR", "dados", atendimento);
            mvc.perform(post("/sync").header("Authorization", "Bearer " + token).contentType("application/json")
                .content(corpo(Map.of("operacoes", List.of(operacao)))))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].status").value("ERRO"))
                .andExpect(jsonPath("$[0].codigo").value(400))
                .andExpect(jsonPath("$[0].erro").value("medicamentos[0].dose: A dose do medicamento aceita até 12 algarismos na parte inteira e 6 casas decimais"));
        }
        assertEquals(0, atendimentos.count());
        atendimento.put("medicamentos", List.of(Map.of("medicamentoId", medicamento, "dose", new BigDecimal("0.123456"),
            "unidade", "unidade", "via", "DEMONSTRACAO", "administradoEm", "2026-11-10T12:00:00Z")));
        var corrigida = Map.of("operacaoId", UUID.randomUUID(), "id", atendimento.get("id"),
            "tipo", "ATENDIMENTO", "acao", "CRIAR", "dados", atendimento);
        for (int i = 0; i < 2; i++) mvc.perform(post("/sync").header("Authorization", "Bearer " + token).contentType("application/json")
            .content(corpo(Map.of("operacoes", List.of(corrigida)))))
            .andExpect(status().isOk()).andExpect(jsonPath("$[0].status").value("SINCRONIZADO"))
            .andExpect(jsonPath("$[0].registro.medicamentos[0].dose").value(0.123456));
        assertEquals(1, atendimentos.count());
    }

    @Test void doseInvalidaNaRotaDiretaInformaCampoELimite() throws Exception {
        var atendimento = criarProntuario();
        atendimento.put("medicamentos", List.of(Map.of("medicamentoId", UUID.randomUUID(), "dose", new BigDecimal("0.1234567"),
            "unidade", "unidade", "via", "DEMONSTRACAO", "administradoEm", "2026-11-10T12:00:00Z")));
        mvc.perform(post("/atendimento").header("Authorization", "Bearer " + token)
            .header("Idempotency-Key", UUID.randomUUID()).contentType("application/json").content(corpo(atendimento)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.campos[0]").value("medicamentos[0].dose: A dose do medicamento aceita até 12 algarismos na parte inteira e 6 casas decimais"));
        assertEquals(0, atendimentos.count());
    }

    @Test void doseTextualDoClientePreservaPrecisaoDecimalCompleta() throws Exception {
        UUID medicamento = UUID.randomUUID();
        mvc.perform(post("/medicamento").header("Authorization", "Bearer " + tokenAdmin).contentType("application/json")
            .content(corpo(Map.of("id", medicamento, "nome", "Medicamento fictício", "apresentacao", "Demonstração", "unidade", "unidade"))))
            .andExpect(status().isCreated());
        var atendimento = criarProntuario();
        atendimento.put("medicamentos", List.of(Map.of("medicamentoId", medicamento, "dose", "999999999999.999999",
            "unidade", "unidade", "via", "DEMONSTRACAO", "administradoEm", "2026-11-10T12:00:00Z")));
        var operacao = Map.of("operacaoId", UUID.randomUUID(), "id", atendimento.get("id"), "tipo", "ATENDIMENTO", "acao", "CRIAR", "dados", atendimento);
        mvc.perform(post("/sync").header("Authorization", "Bearer " + token).contentType("application/json")
            .content(corpo(Map.of("operacoes", List.of(operacao)))))
            .andExpect(status().isOk()).andExpect(jsonPath("$[0].status").value("SINCRONIZADO"))
            .andExpect(content().string(org.hamcrest.Matchers.containsString("\"dose\":999999999999.999999")));
    }

    @Test void dadosNulosNoLoteNaoImpedemSincronizarProximaOperacao() throws Exception {
        var invalida = new LinkedHashMap<String, Object>();
        invalida.put("operacaoId", UUID.randomUUID());
        invalida.put("id", UUID.randomUUID());
        invalida.put("tipo", "PESSOA");
        invalida.put("dados", null);
        var valida = Map.of("operacaoId", UUID.randomUUID(), "id", UUID.randomUUID(), "tipo", "PESSOA",
            "dados", Map.of("nome", "Pessoa válida"));
        mvc.perform(post("/sync").header("Authorization", "Bearer " + token).contentType("application/json")
            .content(corpo(Map.of("operacoes", List.of(invalida, valida)))))
            .andExpect(status().isOk()).andExpect(jsonPath("$[0].codigo").value(400))
            .andExpect(jsonPath("$[0].status").value("ERRO"))
            .andExpect(jsonPath("$[1].status").value("SINCRONIZADO"));
        assertEquals(1, pessoas.count());
    }

    @Test void conflitoOfflineDevolveVersaoAtualEPermiteNovoEnvio() throws Exception {
        UUID id = UUID.randomUUID();
        criarPessoa(id, UUID.randomUUID(), "Nome inicial").andExpect(status().isCreated());
        var operacao = new LinkedHashMap<String, Object>(Map.of("operacaoId", UUID.randomUUID(), "id", id,
            "tipo", "PESSOA", "acao", "ATUALIZAR", "versaoBase", 5, "dados", Map.of("nome", "Nome revisado")));
        mvc.perform(post("/sync").header("Authorization", "Bearer " + token).contentType("application/json")
            .content(corpo(Map.of("operacoes", List.of(operacao)))))
            .andExpect(status().isOk()).andExpect(jsonPath("$[0].status").value("CONFLITO"))
            .andExpect(jsonPath("$[0].registro.versao").value(0));
        operacao.put("operacaoId", UUID.randomUUID());
        operacao.put("versaoBase", 0);
        for (int i = 0; i < 2; i++) {
            mvc.perform(post("/sync").header("Authorization", "Bearer " + token).contentType("application/json")
                .content(corpo(Map.of("operacoes", List.of(operacao)))))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].status").value("SINCRONIZADO"))
                .andExpect(jsonPath("$[0].registro.versao").value(1));
        }
        assertEquals("Nome revisado", pessoas.findById(id).orElseThrow().getNome());
        assertEquals(2, auditorias.count());
    }

    @Test void valoresZeroPodemSerRegistradosSemAceitarNegativos() throws Exception {
        var atendimento = criarProntuario();
        atendimento.put("sinaisVitais", Map.of("frequenciaCardiaca", 0, "frequenciaRespiratoria", 0,
            "pressaoSistolica", 0, "pressaoDiastolica", 0, "saturacao", 0, "glicemia", 0));
        mvc.perform(post("/atendimento").header("Authorization", "Bearer " + token)
            .header("Idempotency-Key", UUID.randomUUID()).contentType("application/json").content(corpo(atendimento)))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.sinaisVitais.frequenciaCardiaca").value(0));
        atendimento.put("id", UUID.randomUUID());
        atendimento.put("sinaisVitais", Map.of("frequenciaCardiaca", -1));
        mvc.perform(post("/atendimento").header("Authorization", "Bearer " + token)
            .header("Idempotency-Key", UUID.randomUUID()).contentType("application/json").content(corpo(atendimento)))
            .andExpect(status().isBadRequest());
        assertEquals(1, atendimentos.count());
    }

    @Test void cadastroDeMedicamentoExigeAdminValidaDadosEApareceNaSincronizacao() throws Exception {
        UUID id = UUID.randomUUID();
        var dados = Map.of("id", id, "nome", "Novo medicamento fictício", "apresentacao", "Demonstração", "unidade", "unidade");
        mvc.perform(post("/medicamento").header("Authorization", "Bearer " + token).contentType("application/json")
            .content(corpo(dados))).andExpect(status().isForbidden());
        mvc.perform(post("/medicamento").header("Authorization", "Bearer " + tokenAdmin).contentType("application/json")
            .content(corpo(Map.of("nome", " ", "apresentacao", "Demonstração", "unidade", "unidade"))))
            .andExpect(status().isBadRequest()).andExpect(content().string(org.hamcrest.Matchers.containsString("Informe o nome")));
        assertEquals(0, medicamentos.count());
        mvc.perform(post("/medicamento").header("Authorization", "Bearer " + tokenAdmin).contentType("application/json")
            .content(corpo(dados))).andExpect(status().isCreated()).andExpect(jsonPath("$.id").value(id.toString()))
            .andExpect(jsonPath("$.ativo").value(true));
        mvc.perform(get("/sync").header("Authorization", "Bearer " + token)).andExpect(status().isOk())
            .andExpect(jsonPath("$.medicamentos[0].id").value(id.toString()));
        mvc.perform(post("/medicamento").header("Authorization", "Bearer " + tokenAdmin).contentType("application/json")
            .content(corpo(dados))).andExpect(status().isConflict());
        assertEquals(1, medicamentos.count());
    }

    @Test void administradorCorrigeInativaEReativaCatalogoComAuditoria() throws Exception {
        UUID id = UUID.randomUUID();
        var dados = new LinkedHashMap<String, Object>(Map.of("id", id, "nome", "Nome fictício com erro", "apresentacao", "Demonstração", "unidade", "unidade"));
        mvc.perform(post("/medicamento").header("Authorization", "Bearer " + tokenAdmin).contentType("application/json").content(corpo(dados)))
            .andExpect(status().isCreated());
        dados.put("nome", "Nome fictício corrigido");
        mvc.perform(put("/medicamento/" + id).header("Authorization", "Bearer " + token).contentType("application/json").content(corpo(dados)))
            .andExpect(status().isForbidden());
        mvc.perform(delete("/medicamento/" + id).header("Authorization", "Bearer " + token)).andExpect(status().isForbidden());
        mvc.perform(put("/medicamento/" + id).header("Authorization", "Bearer " + tokenAdmin).contentType("application/json").content(corpo(dados)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.nome").value("Nome fictício corrigido")).andExpect(jsonPath("$.id").value(id.toString()));
        for (int i = 0; i < 2; i++) mvc.perform(delete("/medicamento/" + id).header("Authorization", "Bearer " + tokenAdmin))
            .andExpect(status().isOk()).andExpect(jsonPath("$.ativo").value(false));
        assertEquals(1, medicamentos.count());
        mvc.perform(get("/sync").header("Authorization", "Bearer " + token)).andExpect(status().isOk())
            .andExpect(jsonPath("$.medicamentos[0].ativo").value(false));
        assertEquals(2, auditorias.findAll().stream().filter(a -> "MEDICAMENTO".equals(a.getTipo())).count());
        dados.put("ativo", true);
        mvc.perform(put("/medicamento/" + id).header("Authorization", "Bearer " + tokenAdmin).contentType("application/json").content(corpo(dados)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.ativo").value(true));
        assertEquals(3, auditorias.findAll().stream().filter(a -> "MEDICAMENTO".equals(a.getTipo())).count());
    }

    @Test void edicaoDeMedicamentoInvalidaNaoAlteraCadastro() throws Exception {
        Medicamento med = new Medicamento(); med.setNome("Cadastro fictício"); med.setApresentacao("Demonstração"); med.setUnidade("unidade");
        medicamentos.saveAndFlush(med);
        var dados = new LinkedHashMap<String, Object>(Map.of("id", med.getId(), "nome", "Nome alterado", "apresentacao", "Demonstração", "unidade", ""));
        mvc.perform(put("/medicamento/" + med.getId()).header("Authorization", "Bearer " + tokenAdmin).contentType("application/json").content(corpo(dados)))
            .andExpect(status().isBadRequest());
        dados.put("unidade", "unidade"); dados.put("id", UUID.randomUUID());
        mvc.perform(put("/medicamento/" + med.getId()).header("Authorization", "Bearer " + tokenAdmin).contentType("application/json").content(corpo(dados)))
            .andExpect(status().isBadRequest());
        mvc.perform(delete("/medicamento/" + UUID.randomUUID()).header("Authorization", "Bearer " + tokenAdmin)).andExpect(status().isNotFound());
        assertEquals("Cadastro fictício", medicamentos.findById(med.getId()).orElseThrow().getNome());
    }

    @Test void medicamentoInativoMantemAdministracaoHistoricaMasNaoAceitaNova() throws Exception {
        UUID id = UUID.randomUUID();
        mvc.perform(post("/medicamento").header("Authorization", "Bearer " + tokenAdmin).contentType("application/json")
            .content(corpo(Map.of("id", id, "nome", "Medicamento fictício histórico", "apresentacao", "Demonstração", "unidade", "unidade"))))
            .andExpect(status().isCreated());
        var dados = criarProntuario();
        var administracao = Map.of("medicamentoId", id, "dose", "0.125", "unidade", "unidade", "via", "DEMONSTRACAO", "administradoEm", "2026-11-10T12:00:00Z");
        dados.put("medicamentos", List.of(administracao));
        mvc.perform(post("/atendimento").header("Authorization", "Bearer " + token).header("Idempotency-Key", UUID.randomUUID())
            .contentType("application/json").content(corpo(dados))).andExpect(status().isCreated());
        UUID atendimento = (UUID) dados.get("id");
        mvc.perform(delete("/medicamento/" + id).header("Authorization", "Bearer " + tokenAdmin)).andExpect(status().isOk());
        dados.put("versao", 0); dados.put("observacoes", "Observação corrigida sem alterar a administração histórica");
        mvc.perform(put("/atendimento/" + atendimento).header("Authorization", "Bearer " + token).header("Idempotency-Key", UUID.randomUUID())
            .contentType("application/json").content(corpo(dados))).andExpect(status().isOk())
            .andExpect(jsonPath("$.medicamentos[0].dose").value(0.125)).andExpect(jsonPath("$.medicamentos[0].medicamento.ativo").value(false));
        dados.put("id", UUID.randomUUID());
        mvc.perform(post("/atendimento").header("Authorization", "Bearer " + token).header("Idempotency-Key", UUID.randomUUID())
            .contentType("application/json").content(corpo(dados))).andExpect(status().isUnprocessableEntity());
        dados.put("id", atendimento); dados.put("versao", 1); dados.put("medicamentos", List.of(administracao, administracao));
        mvc.perform(put("/atendimento/" + atendimento).header("Authorization", "Bearer " + token).header("Idempotency-Key", UUID.randomUUID())
            .contentType("application/json").content(corpo(dados))).andExpect(status().isUnprocessableEntity());
        assertEquals(1, atendimentos.count());
        mvc.perform(get("/atendimento/detalhe/" + atendimento).header("Authorization", "Bearer " + token)).andExpect(status().isOk())
            .andExpect(jsonPath("$.medicamentos.length()").value(1));
    }

    @Test void auditoriaOfflineExigeAdministradorEListaEventosSincronizados() throws Exception {
        UUID evento = UUID.randomUUID();
        mvc.perform(get("/auditoria/offline")).andExpect(status().isUnauthorized());
        mvc.perform(get("/auditoria/offline").header("Authorization", "Bearer " + token)).andExpect(status().isForbidden());
        mvc.perform(post("/log").header("Authorization", "Bearer " + token).contentType("application/json")
            .content(corpo(Map.of("eventos", List.of(Map.of("eventoId", evento, "ocorridoEm", "2026-11-30T10:00:00Z", "acao", "REDE_OFFLINE"))))))
            .andExpect(status().isOk());
        mvc.perform(get("/auditoria/offline").header("Authorization", "Bearer " + tokenAdmin)).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].eventoId").value(evento.toString())).andExpect(jsonPath("$[0].acao").value("REDE_OFFLINE"))
            .andExpect(jsonPath("$[0].recebidoEm").isNotEmpty()).andExpect(jsonPath("$[0].profissionalId").isNotEmpty());
    }

    @Test void novaRegraNoBancoApareceNoSnapshot() throws Exception {
        RegraSeguranca regra = new RegraSeguranca();
        regra.setCodigo("REGRA-DEMONSTRACAO-" + UUID.randomUUID());
        regra.setDescricao("Texto fictício para testar a atualização de cadastros.");
        regras.saveAndFlush(regra);
        try {
            var resposta = mvc.perform(get("/sync").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk()).andReturn();
            boolean encontrado = false;
            for (var item : json.ler(resposta.getResponse().getContentAsString()).get("regras")) {
                if (regra.getId().toString().equals(item.get("id").asText())) encontrado = true;
            }
            assertTrue(encontrado);
        } finally {
            regras.deleteById(regra.getId());
        }
    }
}
