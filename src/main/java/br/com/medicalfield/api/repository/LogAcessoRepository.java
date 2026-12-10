package br.com.medicalfield.api.repository;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.medicalfield.api.entity.LogAcesso;

public interface LogAcessoRepository extends JpaRepository<LogAcesso, UUID> {
    List<LogAcesso> findTop200ByOrderByDataHoraDesc();
}

