package br.com.medicalfield.api.repository;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.medicalfield.api.entity.Atendimento;

public interface AtendimentoRepository extends JpaRepository<Atendimento, UUID> {
    List<Atendimento> findByProntuarioPessoaIdOrderByOcorridoEm(UUID pessoaId);
}

