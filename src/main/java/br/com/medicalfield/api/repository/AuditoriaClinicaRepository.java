package br.com.medicalfield.api.repository;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.medicalfield.api.entity.AuditoriaClinica;

public interface AuditoriaClinicaRepository extends JpaRepository<AuditoriaClinica, UUID> {
    List<AuditoriaClinica> findTop200ByOrderByOcorridoEmDesc();
}

