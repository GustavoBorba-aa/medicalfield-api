package br.com.medicalfield.api.repository;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.medicalfield.api.entity.Prontuario;

public interface ProntuarioRepository extends JpaRepository<Prontuario, UUID> {
    List<Prontuario> findByPessoaId(UUID pessoaId);
}

