"""Atualiza o visualizador a partir dos contratos OpenAPI, sem acessar as APIs."""
from pathlib import Path
import json

base = Path(__file__).resolve().parent
contratos = {}


def incorporar_referencias(valor, documento, caminho=()):
    # O visualizador abre por file://. Incorporar os esquemas evita que o
    # resolvedor do Swagger tente buscar esse arquivo pelo navegador.
    if isinstance(valor, list):
        return [incorporar_referencias(item, documento, caminho) for item in valor]
    if not isinstance(valor, dict):
        return valor
    if "$ref" in valor:
        referencia = valor["$ref"]
        if not referencia.startswith("#/") or referencia in caminho:
            raise ValueError(f"Referência externa ou circular não suportada: {referencia}")
        origem = documento
        for chave in referencia[2:].split("/"):
            origem = origem[chave.replace("~1", "/").replace("~0", "~")]
        resultado = incorporar_referencias(origem, documento, caminho + (referencia,))
        resultado.update({chave: incorporar_referencias(item, documento, caminho)
                          for chave, item in valor.items() if chave != "$ref"})
        return resultado
    return {chave: incorporar_referencias(item, documento, caminho) for chave, item in valor.items()}


for nome in ("java", "pdf", "email"):
    contrato = json.loads((base.parent / "openapi" / f"{nome}.json").read_text(encoding="utf-8"))
    if not contrato.get("openapi", "").startswith("3.") or not contrato.get("paths"):
        raise ValueError(f"Contrato OpenAPI inválido: {nome}")
    contratos[nome] = incorporar_referencias(contrato, contrato)
(base / "contratos.js").write_text(
    "/* Gerado por gerar.py a partir de docs/openapi. */\n"
    + "const medicalFieldContratos = " + json.dumps(contratos, ensure_ascii=False, indent=2) + ";\n",
    encoding="utf-8",
)
print("Documentação gerada. Abra docs/swagger/index.html no navegador.")
