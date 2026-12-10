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

/**
 * Consulta os services e envia os dados para as páginas administrativas do Thymeleaf.
 */
@Controller
public class PortalController {
    private final ConsultaPortalService consultas;
    private final DocumentoService documentos;
    private final UsuarioAtual usuarioAtual;

    public PortalController(ConsultaPortalService consultas, DocumentoService documentos, UsuarioAtual atual) {
        this.consultas = consultas;
        this.documentos = documentos;
        this.usuarioAtual = atual;
    }

    @GetMapping("/login")
    public String login() {
        return "login";
    }

    @GetMapping("/portal")
    public String inicio(Model model,
                         @RequestParam(defaultValue = "0") int paginaPessoas,
                         @RequestParam(defaultValue = "0") int paginaProntuarios,
                         @RequestParam(defaultValue = "0") int paginaAtendimentos,
                         @RequestParam(defaultValue = "0") int paginaMedicamentos,
                         @RequestParam(defaultValue = "0") int paginaProfissionais,
                         @RequestParam(defaultValue = "0") int paginaRegras) {
        model.addAttribute("profissional", usuarioAtual.getProfissional());
        lista(model, "pessoas", consultas.pessoas(paginaPessoas));
        lista(model, "prontuarios", consultas.prontuarios(paginaProntuarios));
        lista(model, "atendimentos", consultas.atendimentos(paginaAtendimentos));
        lista(model, "medicamentos", consultas.medicamentos(paginaMedicamentos));
        lista(model, "profissionais", consultas.profissionais(paginaProfissionais));
        lista(model, "regras", consultas.regras(paginaRegras));
        return "portal";
    }

    private void lista(Model model, String nome, org.springframework.data.domain.Page<?> pagina) {
        model.addAttribute(nome, pagina.getContent());
        model.addAttribute(nome + "Pagina", pagina);
    }

    @GetMapping("/portal/atendimento/{id}")
    public String atendimento(@PathVariable UUID id, Model model) {
        model.addAttribute("ficha", documentos.montarFicha(id));
        model.addAttribute("chaveEmail", UUID.randomUUID());
        return "atendimento";
    }

    @GetMapping("/portal/atendimento/{id}/pdf")
    public ResponseEntity<byte[]> pdf(@PathVariable UUID id) {
        return DocumentoController.respostaPdf(id, documentos.gerarPdf(id));
    }

    @PostMapping("/portal/atendimento/{id}/email")
    public String email(@PathVariable UUID id, @Valid @ModelAttribute EmailDTO dto, @RequestParam UUID chave, RedirectAttributes flash) {
        flash.addFlashAttribute("mensagem", documentos.enviarEmail(id, dto.getDestinatario(), chave));
        return "redirect:/portal/atendimento/" + id;
    }

    @ExceptionHandler(RegraNegocioException.class)
    public String erro(RegraNegocioException e, Model model, jakarta.servlet.http.HttpServletResponse response) {
        response.setStatus(e.getStatus());
        model.addAttribute("mensagem", e.getMessage());
        return "erro";
    }
}

