package br.com.medicalfield.api.repository;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.medicalfield.api.entity.OperacaoProcessada;

public interface OperacaoProcessadaRepository extends JpaRepository<OperacaoProcessada, UUID> {
    Optional<OperacaoProcessada> findByProfissionalIdAndChave(UUID profissionalId, UUID chave);
}

