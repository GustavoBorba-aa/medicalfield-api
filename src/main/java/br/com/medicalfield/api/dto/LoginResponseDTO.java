package br.com.medicalfield.api.dto;

import br.com.medicalfield.api.entity.Profissional;

public class LoginResponseDTO {
    private final String token;
    private final long expiraEmSegundos;
    private final Profissional profissional;

    public LoginResponseDTO(String token, long validade, Profissional profissional) {
        this.token = token;
        this.expiraEmSegundos = validade;
        this.profissional = profissional;
    }

    public String getToken() {
        return token;
    }

    public String getTipo() {
        return "Bearer";
    }

    public long getExpiraEmSegundos() {
        return expiraEmSegundos;
    }

    public Profissional getProfissional() {
        return profissional;
    }
}

