package br.com.medicalfield.api.sync;

import java.util.Objects;

import org.springframework.stereotype.Component;
import br.com.medicalfield.api.exception.RegraNegocioException;

@Component
public class RejeitarVersaoAntiga implements ConflitoVersaoStrategy {
    public void validar(Long recebida, Long atual, Object registro) {
        if (!Objects.equals(recebida, atual))
            throw new RegraNegocioException(409, "O registro foi alterado. Sincronize e revise os dados.", registro);
    }
}

