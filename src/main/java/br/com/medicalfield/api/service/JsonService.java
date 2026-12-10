package br.com.medicalfield.api.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

import org.springframework.stereotype.Service;
import tools.jackson.databind.*;
import br.com.medicalfield.api.exception.RegraNegocioException;

/**
 * Conversão JSON fica isolada; os services de cadastro trabalham com objetos Java.
 */
@Service
public class JsonService {
    private final ObjectMapper mapper;

    public JsonService(ObjectMapper mapper) {
        this.mapper = mapper;
    }

    public String escrever(Object objeto) {
        return mapper.writeValueAsString(objeto);
    }

    public JsonNode ler(String texto) {
        return mapper.readTree(texto);
    }

    public JsonNode paraJson(Object objeto) {
        return mapper.valueToTree(objeto);
    }

    public <T> T converter(JsonNode dados, Class<T> classe) {
        try {
            return mapper.treeToValue(dados, classe);
        } catch (RuntimeException e) {
            throw new RegraNegocioException(400, "Formato dos dados inválido");
        }
    }

    public String hash(Object objeto) {
        try {
            Object dados = ordenar(mapper.convertValue(objeto, Object.class));
            byte[] bytes = escrever(dados).getBytes(StandardCharsets.UTF_8);
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private Object ordenar(Object objeto) {
        if (objeto instanceof Map<?, ?> mapa) {
            Map<String, Object> resultado = new TreeMap<>();
            mapa.forEach((chave, valor) -> resultado.put(chave.toString(), ordenar(valor)));
            return resultado;
        }
        if (objeto instanceof List<?> lista) return lista.stream().map(this::ordenar).toList();
        return objeto;
    }
}

