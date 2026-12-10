package br.com.medicalfield.api.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import br.com.medicalfield.api.entity.*;
import br.com.medicalfield.api.repository.*;

/**
 * Consultas paginadas do painel; as rotas de sincronização mantêm seu contrato.
 */
@Service
public class ConsultaPortalService {
    private final PessoaRepository pessoas;
    private final ProntuarioRepository prontuarios;
    private final AtendimentoRepository atendimentos;
    private final MedicamentoRepository medicamentos;
    private final ProfissionalRepository profissionais;
    private final RegraSegurancaRepository regras;

    public ConsultaPortalService(PessoaRepository pessoas, ProntuarioRepository prontuarios,
                                 AtendimentoRepository atendimentos, MedicamentoRepository medicamentos,
                                 ProfissionalRepository profissionais, RegraSegurancaRepository regras) {
        this.pessoas = pessoas;
        this.prontuarios = prontuarios;
        this.atendimentos = atendimentos;
        this.medicamentos = medicamentos;
        this.profissionais = profissionais;
        this.regras = regras;
    }

    private PageRequest pagina(int numero, String campo, Sort.Direction direcao) {
        return PageRequest.of(Math.max(0, numero), 20, Sort.by(direcao, campo).and(Sort.by("id")));
    }

    public Page<Pessoa> pessoas(int numero) {
        return pessoas.findAll(pagina(numero, "criadoEm", Sort.Direction.DESC));
    }

    public Page<Prontuario> prontuarios(int numero) {
        return prontuarios.findAll(pagina(numero, "criadoEm", Sort.Direction.DESC));
    }

    public Page<Atendimento> atendimentos(int numero) {
        return atendimentos.findAll(pagina(numero, "ocorridoEm", Sort.Direction.DESC));
    }

    public Page<Medicamento> medicamentos(int numero) {
        return medicamentos.findAll(pagina(numero, "nome", Sort.Direction.ASC));
    }

    public Page<Profissional> profissionais(int numero) {
        return profissionais.findAll(pagina(numero, "nome", Sort.Direction.ASC));
    }

    public Page<RegraSeguranca> regras(int numero) {
        return regras.findAll(pagina(numero, "codigo", Sort.Direction.ASC));
    }
}
