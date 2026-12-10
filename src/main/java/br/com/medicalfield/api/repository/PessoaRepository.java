package br.com.medicalfield.api.repository;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.medicalfield.api.entity.Pessoa;

public interface PessoaRepository extends JpaRepository<Pessoa, UUID> {
}

