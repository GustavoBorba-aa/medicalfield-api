package br.com.medicalfield.api.repository;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.medicalfield.api.entity.LogOffline;

public interface LogOfflineRepository extends JpaRepository<LogOffline, UUID> {
    boolean existsByProfissionalIdAndEventoId(UUID profissionalId, UUID eventoId);

    List<LogOffline> findTop200ByOrderByOcorridoEmDesc();
}

