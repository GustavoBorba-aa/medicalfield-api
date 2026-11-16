package br.com.medicalfield.api;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;
import br.com.medicalfield.api.entity.Profissional;

/** Teste simples sem banco: credenciais de autenticação não podem sair nos JSONs. */
class MedicalfieldApiApplicationTests {
    @Test void senhaDoProfissionalNaoApareceNoJson() {
        Profissional profissional = new Profissional();
        profissional.setNome("Teste fictício");
        profissional.setSenhaHash("hash-ficticio");
        String json = JsonMapper.builder().findAndAddModules().build().writeValueAsString(profissional);
        assertFalse(json.contains("senhaHash"));
        assertFalse(json.contains("hash-ficticio"));
    }
}
