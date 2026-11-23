"""Gera a ficha registrada, preservando os valores e sem calcular condutas clínicas."""
from datetime import timezone
from decimal import Decimal
from io import BytesIO
from pathlib import Path
from xml.sax.saxutils import escape
import reportlab
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

FONTES = Path(reportlab.__file__).parent / "fonts"
pdfmetrics.registerFont(TTFont("Ficha", str(FONTES / "Vera.ttf")))
pdfmetrics.registerFont(TTFont("FichaBold", str(FONTES / "VeraBd.ttf")))
pdfmetrics.registerFontFamily("Ficha", normal="Ficha", bold="FichaBold", italic="Ficha", boldItalic="FichaBold")


class CanvasEstavel(Canvas):
    def __init__(self, *args, **kwargs):
        kwargs["invariant"] = 1
        super().__init__(*args, **kwargs)


def texto(valor):
    if valor is None or valor == "":
        return "Não informado"
    if isinstance(valor, Decimal):
        return format(valor, "f")
    return str(valor)


def instante(valor):
    return valor.astimezone(timezone.utc).strftime("%d/%m/%Y %H:%M UTC")


def gerar_pdf(ficha):
    saida = BytesIO()
    verde = colors.HexColor("#12655d")
    estilos = getSampleStyleSheet()
    estilos.add(ParagraphStyle("FichaTexto", fontName="Ficha", fontSize=9, leading=12, spaceAfter=4, alignment=TA_LEFT))
    estilos.add(ParagraphStyle("FichaTitulo", fontName="FichaBold", fontSize=21, leading=26, textColor=verde, spaceAfter=12))
    estilos.add(ParagraphStyle("FichaSecao", fontName="FichaBold", fontSize=10.5, leading=14, spaceBefore=9, spaceAfter=5, keepWithNext=True, textColor=verde))
    estilos.add(ParagraphStyle("FichaCelula", fontName="Ficha", fontSize=8, leading=12, wordWrap="CJK"))
    itens = []

    def par(valor, estilo="FichaTexto"):
        return Paragraph(escape(texto(valor)).replace("\n", "<br/>"), estilos[estilo])

    def campo(rotulo, valor):
        itens.append(Paragraph("<b>" + escape(rotulo) + ":</b> " + escape(texto(valor)).replace("\n", "<br/>"), estilos["FichaTexto"]))

    def secao(titulo):
        itens.append(par(titulo, "FichaSecao"))

    itens.extend([par("MedicalField", "FichaTitulo"), par("Ficha de atendimento pré-hospitalar")])
    campo("Identificador do atendimento", ficha.atendimento.id)
    campo("Data e hora do atendimento", instante(ficha.atendimento.ocorridoEm))
    secao("Pessoa atendida")
    campo("Nome", ficha.pessoa.nome)
    campo("Documento", ficha.pessoa.documento)
    campo("Nascimento", ficha.pessoa.dataNascimento.strftime("%d/%m/%Y") if ficha.pessoa.dataNascimento else None)
    campo("Identificador da pessoa", ficha.pessoa.id)
    secao("Prontuário")
    campo("Alergias", ficha.prontuario.alergias)
    campo("Histórico", ficha.prontuario.historico)
    secao("Triagem e avaliação registradas")
    campo("Protocolo", ficha.atendimento.protocoloTriagem)
    campo("Classificação", ficha.atendimento.classificacao)
    campo("Glasgow", ficha.atendimento.glasgow)
    secao("Sinais vitais registrados")
    rotulos = {"frequenciaCardiaca": "Frequência cardíaca (bpm)", "frequenciaRespiratoria": "Frequência respiratória (irpm)",
               "pressaoSistolica": "Pressão sistólica (mmHg)", "pressaoDiastolica": "Pressão diastólica (mmHg)",
               "saturacao": "Saturação (%)", "temperatura": "Temperatura (°C)", "glicemia": "Glicemia (mg/dL)"}
    for chave, rotulo in rotulos.items():
        campo(rotulo, (ficha.atendimento.sinaisVitais or {}).get(chave))
    secao("Medicamentos administrados")
    if not ficha.atendimento.medicamentos:
        itens.append(par("Nenhuma administração registrada."))
    else:
        linhas = [[par(c, "FichaCelula") for c in ["Medicamento", "Dose registrada", "Via", "Data e hora"]]]
        for m in ficha.atendimento.medicamentos:
            linhas.append([par(m.medicamento.nome, "FichaCelula"), par(texto(m.dose) + " " + m.unidade, "FichaCelula"),
                           par(m.via, "FichaCelula"), par(instante(m.administradoEm), "FichaCelula")])
        tabela = Table(linhas, colWidths=[170, 110, 91, 140], repeatRows=1, hAlign="LEFT")
        tabela.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e4f2ee")),
                                   ("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), .4, colors.HexColor("#d6e2df")),
                                   ("TOPPADDING", (0, 0), (-1, -1), 8), ("BOTTOMPADDING", (0, 0), (-1, -1), 8)]))
        itens.append(tabela)
    secao("Observações")
    itens.append(par(ficha.atendimento.observacoes))
    secao("Profissional responsável pelo atendimento")
    campo("Nome", ficha.profissional.nome)
    campo("Credencial", ficha.profissional.credencial)
    campo("Identificador", ficha.profissional.id)
    itens.append(Spacer(1, 10))
    itens.append(par("Documento gerado a partir dos registros do MedicalField. Horários apresentados em UTC."))

    def rodape(canvas, doc):
        canvas.saveState()
        canvas.setFont("Ficha", 7)
        canvas.setFillColor(colors.HexColor("#536b70"))
        canvas.drawString(42, 23, "MedicalField | " + str(ficha.atendimento.id))
        canvas.drawRightString(A4[0] - 42, 23, "Página " + str(doc.page))
        canvas.restoreState()

    doc = SimpleDocTemplate(saida, pagesize=A4, rightMargin=42, leftMargin=42, topMargin=38, bottomMargin=42,
                            title="Ficha de atendimento MedicalField", author="MedicalField", subject=str(ficha.atendimento.id))
    doc.build(itens, onFirstPage=rodape, onLaterPages=rodape, canvasmaker=CanvasEstavel)
    return saida.getvalue()
