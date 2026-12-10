package br.com.medicalfield.api.repository;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.medicalfield.api.entity.Medicamento;

public interface MedicamentoRepository extends JpaRepository<Medicamento, UUID> {
}

