package br.com.medicalfield.api.service;

import java.util.UUID;

import org.springframework.stereotype.Service;
import br.com.medicalfield.api.entity.AuditoriaClinica;
import br.com.medicalfield.api.repository.AuditoriaClinicaRepository;
import br.com.medicalfield.api.security.UsuarioAtual;

@Service
public class AuditoriaService {
    private final AuditoriaClinicaRepository repository;
    private final JsonService json;
    private final UsuarioAtual usuarioAtual;

    public AuditoriaService(AuditoriaClinicaRepository repository, JsonService json, UsuarioAtual atual) {
        this.repository = repository;
        this.json = json;
        this.usuarioAtual = atual;
    }

    public String foto(Object objeto) {
        return json.escrever(objeto);
    }

    public void registrar(String tipo, UUID id, String anterior, Object posterior) {
        AuditoriaClinica auditoria = new AuditoriaClinica();
        auditoria.setProfissionalId(usuarioAtual.getId());
        auditoria.setTipo(tipo);
        auditoria.setEntidadeId(id);
        auditoria.setAnterior(anterior);
        auditoria.setPosterior(json.escrever(posterior));
        repository.save(auditoria);
    }
}

