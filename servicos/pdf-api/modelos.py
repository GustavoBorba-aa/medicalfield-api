"""Campos utilizados no documento; o JSON adicional da Java é ignorado."""
from datetime import date, datetime
from decimal import Decimal
from uuid import UUID
from pydantic import BaseModel, Field


class Pessoa(BaseModel):
    id: UUID
    nome: str = Field(min_length=1, max_length=150)
    documento: str | None = Field(default=None, max_length=50)
    dataNascimento: date | None = None


class Prontuario(BaseModel):
    id: UUID
    alergias: str = Field(default="", max_length=10000)
    historico: str = Field(default="", max_length=20000)


class Profissional(BaseModel):
    id: UUID
    nome: str = Field(min_length=1, max_length=150)
    credencial: str = Field(min_length=1, max_length=100)
    tipoCredencial: str | None = None


class Medicamento(BaseModel):
    id: UUID
    nome: str = Field(min_length=1, max_length=150)
    apresentacao: str | None = None


class Administracao(BaseModel):
    medicamento: Medicamento
    dose: Decimal = Field(gt=0, max_digits=18, decimal_places=6)
    unidade: str = Field(min_length=1, max_length=30)
    via: str = Field(min_length=1, max_length=50)
    administradoEm: datetime


class Atendimento(BaseModel):
    id: UUID
    ocorridoEm: datetime
    glasgow: int | None = Field(default=None, ge=3, le=15)
    protocoloTriagem: str = Field(pattern="^(START|MANCHESTER)$")
    classificacao: str = Field(min_length=1, max_length=30)
    sinaisVitais: dict[str, Decimal | None] | None = None
    observacoes: str = Field(default="", max_length=20000)
    medicamentos: list[Administracao] = Field(default_factory=list, max_length=100)


class Ficha(BaseModel):
    pessoa: Pessoa
    prontuario: Prontuario
    atendimento: Atendimento
    profissional: Profissional
