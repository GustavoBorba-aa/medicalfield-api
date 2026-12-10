package br.com.medicalfield.api.audit;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.*;
import br.com.medicalfield.api.entity.LogAcesso;
import br.com.medicalfield.api.repository.LogAcessoRepository;

/**
 * Observer: reage ao evento produzido pelo filtro de acesso.
 */
@Component
public class AccessAuditListener {
    private final LogAcessoRepository repository;

    public AccessAuditListener(LogAcessoRepository repository) {
        this.repository = repository;
    }

    @EventListener
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void registrar(AccessEvent evento) {
        LogAcesso log = new LogAcesso();
        log.setDataHora(evento.dataHora());
        log.setIpCliente(evento.ipCliente());
        log.setProfissionalId(evento.profissionalId());
        log.setMetodo(evento.metodo());
        log.setRota(evento.rota());
        log.setStatusCode(evento.statusCode());
        log.setDuracaoMs(evento.duracaoMs());
        repository.saveAndFlush(log);
    }
}

