package br.com.medicalfield.api.exception;

import java.util.*;

import org.springframework.http.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice(basePackages = "br.com.medicalfield.api.controller")
public class ApiExceptionHandler {
    @ExceptionHandler(RegraNegocioException.class)
    public ResponseEntity<?> regra(RegraNegocioException e) {
        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("erro", e.getMessage());
        if (e.getRegistroAtual() != null) resposta.put("registroAtual", e.getRegistroAtual());
        return ResponseEntity.status(e.getStatus()).body(resposta);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> validacao(MethodArgumentNotValidException e) {
        var campos = e.getBindingResult().getFieldErrors().stream().map(f -> f.getField() + ": " + f.getDefaultMessage()).toList();
        return ResponseEntity.badRequest().body(Map.of("erro", "Dados inválidos", "campos", campos));
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MissingRequestHeaderException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<?> formato(Exception e) {
        return ResponseEntity.badRequest().body(Map.of("erro", "Verifique os campos e os cabeçalhos da requisição"));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<?> duplicado(Exception e) {
        return ResponseEntity.status(409).body(Map.of("erro", "Registro duplicado ou referência inválida"));
    }

    @ExceptionHandler(ObjectOptimisticLockingFailureException.class)
    public ResponseEntity<?> concorrencia(Exception e) {
        return ResponseEntity.status(409).body(Map.of("erro", "Outro usuário alterou este registro. Sincronize novamente."));
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<?> autenticar(Exception e) {
        return ResponseEntity.status(401).body(Map.of("erro", "Credencial ou senha inválida"));
    }
}

