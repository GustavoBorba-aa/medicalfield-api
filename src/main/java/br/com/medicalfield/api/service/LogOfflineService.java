package br.com.medicalfield.api.service;

import java.util.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.dao.DataIntegrityViolationException;
import br.com.medicalfield.api.entity.LogOffline;
import br.com.medicalfield.api.dto.*;
import br.com.medicalfield.api.repository.LogOfflineRepository;
import br.com.medicalfield.api.security.UsuarioAtual;

@Service
public class LogOfflineService {
    private final LogOfflineRepository repository;
    private final UsuarioAtual usuarioAtual;
    private final TransactionTemplate transaction;

    public LogOfflineService(LogOfflineRepository repository, UsuarioAtual atual, TransactionTemplate transaction) {
        this.repository = repository;
        this.usuarioAtual = atual;
        this.transaction = transaction;
    }

    public int receber(LoteLogsDTO lote) {
        int recebidos = 0;
        UUID profissional = usuarioAtual.getId();
        for (LogOfflineDTO dto : lote.getEventos()) {
            try {
                Boolean inserido = transaction.execute(status -> {
                    if (repository.existsByProfissionalIdAndEventoId(profissional, dto.getEventoId())) return false;
                    LogOffline log = new LogOffline();
                    log.setEventoId(dto.getEventoId());
                    log.setProfissionalId(profissional);
                    log.setOcorridoEm(dto.getOcorridoEm());
                    log.setAcao(dto.getAcao());
                    log.setEntidadeId(dto.getEntidadeId());
                    log.setDetalhe(dto.getDetalhe());
                    repository.saveAndFlush(log);
                    return true;
                });
                if (Boolean.TRUE.equals(inserido)) recebidos++;
            } catch (DataIntegrityViolationException e) {
                if (!repository.existsByProfissionalIdAndEventoId(profissional, dto.getEventoId())) throw e;
            }
        }
        return recebidos;
    }
}

