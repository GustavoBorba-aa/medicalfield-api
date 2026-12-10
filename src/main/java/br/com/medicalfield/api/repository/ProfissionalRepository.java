package br.com.medicalfield.api.repository;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.medicalfield.api.entity.Profissional;

public interface ProfissionalRepository extends JpaRepository<Profissional, UUID> {
    Optional<Profissional> findByCredencial(String credencial);
}

