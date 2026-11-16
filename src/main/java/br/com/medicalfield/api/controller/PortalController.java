package br.com.medicalfield.api.controller;

import java.util.UUID;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import br.com.medicalfield.api.dto.EmailDTO;
import br.com.medicalfield.api.service.*;
import br.com.medicalfield.api.security.UsuarioAtual;
import br.com.medicalfield.api.exception.RegraNegocioException;

/** Consulta os services e envia os dados para as páginas administrativas do Thymeleaf. */
@Controller
public class PortalController {
    private final PessoaService pessoas;
    private final ProntuarioService prontuarios;
    private final AtendimentoService atendimentos;
    private final MedicamentoService medicamentos;
    private final ProfissionalService profissionais;
    private final DocumentoService documentos;
    private final UsuarioAtual usuarioAtual;
    public PortalController(PessoaService pessoas, ProntuarioService prontuarios, AtendimentoService atendimentos,
        MedicamentoService medicamentos, ProfissionalService profissionais, DocumentoService documentos, UsuarioAtual atual) {
        this.pessoas = pessoas; this.prontuarios = prontuarios; this.atendimentos = atendimentos; this.medicamentos = medicamentos;
        this.profissionais = profissionais; this.documentos = documentos; this.usuarioAtual = atual;
    }
    @GetMapping("/login") public String login() { return "login"; }
    @GetMapping("/portal") public String inicio(Model model) {
        model.addAttribute("profissional", usuarioAtual.getProfissional());
        model.addAttribute("pessoas", pessoas.listar()); model.addAttribute("prontuarios", prontuarios.listar());
        model.addAttribute("atendimentos", atendimentos.listar()); model.addAttribute("medicamentos", medicamentos.listar());
        model.addAttribute("profissionais", profissionais.listar()); model.addAttribute("regras", medicamentos.listarRegras());
        return "portal";
    }
    @GetMapping("/portal/atendimento/{id}") public String atendimento(@PathVariable UUID id, Model model) {
        model.addAttribute("ficha", documentos.montarFicha(id)); model.addAttribute("chaveEmail", UUID.randomUUID()); return "atendimento";
    }
    @GetMapping("/portal/atendimento/{id}/pdf") public ResponseEntity<byte[]> pdf(@PathVariable UUID id) {
        return DocumentoController.respostaPdf(id, documentos.gerarPdf(id));
    }
    @PostMapping("/portal/atendimento/{id}/email")
    public String email(@PathVariable UUID id, @Valid @ModelAttribute EmailDTO dto, @RequestParam UUID chave, RedirectAttributes flash) {
        flash.addFlashAttribute("mensagem", documentos.enviarEmail(id, dto.getDestinatario(), chave));
        return "redirect:/portal/atendimento/" + id;
    }
    @ExceptionHandler(RegraNegocioException.class)
    public String erro(RegraNegocioException e, Model model, jakarta.servlet.http.HttpServletResponse response) {
        response.setStatus(e.getStatus()); model.addAttribute("mensagem", e.getMessage()); return "erro";
    }
}

