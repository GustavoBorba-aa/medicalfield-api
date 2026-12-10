package br.com.medicalfield.api.repository;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.medicalfield.api.entity.RegraSeguranca;

public interface RegraSegurancaRepository extends JpaRepository<RegraSeguranca, UUID> {
}

