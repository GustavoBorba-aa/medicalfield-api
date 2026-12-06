/* Gerado por gerar.py a partir de docs/openapi. */
const medicalFieldContratos = {
  "java": {
    "openapi": "3.1.0",
    "info": {
      "title": "MedicalField — API Java",
      "description": "Cadastros, autenticação, sincronização offline e integração com PDF/e-mail. As rotas exigem Bearer JWT emitido em POST /auth/login, exceto o próprio login. Esta é a documentação estática dos contratos implementados.",
      "version": "1.0.0"
    },
    "servers": [
      {
        "url": "https://177.44.248.45",
        "description": "VM da Univates"
      }
    ],
    "security": [
      {
        "bearerAuth": []
      }
    ],
    "paths": {
      "/prontuario/{id}": {
        "get": {
          "tags": [
            "Prontuários"
          ],
          "summary": "Listar prontuários de uma pessoa",
          "description": "ATENÇÃO: id nesta consulta é o UUID da PESSOA, não o UUID do prontuário.",
          "operationId": "porPessoa",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "versao": {
                          "type": "integer",
                          "format": "int64"
                        },
                        "criadoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "atualizadoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "pessoa": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "versao": {
                              "type": "integer",
                              "format": "int64"
                            },
                            "criadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "atualizadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "nome": {
                              "type": "string"
                            },
                            "documento": {
                              "type": "string"
                            },
                            "dataNascimento": {
                              "type": "string",
                              "format": "date"
                            }
                          }
                        },
                        "alergias": {
                          "type": "string"
                        },
                        "historico": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "404": {
              "description": "Registro não encontrado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "put": {
          "tags": [
            "Prontuários"
          ],
          "summary": "Atualizar prontuário",
          "description": "Nesta escrita id é o UUID do PRONTUÁRIO. Informe versao atual e Idempotency-Key.",
          "operationId": "atualizar",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            },
            {
              "name": "Idempotency-Key",
              "in": "header",
              "description": "UUID único por operação. Em uma repetição, envie a mesma chave e o mesmo conteúdo; uma nova operação exige nova chave.",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "versao": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Versão atual do prontuário ao atualizar.",
                      "example": 0,
                      "minimum": 0
                    },
                    "pessoaId": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "alergias": {
                      "type": "string",
                      "example": "Não informadas",
                      "maxLength": 10000,
                      "minLength": 0
                    },
                    "historico": {
                      "type": "string",
                      "example": "Dados fictícios para demonstração",
                      "maxLength": 20000,
                      "minLength": 0
                    }
                  },
                  "required": [
                    "alergias",
                    "historico",
                    "pessoaId"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "versao": {
                        "type": "integer",
                        "format": "int64"
                      },
                      "criadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "atualizadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "pessoa": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "versao": {
                            "type": "integer",
                            "format": "int64"
                          },
                          "criadoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "atualizadoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "nome": {
                            "type": "string"
                          },
                          "documento": {
                            "type": "string"
                          },
                          "dataNascimento": {
                            "type": "string",
                            "format": "date"
                          }
                        }
                      },
                      "alergias": {
                        "type": "string"
                      },
                      "historico": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "404": {
              "description": "Registro não encontrado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "409": {
              "description": "Conflito de versão, registro duplicado ou chave de idempotência reutilizada com outros dados.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/pessoa/{id}": {
        "get": {
          "tags": [
            "Pessoas"
          ],
          "summary": "Consultar pessoa por ID",
          "description": "O parâmetro id é o UUID da pessoa.",
          "operationId": "buscar",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "versao": {
                        "type": "integer",
                        "format": "int64"
                      },
                      "criadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "atualizadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "nome": {
                        "type": "string"
                      },
                      "documento": {
                        "type": "string"
                      },
                      "dataNascimento": {
                        "type": "string",
                        "format": "date"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "404": {
              "description": "Registro não encontrado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "put": {
          "tags": [
            "Pessoas"
          ],
          "summary": "Atualizar pessoa",
          "description": "Informe a versão atual em versao. O ID da URL identifica a pessoa.",
          "operationId": "atualizar_1",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            },
            {
              "name": "Idempotency-Key",
              "in": "header",
              "description": "UUID único por operação. Em uma repetição, envie a mesma chave e o mesmo conteúdo; uma nova operação exige nova chave.",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "versao": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Versão recebida na consulta; obrigatória na atualização. Não incremente manualmente.",
                      "example": 0,
                      "minimum": 0
                    },
                    "nome": {
                      "type": "string",
                      "example": "Paciente de demonstração",
                      "maxLength": 150,
                      "minLength": 0
                    },
                    "documento": {
                      "type": "string",
                      "example": "DEMO-001",
                      "maxLength": 50,
                      "minLength": 0
                    },
                    "dataNascimento": {
                      "type": "string",
                      "format": "date",
                      "example": "1990-01-01"
                    }
                  },
                  "required": [
                    "nome"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "versao": {
                        "type": "integer",
                        "format": "int64"
                      },
                      "criadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "atualizadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "nome": {
                        "type": "string"
                      },
                      "documento": {
                        "type": "string"
                      },
                      "dataNascimento": {
                        "type": "string",
                        "format": "date"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "404": {
              "description": "Registro não encontrado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "409": {
              "description": "Conflito de versão, registro duplicado ou chave de idempotência reutilizada com outros dados.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/medicamento/{id}": {
        "put": {
          "tags": [
            "Medicamentos e regras"
          ],
          "summary": "Editar medicamento [ADMIN]",
          "description": "Somente administrador. Informe nome, apresentação e unidade. ativo=true permite reativar um item.",
          "operationId": "atualizar_2",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "nome": {
                      "type": "string",
                      "example": "Medicamento fictício de demonstração",
                      "maxLength": 150,
                      "minLength": 0
                    },
                    "apresentacao": {
                      "type": "string",
                      "example": "Apresentação fictícia",
                      "maxLength": 150,
                      "minLength": 0
                    },
                    "unidade": {
                      "type": "string",
                      "example": "unidade",
                      "maxLength": 30,
                      "minLength": 0
                    },
                    "ativo": {
                      "type": "boolean",
                      "description": "Na atualização, false inativa e true reativa.",
                      "example": true
                    }
                  },
                  "required": [
                    "apresentacao",
                    "nome",
                    "unidade"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "nome": {
                        "type": "string"
                      },
                      "apresentacao": {
                        "type": "string"
                      },
                      "unidade": {
                        "type": "string"
                      },
                      "ativo": {
                        "type": "boolean"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "404": {
              "description": "Registro não encontrado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "409": {
              "description": "Conflito de versão, registro duplicado ou chave de idempotência reutilizada com outros dados.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "delete": {
          "tags": [
            "Medicamentos e regras"
          ],
          "summary": "Inativar medicamento [ADMIN]",
          "description": "Exclusão lógica: retorna o medicamento com ativo=false e mantém os vínculos dos atendimentos anteriores.",
          "operationId": "inativar",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "nome": {
                        "type": "string"
                      },
                      "apresentacao": {
                        "type": "string"
                      },
                      "unidade": {
                        "type": "string"
                      },
                      "ativo": {
                        "type": "boolean"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "404": {
              "description": "Registro não encontrado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/atendimento/{id}": {
        "get": {
          "tags": [
            "Atendimentos"
          ],
          "summary": "Listar atendimentos de uma pessoa",
          "description": "ATENÇÃO: id é o UUID da PESSOA. Para um atendimento específico use /atendimento/detalhe/{id}.",
          "operationId": "porPessoa_1",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "versao": {
                          "type": "integer",
                          "format": "int64"
                        },
                        "criadoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "atualizadoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "prontuario": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "versao": {
                              "type": "integer",
                              "format": "int64"
                            },
                            "criadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "atualizadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "pessoa": {
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "format": "uuid"
                                },
                                "versao": {
                                  "type": "integer",
                                  "format": "int64"
                                },
                                "criadoEm": {
                                  "type": "string",
                                  "format": "date-time"
                                },
                                "atualizadoEm": {
                                  "type": "string",
                                  "format": "date-time"
                                },
                                "nome": {
                                  "type": "string"
                                },
                                "documento": {
                                  "type": "string"
                                },
                                "dataNascimento": {
                                  "type": "string",
                                  "format": "date"
                                }
                              }
                            },
                            "alergias": {
                              "type": "string"
                            },
                            "historico": {
                              "type": "string"
                            }
                          }
                        },
                        "profissional": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "nome": {
                              "type": "string"
                            },
                            "tipoCredencial": {
                              "type": "string"
                            },
                            "credencial": {
                              "type": "string"
                            },
                            "ativo": {
                              "type": "boolean"
                            },
                            "administrador": {
                              "type": "boolean"
                            }
                          }
                        },
                        "ocorridoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "glasgow": {
                          "type": "integer",
                          "format": "int32"
                        },
                        "protocoloTriagem": {
                          "type": "string"
                        },
                        "classificacao": {
                          "type": "string"
                        },
                        "observacoes": {
                          "type": "string"
                        },
                        "sinaisVitais": {
                          "type": "object",
                          "properties": {
                            "frequenciaCardiaca": {
                              "type": "integer",
                              "format": "int32",
                              "minimum": 0
                            },
                            "frequenciaRespiratoria": {
                              "type": "integer",
                              "format": "int32",
                              "minimum": 0
                            },
                            "pressaoSistolica": {
                              "type": "integer",
                              "format": "int32",
                              "minimum": 0
                            },
                            "pressaoDiastolica": {
                              "type": "integer",
                              "format": "int32",
                              "minimum": 0
                            },
                            "saturacao": {
                              "type": "integer",
                              "format": "int32",
                              "maximum": 100,
                              "minimum": 0
                            },
                            "temperatura": {
                              "type": "number",
                              "minimum": 0.0
                            },
                            "glicemia": {
                              "type": "number",
                              "minimum": 0
                            }
                          }
                        },
                        "medicamentos": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "medicamento": {
                                "type": "object",
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "format": "uuid"
                                  },
                                  "nome": {
                                    "type": "string"
                                  },
                                  "apresentacao": {
                                    "type": "string"
                                  },
                                  "unidade": {
                                    "type": "string"
                                  },
                                  "ativo": {
                                    "type": "boolean"
                                  }
                                }
                              },
                              "dose": {
                                "type": "number"
                              },
                              "unidade": {
                                "type": "string"
                              },
                              "via": {
                                "type": "string"
                              },
                              "administradoEm": {
                                "type": "string",
                                "format": "date-time"
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "404": {
              "description": "Registro não encontrado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "put": {
          "tags": [
            "Atendimentos"
          ],
          "summary": "Atualizar atendimento",
          "description": "id é o UUID do atendimento. Informe versao atual. Administrações históricas de medicamento inativo podem ser preservadas sem alteração.",
          "operationId": "atualizar_3",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            },
            {
              "name": "Idempotency-Key",
              "in": "header",
              "description": "UUID único por operação. Em uma repetição, envie a mesma chave e o mesmo conteúdo; uma nova operação exige nova chave.",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "versao": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Versão atual do atendimento ao atualizar.",
                      "example": 0,
                      "minimum": 0
                    },
                    "prontuarioId": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "ocorridoEm": {
                      "type": "string",
                      "format": "date-time"
                    },
                    "sinaisVitais": {
                      "type": "object",
                      "properties": {
                        "frequenciaCardiaca": {
                          "type": "integer",
                          "format": "int32",
                          "minimum": 0
                        },
                        "frequenciaRespiratoria": {
                          "type": "integer",
                          "format": "int32",
                          "minimum": 0
                        },
                        "pressaoSistolica": {
                          "type": "integer",
                          "format": "int32",
                          "minimum": 0
                        },
                        "pressaoDiastolica": {
                          "type": "integer",
                          "format": "int32",
                          "minimum": 0
                        },
                        "saturacao": {
                          "type": "integer",
                          "format": "int32",
                          "maximum": 100,
                          "minimum": 0
                        },
                        "temperatura": {
                          "type": "number",
                          "minimum": 0.0
                        },
                        "glicemia": {
                          "type": "number",
                          "minimum": 0
                        }
                      }
                    },
                    "glasgow": {
                      "type": "integer",
                      "format": "int32",
                      "maximum": 15,
                      "minimum": 3
                    },
                    "protocoloTriagem": {
                      "type": "string",
                      "enum": [
                        "START",
                        "MANCHESTER"
                      ],
                      "minLength": 1,
                      "pattern": "MANCHESTER|START"
                    },
                    "classificacao": {
                      "type": "string",
                      "description": "START: VERDE, AMARELO, VERMELHO ou PRETO. MANCHESTER: AZUL, VERDE, AMARELO, LARANJA ou VERMELHO.",
                      "example": "VERDE",
                      "minLength": 1
                    },
                    "observacoes": {
                      "type": "string",
                      "example": "Atendimento fictício para apresentação",
                      "maxLength": 20000,
                      "minLength": 0
                    },
                    "medicamentos": {
                      "type": "array",
                      "description": "Lista pode ser vazia. Doses são registros, não recomendações clínicas.",
                      "items": {
                        "type": "object",
                        "properties": {
                          "medicamentoId": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "dose": {
                            "type": "number",
                            "exclusiveMinimum": 0
                          },
                          "unidade": {
                            "type": "string",
                            "maxLength": 30,
                            "minLength": 0
                          },
                          "via": {
                            "type": "string",
                            "maxLength": 50,
                            "minLength": 0
                          },
                          "administradoEm": {
                            "type": "string",
                            "format": "date-time"
                          }
                        },
                        "required": [
                          "administradoEm",
                          "dose",
                          "medicamentoId",
                          "unidade",
                          "via"
                        ]
                      },
                      "maxItems": 100,
                      "minItems": 0
                    }
                  },
                  "required": [
                    "classificacao",
                    "medicamentos",
                    "observacoes",
                    "ocorridoEm",
                    "prontuarioId",
                    "protocoloTriagem"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "versao": {
                        "type": "integer",
                        "format": "int64"
                      },
                      "criadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "atualizadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "prontuario": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "versao": {
                            "type": "integer",
                            "format": "int64"
                          },
                          "criadoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "atualizadoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "pessoa": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "format": "uuid"
                              },
                              "versao": {
                                "type": "integer",
                                "format": "int64"
                              },
                              "criadoEm": {
                                "type": "string",
                                "format": "date-time"
                              },
                              "atualizadoEm": {
                                "type": "string",
                                "format": "date-time"
                              },
                              "nome": {
                                "type": "string"
                              },
                              "documento": {
                                "type": "string"
                              },
                              "dataNascimento": {
                                "type": "string",
                                "format": "date"
                              }
                            }
                          },
                          "alergias": {
                            "type": "string"
                          },
                          "historico": {
                            "type": "string"
                          }
                        }
                      },
                      "profissional": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "nome": {
                            "type": "string"
                          },
                          "tipoCredencial": {
                            "type": "string"
                          },
                          "credencial": {
                            "type": "string"
                          },
                          "ativo": {
                            "type": "boolean"
                          },
                          "administrador": {
                            "type": "boolean"
                          }
                        }
                      },
                      "ocorridoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "glasgow": {
                        "type": "integer",
                        "format": "int32"
                      },
                      "protocoloTriagem": {
                        "type": "string"
                      },
                      "classificacao": {
                        "type": "string"
                      },
                      "observacoes": {
                        "type": "string"
                      },
                      "sinaisVitais": {
                        "type": "object",
                        "properties": {
                          "frequenciaCardiaca": {
                            "type": "integer",
                            "format": "int32",
                            "minimum": 0
                          },
                          "frequenciaRespiratoria": {
                            "type": "integer",
                            "format": "int32",
                            "minimum": 0
                          },
                          "pressaoSistolica": {
                            "type": "integer",
                            "format": "int32",
                            "minimum": 0
                          },
                          "pressaoDiastolica": {
                            "type": "integer",
                            "format": "int32",
                            "minimum": 0
                          },
                          "saturacao": {
                            "type": "integer",
                            "format": "int32",
                            "maximum": 100,
                            "minimum": 0
                          },
                          "temperatura": {
                            "type": "number",
                            "minimum": 0.0
                          },
                          "glicemia": {
                            "type": "number",
                            "minimum": 0
                          }
                        }
                      },
                      "medicamentos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "medicamento": {
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "format": "uuid"
                                },
                                "nome": {
                                  "type": "string"
                                },
                                "apresentacao": {
                                  "type": "string"
                                },
                                "unidade": {
                                  "type": "string"
                                },
                                "ativo": {
                                  "type": "boolean"
                                }
                              }
                            },
                            "dose": {
                              "type": "number"
                            },
                            "unidade": {
                              "type": "string"
                            },
                            "via": {
                              "type": "string"
                            },
                            "administradoEm": {
                              "type": "string",
                              "format": "date-time"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "404": {
              "description": "Registro não encontrado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "409": {
              "description": "Conflito de versão, registro duplicado ou chave de idempotência reutilizada com outros dados.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/sync": {
        "get": {
          "tags": [
            "Sincronização e eventos"
          ],
          "summary": "Receber dados para uso offline",
          "description": "Snapshot de pessoas, prontuários, atendimentos, medicamentos e regras.",
          "operationId": "receber",
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "pessoas": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "versao": {
                              "type": "integer",
                              "format": "int64"
                            },
                            "criadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "atualizadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "nome": {
                              "type": "string"
                            },
                            "documento": {
                              "type": "string"
                            },
                            "dataNascimento": {
                              "type": "string",
                              "format": "date"
                            }
                          }
                        }
                      },
                      "prontuarios": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "versao": {
                              "type": "integer",
                              "format": "int64"
                            },
                            "criadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "atualizadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "pessoa": {
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "format": "uuid"
                                },
                                "versao": {
                                  "type": "integer",
                                  "format": "int64"
                                },
                                "criadoEm": {
                                  "type": "string",
                                  "format": "date-time"
                                },
                                "atualizadoEm": {
                                  "type": "string",
                                  "format": "date-time"
                                },
                                "nome": {
                                  "type": "string"
                                },
                                "documento": {
                                  "type": "string"
                                },
                                "dataNascimento": {
                                  "type": "string",
                                  "format": "date"
                                }
                              }
                            },
                            "alergias": {
                              "type": "string"
                            },
                            "historico": {
                              "type": "string"
                            }
                          }
                        }
                      },
                      "atendimentos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "versao": {
                              "type": "integer",
                              "format": "int64"
                            },
                            "criadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "atualizadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "prontuario": {
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "format": "uuid"
                                },
                                "versao": {
                                  "type": "integer",
                                  "format": "int64"
                                },
                                "criadoEm": {
                                  "type": "string",
                                  "format": "date-time"
                                },
                                "atualizadoEm": {
                                  "type": "string",
                                  "format": "date-time"
                                },
                                "pessoa": {
                                  "type": "object",
                                  "properties": {
                                    "id": {
                                      "type": "string",
                                      "format": "uuid"
                                    },
                                    "versao": {
                                      "type": "integer",
                                      "format": "int64"
                                    },
                                    "criadoEm": {
                                      "type": "string",
                                      "format": "date-time"
                                    },
                                    "atualizadoEm": {
                                      "type": "string",
                                      "format": "date-time"
                                    },
                                    "nome": {
                                      "type": "string"
                                    },
                                    "documento": {
                                      "type": "string"
                                    },
                                    "dataNascimento": {
                                      "type": "string",
                                      "format": "date"
                                    }
                                  }
                                },
                                "alergias": {
                                  "type": "string"
                                },
                                "historico": {
                                  "type": "string"
                                }
                              }
                            },
                            "profissional": {
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "format": "uuid"
                                },
                                "nome": {
                                  "type": "string"
                                },
                                "tipoCredencial": {
                                  "type": "string"
                                },
                                "credencial": {
                                  "type": "string"
                                },
                                "ativo": {
                                  "type": "boolean"
                                },
                                "administrador": {
                                  "type": "boolean"
                                }
                              }
                            },
                            "ocorridoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "glasgow": {
                              "type": "integer",
                              "format": "int32"
                            },
                            "protocoloTriagem": {
                              "type": "string"
                            },
                            "classificacao": {
                              "type": "string"
                            },
                            "observacoes": {
                              "type": "string"
                            },
                            "sinaisVitais": {
                              "type": "object",
                              "properties": {
                                "frequenciaCardiaca": {
                                  "type": "integer",
                                  "format": "int32",
                                  "minimum": 0
                                },
                                "frequenciaRespiratoria": {
                                  "type": "integer",
                                  "format": "int32",
                                  "minimum": 0
                                },
                                "pressaoSistolica": {
                                  "type": "integer",
                                  "format": "int32",
                                  "minimum": 0
                                },
                                "pressaoDiastolica": {
                                  "type": "integer",
                                  "format": "int32",
                                  "minimum": 0
                                },
                                "saturacao": {
                                  "type": "integer",
                                  "format": "int32",
                                  "maximum": 100,
                                  "minimum": 0
                                },
                                "temperatura": {
                                  "type": "number",
                                  "minimum": 0.0
                                },
                                "glicemia": {
                                  "type": "number",
                                  "minimum": 0
                                }
                              }
                            },
                            "medicamentos": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "medicamento": {
                                    "type": "object",
                                    "properties": {
                                      "id": {
                                        "type": "string",
                                        "format": "uuid"
                                      },
                                      "nome": {
                                        "type": "string"
                                      },
                                      "apresentacao": {
                                        "type": "string"
                                      },
                                      "unidade": {
                                        "type": "string"
                                      },
                                      "ativo": {
                                        "type": "boolean"
                                      }
                                    }
                                  },
                                  "dose": {
                                    "type": "number"
                                  },
                                  "unidade": {
                                    "type": "string"
                                  },
                                  "via": {
                                    "type": "string"
                                  },
                                  "administradoEm": {
                                    "type": "string",
                                    "format": "date-time"
                                  }
                                }
                              }
                            }
                          }
                        }
                      },
                      "medicamentos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "nome": {
                              "type": "string"
                            },
                            "apresentacao": {
                              "type": "string"
                            },
                            "unidade": {
                              "type": "string"
                            },
                            "ativo": {
                              "type": "boolean"
                            }
                          }
                        }
                      },
                      "regras": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "codigo": {
                              "type": "string"
                            },
                            "descricao": {
                              "type": "string"
                            },
                            "versao": {
                              "type": "integer",
                              "format": "int64"
                            },
                            "ativo": {
                              "type": "boolean"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            }
          }
        },
        "post": {
          "tags": [
            "Sincronização e eventos"
          ],
          "summary": "Enviar operações offline",
          "description": "Lote de até 100 operações. operacaoId é a chave de idempotência. Cada resultado deve ser conferido: HTTP 200 pode conter SINCRONIZADO, CONFLITO ou ERRO. Em atualização use versaoBase. dados segue PessoaDTO, ProntuarioDTO ou AtendimentoDTO conforme tipo.",
          "operationId": "enviar",
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "operacoes": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "operacaoId": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "id": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "tipo": {
                            "type": "string",
                            "enum": [
                              "PESSOA",
                              "PRONTUARIO",
                              "ATENDIMENTO"
                            ],
                            "minLength": 1,
                            "pattern": "PESSOA|PRONTUARIO|ATENDIMENTO"
                          },
                          "acao": {
                            "type": "string",
                            "enum": [
                              "CRIAR",
                              "ATUALIZAR"
                            ],
                            "minLength": 1,
                            "pattern": "CRIAR|ATUALIZAR"
                          },
                          "versaoBase": {
                            "type": "integer",
                            "format": "int64",
                            "minimum": 0
                          },
                          "dados": {
                            "description": "Campos do DTO correspondente ao tipo. IDs relacionados devem existir ou ter sido sincronizados antes.",
                            "type": "object"
                          }
                        },
                        "required": [
                          "acao",
                          "dados",
                          "id",
                          "operacaoId",
                          "tipo"
                        ]
                      },
                      "maxItems": 100,
                      "minItems": 0
                    }
                  },
                  "required": [
                    "operacoes"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "operacaoId": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "status": {
                          "type": "string",
                          "enum": [
                            "SINCRONIZADO",
                            "CONFLITO",
                            "ERRO"
                          ]
                        },
                        "registro": {},
                        "erro": {
                          "type": "string"
                        },
                        "codigo": {
                          "type": "integer",
                          "format": "int32"
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/prontuario": {
        "get": {
          "tags": [
            "Prontuários"
          ],
          "summary": "Listar prontuários",
          "description": "Históricos e alergias vinculados às pessoas.",
          "operationId": "listar",
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "versao": {
                          "type": "integer",
                          "format": "int64"
                        },
                        "criadoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "atualizadoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "pessoa": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "versao": {
                              "type": "integer",
                              "format": "int64"
                            },
                            "criadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "atualizadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "nome": {
                              "type": "string"
                            },
                            "documento": {
                              "type": "string"
                            },
                            "dataNascimento": {
                              "type": "string",
                              "format": "date"
                            }
                          }
                        },
                        "alergias": {
                          "type": "string"
                        },
                        "historico": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            }
          }
        },
        "post": {
          "tags": [
            "Prontuários"
          ],
          "summary": "Cadastrar prontuário",
          "description": "Informe pessoaId de uma pessoa existente e Idempotency-Key.",
          "operationId": "criar",
          "parameters": [
            {
              "name": "Idempotency-Key",
              "in": "header",
              "description": "UUID único por operação. Em uma repetição, envie a mesma chave e o mesmo conteúdo; uma nova operação exige nova chave.",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "versao": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Versão atual do prontuário ao atualizar.",
                      "example": 0,
                      "minimum": 0
                    },
                    "pessoaId": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "alergias": {
                      "type": "string",
                      "example": "Não informadas",
                      "maxLength": 10000,
                      "minLength": 0
                    },
                    "historico": {
                      "type": "string",
                      "example": "Dados fictícios para demonstração",
                      "maxLength": 20000,
                      "minLength": 0
                    }
                  },
                  "required": [
                    "alergias",
                    "historico",
                    "pessoaId"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "201": {
              "description": "Registro criado",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "versao": {
                        "type": "integer",
                        "format": "int64"
                      },
                      "criadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "atualizadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "pessoa": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "versao": {
                            "type": "integer",
                            "format": "int64"
                          },
                          "criadoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "atualizadoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "nome": {
                            "type": "string"
                          },
                          "documento": {
                            "type": "string"
                          },
                          "dataNascimento": {
                            "type": "string",
                            "format": "date"
                          }
                        }
                      },
                      "alergias": {
                        "type": "string"
                      },
                      "historico": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "409": {
              "description": "Conflito de versão, registro duplicado ou chave de idempotência reutilizada com outros dados.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/profissional": {
        "get": {
          "tags": [
            "Profissionais"
          ],
          "summary": "Listar profissionais [ADMIN]",
          "description": "Somente administrador. As senhas e seus hashes não são expostos.",
          "operationId": "listar_1",
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "nome": {
                          "type": "string"
                        },
                        "tipoCredencial": {
                          "type": "string"
                        },
                        "credencial": {
                          "type": "string"
                        },
                        "ativo": {
                          "type": "boolean"
                        },
                        "administrador": {
                          "type": "boolean"
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            }
          }
        },
        "post": {
          "tags": [
            "Profissionais"
          ],
          "summary": "Cadastrar profissional [ADMIN]",
          "description": "Somente administrador. Credencial única: CRM, COREN ou identificação de socorrista. Senha de 12 a 72 caracteres e no máximo 72 bytes UTF-8.",
          "operationId": "criar_1",
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "nome": {
                      "type": "string",
                      "example": "Profissional de demonstração",
                      "maxLength": 150,
                      "minLength": 0
                    },
                    "tipoCredencial": {
                      "type": "string",
                      "enum": [
                        "CRM",
                        "COREN",
                        "SOCORRISTA"
                      ],
                      "minLength": 1,
                      "pattern": "CRM|COREN|SOCORRISTA"
                    },
                    "credencial": {
                      "type": "string",
                      "example": "SOCORRISTA-DEMO",
                      "maxLength": 100,
                      "minLength": 0
                    },
                    "senha": {
                      "type": "string",
                      "format": "password",
                      "maxLength": 72,
                      "minLength": 12,
                      "writeOnly": true
                    },
                    "administrador": {
                      "type": "boolean",
                      "example": false
                    }
                  },
                  "required": [
                    "credencial",
                    "nome",
                    "senha",
                    "tipoCredencial"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "nome": {
                        "type": "string"
                      },
                      "tipoCredencial": {
                        "type": "string"
                      },
                      "credencial": {
                        "type": "string"
                      },
                      "ativo": {
                        "type": "boolean"
                      },
                      "administrador": {
                        "type": "boolean"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "409": {
              "description": "Conflito de versão, registro duplicado ou chave de idempotência reutilizada com outros dados.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/pessoa": {
        "get": {
          "tags": [
            "Pessoas"
          ],
          "summary": "Listar pessoas",
          "description": "Pacientes cadastrados no servidor.",
          "operationId": "listar_2",
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "versao": {
                          "type": "integer",
                          "format": "int64"
                        },
                        "criadoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "atualizadoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "nome": {
                          "type": "string"
                        },
                        "documento": {
                          "type": "string"
                        },
                        "dataNascimento": {
                          "type": "string",
                          "format": "date"
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            }
          }
        },
        "post": {
          "tags": [
            "Pessoas"
          ],
          "summary": "Cadastrar pessoa",
          "description": "Idempotency-Key obrigatório. O ID pode ser gerado no cliente para permitir sincronização offline.",
          "operationId": "criar_2",
          "parameters": [
            {
              "name": "Idempotency-Key",
              "in": "header",
              "description": "UUID único por operação. Em uma repetição, envie a mesma chave e o mesmo conteúdo; uma nova operação exige nova chave.",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "versao": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Versão recebida na consulta; obrigatória na atualização. Não incremente manualmente.",
                      "example": 0,
                      "minimum": 0
                    },
                    "nome": {
                      "type": "string",
                      "example": "Paciente de demonstração",
                      "maxLength": 150,
                      "minLength": 0
                    },
                    "documento": {
                      "type": "string",
                      "example": "DEMO-001",
                      "maxLength": 50,
                      "minLength": 0
                    },
                    "dataNascimento": {
                      "type": "string",
                      "format": "date",
                      "example": "1990-01-01"
                    }
                  },
                  "required": [
                    "nome"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "201": {
              "description": "Registro criado",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "versao": {
                        "type": "integer",
                        "format": "int64"
                      },
                      "criadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "atualizadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "nome": {
                        "type": "string"
                      },
                      "documento": {
                        "type": "string"
                      },
                      "dataNascimento": {
                        "type": "string",
                        "format": "date"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "409": {
              "description": "Conflito de versão, registro duplicado ou chave de idempotência reutilizada com outros dados.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/medicamento": {
        "get": {
          "tags": [
            "Medicamentos e regras"
          ],
          "summary": "Listar catálogo de medicamentos",
          "description": "Inclui ativos e inativos. Para novos atendimentos selecione apenas os ativos.",
          "operationId": "listar_3",
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "nome": {
                          "type": "string"
                        },
                        "apresentacao": {
                          "type": "string"
                        },
                        "unidade": {
                          "type": "string"
                        },
                        "ativo": {
                          "type": "boolean"
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            }
          }
        },
        "post": {
          "tags": [
            "Medicamentos e regras"
          ],
          "summary": "Cadastrar medicamento [ADMIN]",
          "description": "Somente administrador. Cria um item do catálogo, sem prescrição ou cálculo de dose.",
          "operationId": "criar_3",
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "nome": {
                      "type": "string",
                      "example": "Medicamento fictício de demonstração",
                      "maxLength": 150,
                      "minLength": 0
                    },
                    "apresentacao": {
                      "type": "string",
                      "example": "Apresentação fictícia",
                      "maxLength": 150,
                      "minLength": 0
                    },
                    "unidade": {
                      "type": "string",
                      "example": "unidade",
                      "maxLength": 30,
                      "minLength": 0
                    },
                    "ativo": {
                      "type": "boolean",
                      "description": "Na atualização, false inativa e true reativa.",
                      "example": true
                    }
                  },
                  "required": [
                    "apresentacao",
                    "nome",
                    "unidade"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "201": {
              "description": "Registro criado",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "nome": {
                        "type": "string"
                      },
                      "apresentacao": {
                        "type": "string"
                      },
                      "unidade": {
                        "type": "string"
                      },
                      "ativo": {
                        "type": "boolean"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "409": {
              "description": "Conflito de versão, registro duplicado ou chave de idempotência reutilizada com outros dados.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/log": {
        "post": {
          "tags": [
            "Sincronização e eventos"
          ],
          "summary": "Enviar eventos offline",
          "description": "Até 100 eventos por lote. eventoId elimina duplicatas. Retorna contagem de recebidos e repetidos.",
          "operationId": "logs",
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "eventos": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "eventoId": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "ocorridoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "acao": {
                            "type": "string",
                            "example": "ATENDIMENTO_SALVO_LOCAL",
                            "maxLength": 100,
                            "minLength": 0
                          },
                          "entidadeId": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "detalhe": {
                            "type": "string",
                            "example": "Evento fictício registrado sem conexão",
                            "maxLength": 2000,
                            "minLength": 0
                          }
                        },
                        "required": [
                          "acao",
                          "eventoId",
                          "ocorridoEm"
                        ]
                      },
                      "maxItems": 100,
                      "minItems": 0
                    }
                  },
                  "required": [
                    "eventos"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "additionalProperties": {
                      "type": "integer",
                      "format": "int32"
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/auth/login": {
        "post": {
          "tags": [
            "Autenticação"
          ],
          "summary": "Autenticar profissional",
          "description": "Rota pública. Retorna JWT RS256 e perfil ativo; o token expira em 3600 segundos.",
          "operationId": "login",
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "credencial": {
                      "type": "string",
                      "example": "SOCORRISTA-ADMIN",
                      "maxLength": 100,
                      "minLength": 0
                    },
                    "senha": {
                      "type": "string",
                      "format": "password",
                      "description": "Sua senha atual; nenhum exemplo contém senha real.",
                      "maxLength": 128,
                      "minLength": 0,
                      "writeOnly": true
                    }
                  },
                  "required": [
                    "credencial",
                    "senha"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "token": {
                        "type": "string"
                      },
                      "validade": {
                        "type": "integer",
                        "format": "int64",
                        "writeOnly": true
                      },
                      "profissional": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "nome": {
                            "type": "string"
                          },
                          "tipoCredencial": {
                            "type": "string"
                          },
                          "credencial": {
                            "type": "string"
                          },
                          "ativo": {
                            "type": "boolean"
                          },
                          "administrador": {
                            "type": "boolean"
                          }
                        }
                      },
                      "expiraEmSegundos": {
                        "type": "integer",
                        "format": "int64"
                      },
                      "tipo": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          },
          "security": []
        }
      },
      "/atendimento": {
        "get": {
          "tags": [
            "Atendimentos"
          ],
          "summary": "Listar atendimentos",
          "description": "Registros clínicos do servidor.",
          "operationId": "listar_4",
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "versao": {
                          "type": "integer",
                          "format": "int64"
                        },
                        "criadoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "atualizadoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "prontuario": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "versao": {
                              "type": "integer",
                              "format": "int64"
                            },
                            "criadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "atualizadoEm": {
                              "type": "string",
                              "format": "date-time"
                            },
                            "pessoa": {
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "format": "uuid"
                                },
                                "versao": {
                                  "type": "integer",
                                  "format": "int64"
                                },
                                "criadoEm": {
                                  "type": "string",
                                  "format": "date-time"
                                },
                                "atualizadoEm": {
                                  "type": "string",
                                  "format": "date-time"
                                },
                                "nome": {
                                  "type": "string"
                                },
                                "documento": {
                                  "type": "string"
                                },
                                "dataNascimento": {
                                  "type": "string",
                                  "format": "date"
                                }
                              }
                            },
                            "alergias": {
                              "type": "string"
                            },
                            "historico": {
                              "type": "string"
                            }
                          }
                        },
                        "profissional": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "nome": {
                              "type": "string"
                            },
                            "tipoCredencial": {
                              "type": "string"
                            },
                            "credencial": {
                              "type": "string"
                            },
                            "ativo": {
                              "type": "boolean"
                            },
                            "administrador": {
                              "type": "boolean"
                            }
                          }
                        },
                        "ocorridoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "glasgow": {
                          "type": "integer",
                          "format": "int32"
                        },
                        "protocoloTriagem": {
                          "type": "string"
                        },
                        "classificacao": {
                          "type": "string"
                        },
                        "observacoes": {
                          "type": "string"
                        },
                        "sinaisVitais": {
                          "type": "object",
                          "properties": {
                            "frequenciaCardiaca": {
                              "type": "integer",
                              "format": "int32",
                              "minimum": 0
                            },
                            "frequenciaRespiratoria": {
                              "type": "integer",
                              "format": "int32",
                              "minimum": 0
                            },
                            "pressaoSistolica": {
                              "type": "integer",
                              "format": "int32",
                              "minimum": 0
                            },
                            "pressaoDiastolica": {
                              "type": "integer",
                              "format": "int32",
                              "minimum": 0
                            },
                            "saturacao": {
                              "type": "integer",
                              "format": "int32",
                              "maximum": 100,
                              "minimum": 0
                            },
                            "temperatura": {
                              "type": "number",
                              "minimum": 0.0
                            },
                            "glicemia": {
                              "type": "number",
                              "minimum": 0
                            }
                          }
                        },
                        "medicamentos": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "medicamento": {
                                "type": "object",
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "format": "uuid"
                                  },
                                  "nome": {
                                    "type": "string"
                                  },
                                  "apresentacao": {
                                    "type": "string"
                                  },
                                  "unidade": {
                                    "type": "string"
                                  },
                                  "ativo": {
                                    "type": "boolean"
                                  }
                                }
                              },
                              "dose": {
                                "type": "number"
                              },
                              "unidade": {
                                "type": "string"
                              },
                              "via": {
                                "type": "string"
                              },
                              "administradoEm": {
                                "type": "string",
                                "format": "date-time"
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            }
          }
        },
        "post": {
          "tags": [
            "Atendimentos"
          ],
          "summary": "Registrar atendimento",
          "description": "Requer prontuarioId existente, Idempotency-Key e medicamentos ativos do catálogo. Não realiza prescrição nem calcula dose.",
          "operationId": "criar_4",
          "parameters": [
            {
              "name": "Idempotency-Key",
              "in": "header",
              "description": "UUID único por operação. Em uma repetição, envie a mesma chave e o mesmo conteúdo; uma nova operação exige nova chave.",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "versao": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Versão atual do atendimento ao atualizar.",
                      "example": 0,
                      "minimum": 0
                    },
                    "prontuarioId": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "ocorridoEm": {
                      "type": "string",
                      "format": "date-time"
                    },
                    "sinaisVitais": {
                      "type": "object",
                      "properties": {
                        "frequenciaCardiaca": {
                          "type": "integer",
                          "format": "int32",
                          "minimum": 0
                        },
                        "frequenciaRespiratoria": {
                          "type": "integer",
                          "format": "int32",
                          "minimum": 0
                        },
                        "pressaoSistolica": {
                          "type": "integer",
                          "format": "int32",
                          "minimum": 0
                        },
                        "pressaoDiastolica": {
                          "type": "integer",
                          "format": "int32",
                          "minimum": 0
                        },
                        "saturacao": {
                          "type": "integer",
                          "format": "int32",
                          "maximum": 100,
                          "minimum": 0
                        },
                        "temperatura": {
                          "type": "number",
                          "minimum": 0.0
                        },
                        "glicemia": {
                          "type": "number",
                          "minimum": 0
                        }
                      }
                    },
                    "glasgow": {
                      "type": "integer",
                      "format": "int32",
                      "maximum": 15,
                      "minimum": 3
                    },
                    "protocoloTriagem": {
                      "type": "string",
                      "enum": [
                        "START",
                        "MANCHESTER"
                      ],
                      "minLength": 1,
                      "pattern": "MANCHESTER|START"
                    },
                    "classificacao": {
                      "type": "string",
                      "description": "START: VERDE, AMARELO, VERMELHO ou PRETO. MANCHESTER: AZUL, VERDE, AMARELO, LARANJA ou VERMELHO.",
                      "example": "VERDE",
                      "minLength": 1
                    },
                    "observacoes": {
                      "type": "string",
                      "example": "Atendimento fictício para apresentação",
                      "maxLength": 20000,
                      "minLength": 0
                    },
                    "medicamentos": {
                      "type": "array",
                      "description": "Lista pode ser vazia. Doses são registros, não recomendações clínicas.",
                      "items": {
                        "type": "object",
                        "properties": {
                          "medicamentoId": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "dose": {
                            "type": "number",
                            "exclusiveMinimum": 0
                          },
                          "unidade": {
                            "type": "string",
                            "maxLength": 30,
                            "minLength": 0
                          },
                          "via": {
                            "type": "string",
                            "maxLength": 50,
                            "minLength": 0
                          },
                          "administradoEm": {
                            "type": "string",
                            "format": "date-time"
                          }
                        },
                        "required": [
                          "administradoEm",
                          "dose",
                          "medicamentoId",
                          "unidade",
                          "via"
                        ]
                      },
                      "maxItems": 100,
                      "minItems": 0
                    }
                  },
                  "required": [
                    "classificacao",
                    "medicamentos",
                    "observacoes",
                    "ocorridoEm",
                    "prontuarioId",
                    "protocoloTriagem"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "201": {
              "description": "Registro criado",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "versao": {
                        "type": "integer",
                        "format": "int64"
                      },
                      "criadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "atualizadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "prontuario": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "versao": {
                            "type": "integer",
                            "format": "int64"
                          },
                          "criadoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "atualizadoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "pessoa": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "format": "uuid"
                              },
                              "versao": {
                                "type": "integer",
                                "format": "int64"
                              },
                              "criadoEm": {
                                "type": "string",
                                "format": "date-time"
                              },
                              "atualizadoEm": {
                                "type": "string",
                                "format": "date-time"
                              },
                              "nome": {
                                "type": "string"
                              },
                              "documento": {
                                "type": "string"
                              },
                              "dataNascimento": {
                                "type": "string",
                                "format": "date"
                              }
                            }
                          },
                          "alergias": {
                            "type": "string"
                          },
                          "historico": {
                            "type": "string"
                          }
                        }
                      },
                      "profissional": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "nome": {
                            "type": "string"
                          },
                          "tipoCredencial": {
                            "type": "string"
                          },
                          "credencial": {
                            "type": "string"
                          },
                          "ativo": {
                            "type": "boolean"
                          },
                          "administrador": {
                            "type": "boolean"
                          }
                        }
                      },
                      "ocorridoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "glasgow": {
                        "type": "integer",
                        "format": "int32"
                      },
                      "protocoloTriagem": {
                        "type": "string"
                      },
                      "classificacao": {
                        "type": "string"
                      },
                      "observacoes": {
                        "type": "string"
                      },
                      "sinaisVitais": {
                        "type": "object",
                        "properties": {
                          "frequenciaCardiaca": {
                            "type": "integer",
                            "format": "int32",
                            "minimum": 0
                          },
                          "frequenciaRespiratoria": {
                            "type": "integer",
                            "format": "int32",
                            "minimum": 0
                          },
                          "pressaoSistolica": {
                            "type": "integer",
                            "format": "int32",
                            "minimum": 0
                          },
                          "pressaoDiastolica": {
                            "type": "integer",
                            "format": "int32",
                            "minimum": 0
                          },
                          "saturacao": {
                            "type": "integer",
                            "format": "int32",
                            "maximum": 100,
                            "minimum": 0
                          },
                          "temperatura": {
                            "type": "number",
                            "minimum": 0.0
                          },
                          "glicemia": {
                            "type": "number",
                            "minimum": 0
                          }
                        }
                      },
                      "medicamentos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "medicamento": {
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "format": "uuid"
                                },
                                "nome": {
                                  "type": "string"
                                },
                                "apresentacao": {
                                  "type": "string"
                                },
                                "unidade": {
                                  "type": "string"
                                },
                                "ativo": {
                                  "type": "boolean"
                                }
                              }
                            },
                            "dose": {
                              "type": "number"
                            },
                            "unidade": {
                              "type": "string"
                            },
                            "via": {
                              "type": "string"
                            },
                            "administradoEm": {
                              "type": "string",
                              "format": "date-time"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "409": {
              "description": "Conflito de versão, registro duplicado ou chave de idempotência reutilizada com outros dados.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/atendimento/{id}/email": {
        "post": {
          "tags": [
            "PDF e e-mail"
          ],
          "summary": "Enviar ficha por e-mail",
          "description": "ENVIO REAL. A Java pede o PDF à Python e encaminha o arquivo à Node.js. Use destinatário autorizado e uma Idempotency-Key por envio; a mesma chave evita duplicação. A aceitação SMTP não comprova leitura ou chegada à caixa de entrada.",
          "operationId": "email",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            },
            {
              "name": "Idempotency-Key",
              "in": "header",
              "description": "UUID único por operação. Em uma repetição, envie a mesma chave e o mesmo conteúdo; uma nova operação exige nova chave.",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "requestBody": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "destinatario": {
                      "type": "string",
                      "format": "email",
                      "example": "destinatario@example.invalid",
                      "maxLength": 254,
                      "minLength": 0
                    }
                  },
                  "required": [
                    "destinatario"
                  ]
                }
              }
            },
            "required": true
          },
          "responses": {
            "200": {
              "description": "Mensagem aceita pelo SMTP",
              "content": {
                "text/plain": {
                  "schema": {
                    "type": "string"
                  }
                }
              }
            },
            "502": {
              "description": "Falha no serviço externo ou confirmação SMTP incerta",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "string"
                  }
                }
              }
            },
            "503": {
              "description": "Serviço externo ou SMTP indisponível",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "string"
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "400": {
              "description": "Campos, JSON ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "404": {
              "description": "Registro não encontrado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            },
            "409": {
              "description": "Conflito de versão, registro duplicado ou chave de idempotência reutilizada com outros dados.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/regra": {
        "get": {
          "tags": [
            "Medicamentos e regras"
          ],
          "summary": "Listar regras de apoio",
          "description": "Regras disponíveis para o aplicativo do socorrista.",
          "operationId": "regras",
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "codigo": {
                          "type": "string"
                        },
                        "descricao": {
                          "type": "string"
                        },
                        "versao": {
                          "type": "integer",
                          "format": "int64"
                        },
                        "ativo": {
                          "type": "boolean"
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            }
          }
        }
      },
      "/auth/public-key": {
        "get": {
          "tags": [
            "Autenticação"
          ],
          "summary": "Consultar chave pública",
          "description": "Retorna a chave RSA pública em PEM. Não retorna chave privada.",
          "operationId": "chavePublica",
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "text/plain": {
                  "schema": {
                    "type": "string"
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            }
          }
        }
      },
      "/auth/me": {
        "get": {
          "tags": [
            "Autenticação"
          ],
          "summary": "Consultar meu perfil",
          "description": "Consulta o profissional autenticado e seu estado atual no banco.",
          "operationId": "me",
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "nome": {
                        "type": "string"
                      },
                      "tipoCredencial": {
                        "type": "string"
                      },
                      "credencial": {
                        "type": "string"
                      },
                      "ativo": {
                        "type": "boolean"
                      },
                      "administrador": {
                        "type": "boolean"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            }
          }
        }
      },
      "/auditoria/offline": {
        "get": {
          "tags": [
            "Auditoria"
          ],
          "summary": "Consultar eventos offline [ADMIN]",
          "description": "Até 200 eventos já sincronizados. Eventos ainda no dispositivo são enviados por POST /log.",
          "operationId": "offline",
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "eventoId": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "profissionalId": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "ocorridoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "recebidoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "acao": {
                          "type": "string"
                        },
                        "entidadeId": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "detalhe": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            }
          }
        }
      },
      "/auditoria/clinica": {
        "get": {
          "tags": [
            "Auditoria"
          ],
          "summary": "Consultar alterações [ADMIN]",
          "description": "Até 200 alterações recentes, com estado anterior e posterior em JSON.",
          "operationId": "clinica",
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "profissionalId": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "tipo": {
                          "type": "string"
                        },
                        "entidadeId": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "ocorridoEm": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "anterior": {
                          "type": "string"
                        },
                        "posterior": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            }
          }
        }
      },
      "/auditoria/acessos": {
        "get": {
          "tags": [
            "Auditoria"
          ],
          "summary": "Consultar acessos [ADMIN]",
          "description": "Até 200 registros mais recentes: dataHora, ipCliente, profissionalId, metodo, rota, statusCode e duracaoMs.",
          "operationId": "acessos",
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "dataHora": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "ipCliente": {
                          "type": "string"
                        },
                        "profissionalId": {
                          "type": "string",
                          "format": "uuid"
                        },
                        "metodo": {
                          "type": "string"
                        },
                        "rota": {
                          "type": "string"
                        },
                        "statusCode": {
                          "type": "integer",
                          "format": "int32"
                        },
                        "duracaoMs": {
                          "type": "integer",
                          "format": "int64"
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            }
          }
        }
      },
      "/atendimento/{id}/pdf": {
        "get": {
          "tags": [
            "PDF e e-mail"
          ],
          "summary": "Baixar ficha em PDF",
          "description": "A Java monta os dados do atendimento, solicita o PDF à Python e devolve o arquivo.",
          "operationId": "pdf",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Ficha em PDF",
              "content": {
                "application/pdf": {
                  "schema": {
                    "type": "string",
                    "format": "binary"
                  }
                }
              }
            },
            "503": {
              "description": "Serviço de documentos indisponível",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "string",
                    "format": "byte"
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "404": {
              "description": "Registro não encontrado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/atendimento/detalhe/{id}": {
        "get": {
          "tags": [
            "Atendimentos"
          ],
          "summary": "Consultar atendimento por ID",
          "description": "id é o UUID do atendimento.",
          "operationId": "detalhe",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "versao": {
                        "type": "integer",
                        "format": "int64"
                      },
                      "criadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "atualizadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "prontuario": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "versao": {
                            "type": "integer",
                            "format": "int64"
                          },
                          "criadoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "atualizadoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "pessoa": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "format": "uuid"
                              },
                              "versao": {
                                "type": "integer",
                                "format": "int64"
                              },
                              "criadoEm": {
                                "type": "string",
                                "format": "date-time"
                              },
                              "atualizadoEm": {
                                "type": "string",
                                "format": "date-time"
                              },
                              "nome": {
                                "type": "string"
                              },
                              "documento": {
                                "type": "string"
                              },
                              "dataNascimento": {
                                "type": "string",
                                "format": "date"
                              }
                            }
                          },
                          "alergias": {
                            "type": "string"
                          },
                          "historico": {
                            "type": "string"
                          }
                        }
                      },
                      "profissional": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "nome": {
                            "type": "string"
                          },
                          "tipoCredencial": {
                            "type": "string"
                          },
                          "credencial": {
                            "type": "string"
                          },
                          "ativo": {
                            "type": "boolean"
                          },
                          "administrador": {
                            "type": "boolean"
                          }
                        }
                      },
                      "ocorridoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "glasgow": {
                        "type": "integer",
                        "format": "int32"
                      },
                      "protocoloTriagem": {
                        "type": "string"
                      },
                      "classificacao": {
                        "type": "string"
                      },
                      "observacoes": {
                        "type": "string"
                      },
                      "sinaisVitais": {
                        "type": "object",
                        "properties": {
                          "frequenciaCardiaca": {
                            "type": "integer",
                            "format": "int32",
                            "minimum": 0
                          },
                          "frequenciaRespiratoria": {
                            "type": "integer",
                            "format": "int32",
                            "minimum": 0
                          },
                          "pressaoSistolica": {
                            "type": "integer",
                            "format": "int32",
                            "minimum": 0
                          },
                          "pressaoDiastolica": {
                            "type": "integer",
                            "format": "int32",
                            "minimum": 0
                          },
                          "saturacao": {
                            "type": "integer",
                            "format": "int32",
                            "maximum": 100,
                            "minimum": 0
                          },
                          "temperatura": {
                            "type": "number",
                            "minimum": 0.0
                          },
                          "glicemia": {
                            "type": "number",
                            "minimum": 0
                          }
                        }
                      },
                      "medicamentos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "medicamento": {
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "format": "uuid"
                                },
                                "nome": {
                                  "type": "string"
                                },
                                "apresentacao": {
                                  "type": "string"
                                },
                                "unidade": {
                                  "type": "string"
                                },
                                "ativo": {
                                  "type": "boolean"
                                }
                              }
                            },
                            "dose": {
                              "type": "number"
                            },
                            "unidade": {
                              "type": "string"
                            },
                            "via": {
                              "type": "string"
                            },
                            "administradoEm": {
                              "type": "string",
                              "format": "date-time"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Credencial, senha ou token inválido/expirado. A resposta do filtro JWT pode não conter corpo."
            },
            "403": {
              "description": "Profissional sem a permissão necessária."
            },
            "404": {
              "description": "Registro não encontrado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        }
                      },
                      "registroAtual": {
                        "type": "object"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "components": {
      "schemas": {
        "ProntuarioDTO": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "versao": {
              "type": "integer",
              "format": "int64",
              "description": "Versão atual do prontuário ao atualizar.",
              "example": 0,
              "minimum": 0
            },
            "pessoaId": {
              "type": "string",
              "format": "uuid"
            },
            "alergias": {
              "type": "string",
              "example": "Não informadas",
              "maxLength": 10000,
              "minLength": 0
            },
            "historico": {
              "type": "string",
              "example": "Dados fictícios para demonstração",
              "maxLength": 20000,
              "minLength": 0
            }
          },
          "required": [
            "alergias",
            "historico",
            "pessoaId"
          ]
        },
        "Pessoa": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "versao": {
              "type": "integer",
              "format": "int64"
            },
            "criadoEm": {
              "type": "string",
              "format": "date-time"
            },
            "atualizadoEm": {
              "type": "string",
              "format": "date-time"
            },
            "nome": {
              "type": "string"
            },
            "documento": {
              "type": "string"
            },
            "dataNascimento": {
              "type": "string",
              "format": "date"
            }
          }
        },
        "Prontuario": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "versao": {
              "type": "integer",
              "format": "int64"
            },
            "criadoEm": {
              "type": "string",
              "format": "date-time"
            },
            "atualizadoEm": {
              "type": "string",
              "format": "date-time"
            },
            "pessoa": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid"
                },
                "versao": {
                  "type": "integer",
                  "format": "int64"
                },
                "criadoEm": {
                  "type": "string",
                  "format": "date-time"
                },
                "atualizadoEm": {
                  "type": "string",
                  "format": "date-time"
                },
                "nome": {
                  "type": "string"
                },
                "documento": {
                  "type": "string"
                },
                "dataNascimento": {
                  "type": "string",
                  "format": "date"
                }
              }
            },
            "alergias": {
              "type": "string"
            },
            "historico": {
              "type": "string"
            }
          }
        },
        "PessoaDTO": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "versao": {
              "type": "integer",
              "format": "int64",
              "description": "Versão recebida na consulta; obrigatória na atualização. Não incremente manualmente.",
              "example": 0,
              "minimum": 0
            },
            "nome": {
              "type": "string",
              "example": "Paciente de demonstração",
              "maxLength": 150,
              "minLength": 0
            },
            "documento": {
              "type": "string",
              "example": "DEMO-001",
              "maxLength": 50,
              "minLength": 0
            },
            "dataNascimento": {
              "type": "string",
              "format": "date",
              "example": "1990-01-01"
            }
          },
          "required": [
            "nome"
          ]
        },
        "MedicamentoDTO": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "nome": {
              "type": "string",
              "example": "Medicamento fictício de demonstração",
              "maxLength": 150,
              "minLength": 0
            },
            "apresentacao": {
              "type": "string",
              "example": "Apresentação fictícia",
              "maxLength": 150,
              "minLength": 0
            },
            "unidade": {
              "type": "string",
              "example": "unidade",
              "maxLength": 30,
              "minLength": 0
            },
            "ativo": {
              "type": "boolean",
              "description": "Na atualização, false inativa e true reativa.",
              "example": true
            }
          },
          "required": [
            "apresentacao",
            "nome",
            "unidade"
          ]
        },
        "Medicamento": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "nome": {
              "type": "string"
            },
            "apresentacao": {
              "type": "string"
            },
            "unidade": {
              "type": "string"
            },
            "ativo": {
              "type": "boolean"
            }
          }
        },
        "AtendimentoDTO": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "versao": {
              "type": "integer",
              "format": "int64",
              "description": "Versão atual do atendimento ao atualizar.",
              "example": 0,
              "minimum": 0
            },
            "prontuarioId": {
              "type": "string",
              "format": "uuid"
            },
            "ocorridoEm": {
              "type": "string",
              "format": "date-time"
            },
            "sinaisVitais": {
              "type": "object",
              "properties": {
                "frequenciaCardiaca": {
                  "type": "integer",
                  "format": "int32",
                  "minimum": 0
                },
                "frequenciaRespiratoria": {
                  "type": "integer",
                  "format": "int32",
                  "minimum": 0
                },
                "pressaoSistolica": {
                  "type": "integer",
                  "format": "int32",
                  "minimum": 0
                },
                "pressaoDiastolica": {
                  "type": "integer",
                  "format": "int32",
                  "minimum": 0
                },
                "saturacao": {
                  "type": "integer",
                  "format": "int32",
                  "maximum": 100,
                  "minimum": 0
                },
                "temperatura": {
                  "type": "number",
                  "minimum": 0.0
                },
                "glicemia": {
                  "type": "number",
                  "minimum": 0
                }
              }
            },
            "glasgow": {
              "type": "integer",
              "format": "int32",
              "maximum": 15,
              "minimum": 3
            },
            "protocoloTriagem": {
              "type": "string",
              "enum": [
                "START",
                "MANCHESTER"
              ],
              "minLength": 1,
              "pattern": "MANCHESTER|START"
            },
            "classificacao": {
              "type": "string",
              "description": "START: VERDE, AMARELO, VERMELHO ou PRETO. MANCHESTER: AZUL, VERDE, AMARELO, LARANJA ou VERMELHO.",
              "example": "VERDE",
              "minLength": 1
            },
            "observacoes": {
              "type": "string",
              "example": "Atendimento fictício para apresentação",
              "maxLength": 20000,
              "minLength": 0
            },
            "medicamentos": {
              "type": "array",
              "description": "Lista pode ser vazia. Doses são registros, não recomendações clínicas.",
              "items": {
                "type": "object",
                "properties": {
                  "medicamentoId": {
                    "type": "string",
                    "format": "uuid"
                  },
                  "dose": {
                    "type": "number",
                    "exclusiveMinimum": 0
                  },
                  "unidade": {
                    "type": "string",
                    "maxLength": 30,
                    "minLength": 0
                  },
                  "via": {
                    "type": "string",
                    "maxLength": 50,
                    "minLength": 0
                  },
                  "administradoEm": {
                    "type": "string",
                    "format": "date-time"
                  }
                },
                "required": [
                  "administradoEm",
                  "dose",
                  "medicamentoId",
                  "unidade",
                  "via"
                ]
              },
              "maxItems": 100,
              "minItems": 0
            }
          },
          "required": [
            "classificacao",
            "medicamentos",
            "observacoes",
            "ocorridoEm",
            "prontuarioId",
            "protocoloTriagem"
          ]
        },
        "MedicamentoAdministradoDTO": {
          "type": "object",
          "properties": {
            "medicamentoId": {
              "type": "string",
              "format": "uuid"
            },
            "dose": {
              "type": "number",
              "exclusiveMinimum": 0
            },
            "unidade": {
              "type": "string",
              "maxLength": 30,
              "minLength": 0
            },
            "via": {
              "type": "string",
              "maxLength": 50,
              "minLength": 0
            },
            "administradoEm": {
              "type": "string",
              "format": "date-time"
            }
          },
          "required": [
            "administradoEm",
            "dose",
            "medicamentoId",
            "unidade",
            "via"
          ]
        },
        "SinaisVitais": {
          "type": "object",
          "properties": {
            "frequenciaCardiaca": {
              "type": "integer",
              "format": "int32",
              "minimum": 0
            },
            "frequenciaRespiratoria": {
              "type": "integer",
              "format": "int32",
              "minimum": 0
            },
            "pressaoSistolica": {
              "type": "integer",
              "format": "int32",
              "minimum": 0
            },
            "pressaoDiastolica": {
              "type": "integer",
              "format": "int32",
              "minimum": 0
            },
            "saturacao": {
              "type": "integer",
              "format": "int32",
              "maximum": 100,
              "minimum": 0
            },
            "temperatura": {
              "type": "number",
              "minimum": 0.0
            },
            "glicemia": {
              "type": "number",
              "minimum": 0
            }
          }
        },
        "Atendimento": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "versao": {
              "type": "integer",
              "format": "int64"
            },
            "criadoEm": {
              "type": "string",
              "format": "date-time"
            },
            "atualizadoEm": {
              "type": "string",
              "format": "date-time"
            },
            "prontuario": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid"
                },
                "versao": {
                  "type": "integer",
                  "format": "int64"
                },
                "criadoEm": {
                  "type": "string",
                  "format": "date-time"
                },
                "atualizadoEm": {
                  "type": "string",
                  "format": "date-time"
                },
                "pessoa": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid"
                    },
                    "versao": {
                      "type": "integer",
                      "format": "int64"
                    },
                    "criadoEm": {
                      "type": "string",
                      "format": "date-time"
                    },
                    "atualizadoEm": {
                      "type": "string",
                      "format": "date-time"
                    },
                    "nome": {
                      "type": "string"
                    },
                    "documento": {
                      "type": "string"
                    },
                    "dataNascimento": {
                      "type": "string",
                      "format": "date"
                    }
                  }
                },
                "alergias": {
                  "type": "string"
                },
                "historico": {
                  "type": "string"
                }
              }
            },
            "profissional": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid"
                },
                "nome": {
                  "type": "string"
                },
                "tipoCredencial": {
                  "type": "string"
                },
                "credencial": {
                  "type": "string"
                },
                "ativo": {
                  "type": "boolean"
                },
                "administrador": {
                  "type": "boolean"
                }
              }
            },
            "ocorridoEm": {
              "type": "string",
              "format": "date-time"
            },
            "glasgow": {
              "type": "integer",
              "format": "int32"
            },
            "protocoloTriagem": {
              "type": "string"
            },
            "classificacao": {
              "type": "string"
            },
            "observacoes": {
              "type": "string"
            },
            "sinaisVitais": {
              "type": "object",
              "properties": {
                "frequenciaCardiaca": {
                  "type": "integer",
                  "format": "int32",
                  "minimum": 0
                },
                "frequenciaRespiratoria": {
                  "type": "integer",
                  "format": "int32",
                  "minimum": 0
                },
                "pressaoSistolica": {
                  "type": "integer",
                  "format": "int32",
                  "minimum": 0
                },
                "pressaoDiastolica": {
                  "type": "integer",
                  "format": "int32",
                  "minimum": 0
                },
                "saturacao": {
                  "type": "integer",
                  "format": "int32",
                  "maximum": 100,
                  "minimum": 0
                },
                "temperatura": {
                  "type": "number",
                  "minimum": 0.0
                },
                "glicemia": {
                  "type": "number",
                  "minimum": 0
                }
              }
            },
            "medicamentos": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "medicamento": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "nome": {
                        "type": "string"
                      },
                      "apresentacao": {
                        "type": "string"
                      },
                      "unidade": {
                        "type": "string"
                      },
                      "ativo": {
                        "type": "boolean"
                      }
                    }
                  },
                  "dose": {
                    "type": "number"
                  },
                  "unidade": {
                    "type": "string"
                  },
                  "via": {
                    "type": "string"
                  },
                  "administradoEm": {
                    "type": "string",
                    "format": "date-time"
                  }
                }
              }
            }
          }
        },
        "MedicamentoAdministrado": {
          "type": "object",
          "properties": {
            "medicamento": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid"
                },
                "nome": {
                  "type": "string"
                },
                "apresentacao": {
                  "type": "string"
                },
                "unidade": {
                  "type": "string"
                },
                "ativo": {
                  "type": "boolean"
                }
              }
            },
            "dose": {
              "type": "number"
            },
            "unidade": {
              "type": "string"
            },
            "via": {
              "type": "string"
            },
            "administradoEm": {
              "type": "string",
              "format": "date-time"
            }
          }
        },
        "Profissional": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "nome": {
              "type": "string"
            },
            "tipoCredencial": {
              "type": "string"
            },
            "credencial": {
              "type": "string"
            },
            "ativo": {
              "type": "boolean"
            },
            "administrador": {
              "type": "boolean"
            }
          }
        },
        "LoteSyncDTO": {
          "type": "object",
          "properties": {
            "operacoes": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "operacaoId": {
                    "type": "string",
                    "format": "uuid"
                  },
                  "id": {
                    "type": "string",
                    "format": "uuid"
                  },
                  "tipo": {
                    "type": "string",
                    "enum": [
                      "PESSOA",
                      "PRONTUARIO",
                      "ATENDIMENTO"
                    ],
                    "minLength": 1,
                    "pattern": "PESSOA|PRONTUARIO|ATENDIMENTO"
                  },
                  "acao": {
                    "type": "string",
                    "enum": [
                      "CRIAR",
                      "ATUALIZAR"
                    ],
                    "minLength": 1,
                    "pattern": "CRIAR|ATUALIZAR"
                  },
                  "versaoBase": {
                    "type": "integer",
                    "format": "int64",
                    "minimum": 0
                  },
                  "dados": {
                    "description": "Campos do DTO correspondente ao tipo. IDs relacionados devem existir ou ter sido sincronizados antes.",
                    "type": "object"
                  }
                },
                "required": [
                  "acao",
                  "dados",
                  "id",
                  "operacaoId",
                  "tipo"
                ]
              },
              "maxItems": 100,
              "minItems": 0
            }
          },
          "required": [
            "operacoes"
          ]
        },
        "OperacaoSyncDTO": {
          "type": "object",
          "properties": {
            "operacaoId": {
              "type": "string",
              "format": "uuid"
            },
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "tipo": {
              "type": "string",
              "enum": [
                "PESSOA",
                "PRONTUARIO",
                "ATENDIMENTO"
              ],
              "minLength": 1,
              "pattern": "PESSOA|PRONTUARIO|ATENDIMENTO"
            },
            "acao": {
              "type": "string",
              "enum": [
                "CRIAR",
                "ATUALIZAR"
              ],
              "minLength": 1,
              "pattern": "CRIAR|ATUALIZAR"
            },
            "versaoBase": {
              "type": "integer",
              "format": "int64",
              "minimum": 0
            },
            "dados": {
              "description": "Campos do DTO correspondente ao tipo. IDs relacionados devem existir ou ter sido sincronizados antes.",
              "type": "object"
            }
          },
          "required": [
            "acao",
            "dados",
            "id",
            "operacaoId",
            "tipo"
          ]
        },
        "ResultadoSyncDTO": {
          "type": "object",
          "properties": {
            "operacaoId": {
              "type": "string",
              "format": "uuid"
            },
            "status": {
              "type": "string",
              "enum": [
                "SINCRONIZADO",
                "CONFLITO",
                "ERRO"
              ]
            },
            "registro": {},
            "erro": {
              "type": "string"
            },
            "codigo": {
              "type": "integer",
              "format": "int32"
            }
          }
        },
        "ProfissionalDTO": {
          "type": "object",
          "properties": {
            "nome": {
              "type": "string",
              "example": "Profissional de demonstração",
              "maxLength": 150,
              "minLength": 0
            },
            "tipoCredencial": {
              "type": "string",
              "enum": [
                "CRM",
                "COREN",
                "SOCORRISTA"
              ],
              "minLength": 1,
              "pattern": "CRM|COREN|SOCORRISTA"
            },
            "credencial": {
              "type": "string",
              "example": "SOCORRISTA-DEMO",
              "maxLength": 100,
              "minLength": 0
            },
            "senha": {
              "type": "string",
              "format": "password",
              "maxLength": 72,
              "minLength": 12,
              "writeOnly": true
            },
            "administrador": {
              "type": "boolean",
              "example": false
            }
          },
          "required": [
            "credencial",
            "nome",
            "senha",
            "tipoCredencial"
          ]
        },
        "LogOfflineDTO": {
          "type": "object",
          "properties": {
            "eventoId": {
              "type": "string",
              "format": "uuid"
            },
            "ocorridoEm": {
              "type": "string",
              "format": "date-time"
            },
            "acao": {
              "type": "string",
              "example": "ATENDIMENTO_SALVO_LOCAL",
              "maxLength": 100,
              "minLength": 0
            },
            "entidadeId": {
              "type": "string",
              "format": "uuid"
            },
            "detalhe": {
              "type": "string",
              "example": "Evento fictício registrado sem conexão",
              "maxLength": 2000,
              "minLength": 0
            }
          },
          "required": [
            "acao",
            "eventoId",
            "ocorridoEm"
          ]
        },
        "LoteLogsDTO": {
          "type": "object",
          "properties": {
            "eventos": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "eventoId": {
                    "type": "string",
                    "format": "uuid"
                  },
                  "ocorridoEm": {
                    "type": "string",
                    "format": "date-time"
                  },
                  "acao": {
                    "type": "string",
                    "example": "ATENDIMENTO_SALVO_LOCAL",
                    "maxLength": 100,
                    "minLength": 0
                  },
                  "entidadeId": {
                    "type": "string",
                    "format": "uuid"
                  },
                  "detalhe": {
                    "type": "string",
                    "example": "Evento fictício registrado sem conexão",
                    "maxLength": 2000,
                    "minLength": 0
                  }
                },
                "required": [
                  "acao",
                  "eventoId",
                  "ocorridoEm"
                ]
              },
              "maxItems": 100,
              "minItems": 0
            }
          },
          "required": [
            "eventos"
          ]
        },
        "LoginDTO": {
          "type": "object",
          "properties": {
            "credencial": {
              "type": "string",
              "example": "SOCORRISTA-ADMIN",
              "maxLength": 100,
              "minLength": 0
            },
            "senha": {
              "type": "string",
              "format": "password",
              "description": "Sua senha atual; nenhum exemplo contém senha real.",
              "maxLength": 128,
              "minLength": 0,
              "writeOnly": true
            }
          },
          "required": [
            "credencial",
            "senha"
          ]
        },
        "LoginResponseDTO": {
          "type": "object",
          "properties": {
            "token": {
              "type": "string"
            },
            "validade": {
              "type": "integer",
              "format": "int64",
              "writeOnly": true
            },
            "profissional": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid"
                },
                "nome": {
                  "type": "string"
                },
                "tipoCredencial": {
                  "type": "string"
                },
                "credencial": {
                  "type": "string"
                },
                "ativo": {
                  "type": "boolean"
                },
                "administrador": {
                  "type": "boolean"
                }
              }
            },
            "expiraEmSegundos": {
              "type": "integer",
              "format": "int64"
            },
            "tipo": {
              "type": "string"
            }
          }
        },
        "EmailDTO": {
          "type": "object",
          "properties": {
            "destinatario": {
              "type": "string",
              "format": "email",
              "example": "destinatario@example.invalid",
              "maxLength": 254,
              "minLength": 0
            }
          },
          "required": [
            "destinatario"
          ]
        },
        "RegraSeguranca": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "codigo": {
              "type": "string"
            },
            "descricao": {
              "type": "string"
            },
            "versao": {
              "type": "integer",
              "format": "int64"
            },
            "ativo": {
              "type": "boolean"
            }
          }
        },
        "SnapshotDTO": {
          "type": "object",
          "properties": {
            "pessoas": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid"
                  },
                  "versao": {
                    "type": "integer",
                    "format": "int64"
                  },
                  "criadoEm": {
                    "type": "string",
                    "format": "date-time"
                  },
                  "atualizadoEm": {
                    "type": "string",
                    "format": "date-time"
                  },
                  "nome": {
                    "type": "string"
                  },
                  "documento": {
                    "type": "string"
                  },
                  "dataNascimento": {
                    "type": "string",
                    "format": "date"
                  }
                }
              }
            },
            "prontuarios": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid"
                  },
                  "versao": {
                    "type": "integer",
                    "format": "int64"
                  },
                  "criadoEm": {
                    "type": "string",
                    "format": "date-time"
                  },
                  "atualizadoEm": {
                    "type": "string",
                    "format": "date-time"
                  },
                  "pessoa": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "versao": {
                        "type": "integer",
                        "format": "int64"
                      },
                      "criadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "atualizadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "nome": {
                        "type": "string"
                      },
                      "documento": {
                        "type": "string"
                      },
                      "dataNascimento": {
                        "type": "string",
                        "format": "date"
                      }
                    }
                  },
                  "alergias": {
                    "type": "string"
                  },
                  "historico": {
                    "type": "string"
                  }
                }
              }
            },
            "atendimentos": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid"
                  },
                  "versao": {
                    "type": "integer",
                    "format": "int64"
                  },
                  "criadoEm": {
                    "type": "string",
                    "format": "date-time"
                  },
                  "atualizadoEm": {
                    "type": "string",
                    "format": "date-time"
                  },
                  "prontuario": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "versao": {
                        "type": "integer",
                        "format": "int64"
                      },
                      "criadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "atualizadoEm": {
                        "type": "string",
                        "format": "date-time"
                      },
                      "pessoa": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "format": "uuid"
                          },
                          "versao": {
                            "type": "integer",
                            "format": "int64"
                          },
                          "criadoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "atualizadoEm": {
                            "type": "string",
                            "format": "date-time"
                          },
                          "nome": {
                            "type": "string"
                          },
                          "documento": {
                            "type": "string"
                          },
                          "dataNascimento": {
                            "type": "string",
                            "format": "date"
                          }
                        }
                      },
                      "alergias": {
                        "type": "string"
                      },
                      "historico": {
                        "type": "string"
                      }
                    }
                  },
                  "profissional": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "nome": {
                        "type": "string"
                      },
                      "tipoCredencial": {
                        "type": "string"
                      },
                      "credencial": {
                        "type": "string"
                      },
                      "ativo": {
                        "type": "boolean"
                      },
                      "administrador": {
                        "type": "boolean"
                      }
                    }
                  },
                  "ocorridoEm": {
                    "type": "string",
                    "format": "date-time"
                  },
                  "glasgow": {
                    "type": "integer",
                    "format": "int32"
                  },
                  "protocoloTriagem": {
                    "type": "string"
                  },
                  "classificacao": {
                    "type": "string"
                  },
                  "observacoes": {
                    "type": "string"
                  },
                  "sinaisVitais": {
                    "type": "object",
                    "properties": {
                      "frequenciaCardiaca": {
                        "type": "integer",
                        "format": "int32",
                        "minimum": 0
                      },
                      "frequenciaRespiratoria": {
                        "type": "integer",
                        "format": "int32",
                        "minimum": 0
                      },
                      "pressaoSistolica": {
                        "type": "integer",
                        "format": "int32",
                        "minimum": 0
                      },
                      "pressaoDiastolica": {
                        "type": "integer",
                        "format": "int32",
                        "minimum": 0
                      },
                      "saturacao": {
                        "type": "integer",
                        "format": "int32",
                        "maximum": 100,
                        "minimum": 0
                      },
                      "temperatura": {
                        "type": "number",
                        "minimum": 0.0
                      },
                      "glicemia": {
                        "type": "number",
                        "minimum": 0
                      }
                    }
                  },
                  "medicamentos": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "medicamento": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "format": "uuid"
                            },
                            "nome": {
                              "type": "string"
                            },
                            "apresentacao": {
                              "type": "string"
                            },
                            "unidade": {
                              "type": "string"
                            },
                            "ativo": {
                              "type": "boolean"
                            }
                          }
                        },
                        "dose": {
                          "type": "number"
                        },
                        "unidade": {
                          "type": "string"
                        },
                        "via": {
                          "type": "string"
                        },
                        "administradoEm": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            },
            "medicamentos": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid"
                  },
                  "nome": {
                    "type": "string"
                  },
                  "apresentacao": {
                    "type": "string"
                  },
                  "unidade": {
                    "type": "string"
                  },
                  "ativo": {
                    "type": "boolean"
                  }
                }
              }
            },
            "regras": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid"
                  },
                  "codigo": {
                    "type": "string"
                  },
                  "descricao": {
                    "type": "string"
                  },
                  "versao": {
                    "type": "integer",
                    "format": "int64"
                  },
                  "ativo": {
                    "type": "boolean"
                  }
                }
              }
            }
          }
        },
        "LogOffline": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "eventoId": {
              "type": "string",
              "format": "uuid"
            },
            "profissionalId": {
              "type": "string",
              "format": "uuid"
            },
            "ocorridoEm": {
              "type": "string",
              "format": "date-time"
            },
            "recebidoEm": {
              "type": "string",
              "format": "date-time"
            },
            "acao": {
              "type": "string"
            },
            "entidadeId": {
              "type": "string",
              "format": "uuid"
            },
            "detalhe": {
              "type": "string"
            }
          }
        },
        "AuditoriaClinica": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "profissionalId": {
              "type": "string",
              "format": "uuid"
            },
            "tipo": {
              "type": "string"
            },
            "entidadeId": {
              "type": "string",
              "format": "uuid"
            },
            "ocorridoEm": {
              "type": "string",
              "format": "date-time"
            },
            "anterior": {
              "type": "string"
            },
            "posterior": {
              "type": "string"
            }
          }
        },
        "LogAcesso": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "format": "uuid"
            },
            "dataHora": {
              "type": "string",
              "format": "date-time"
            },
            "ipCliente": {
              "type": "string"
            },
            "profissionalId": {
              "type": "string",
              "format": "uuid"
            },
            "metodo": {
              "type": "string"
            },
            "rota": {
              "type": "string"
            },
            "statusCode": {
              "type": "integer",
              "format": "int32"
            },
            "duracaoMs": {
              "type": "integer",
              "format": "int64"
            }
          }
        }
      },
      "securitySchemes": {
        "bearerAuth": {
          "type": "http",
          "description": "Token emitido por POST /auth/login na API Java; válido também nas APIs Python e Node.js.",
          "scheme": "bearer",
          "bearerFormat": "JWT"
        }
      }
    }
  },
  "pdf": {
    "openapi": "3.1.0",
    "info": {
      "title": "MedicalField — API Python",
      "description": "Geração da ficha em PDF. Use o JWT obtido em POST /auth/login da API Java. A Java solicita o documento e recebe o arquivo; o serviço Python não envia e-mail.",
      "version": "1.0.0"
    },
    "paths": {
      "/saude": {
        "get": {
          "tags": [
            "Serviço"
          ],
          "summary": "Consultar saúde da API PDF",
          "operationId": "saude_saude_get",
          "responses": {
            "200": {
              "description": "Successful Response",
              "content": {
                "application/json": {
                  "example": {
                    "servico": "pdf-api",
                    "linguagem": "Python",
                    "status": "ok"
                  }
                }
              }
            },
            "401": {
              "description": "Token ausente, inválido ou expirado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "campo": {
                              "type": "string"
                            },
                            "erro": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "503": {
              "description": "Serviço de autenticação central indisponível.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "campo": {
                              "type": "string"
                            },
                            "erro": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/auditoria": {
        "get": {
          "tags": [
            "Auditoria"
          ],
          "summary": "Consultar acessos [ADMIN]",
          "description": "Até 100 acessos recentes. Somente administrador.",
          "operationId": "listar_auditoria_auditoria_get",
          "responses": {
            "200": {
              "description": "Successful Response",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "data_hora": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "ip_cliente": {
                          "type": "string"
                        },
                        "profissional_id": {
                          "type": [
                            "string",
                            "null"
                          ],
                          "format": "uuid"
                        },
                        "metodo": {
                          "type": "string"
                        },
                        "rota": {
                          "type": "string"
                        },
                        "status_code": {
                          "type": "integer"
                        },
                        "duracao_ms": {
                          "type": "integer"
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Token ausente, inválido ou expirado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "campo": {
                              "type": "string"
                            },
                            "erro": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "503": {
              "description": "Serviço de autenticação central indisponível.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "campo": {
                              "type": "string"
                            },
                            "erro": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "403": {
              "description": "Somente administrador."
            }
          }
        }
      },
      "/documentos/ficha": {
        "post": {
          "tags": [
            "Documentos"
          ],
          "summary": "Gerar ficha em PDF",
          "description": "Recebe dados estruturados e retorna o PDF. Limite de 2 MB. Não envia e-mail.",
          "operationId": "ficha_documentos_ficha_post",
          "responses": {
            "200": {
              "description": "Arquivo PDF pronto para download.",
              "headers": {
                "Content-Disposition": {
                  "schema": {
                    "type": "string"
                  },
                  "description": "Nome do arquivo de atendimento."
                }
              },
              "content": {
                "application/pdf": {
                  "schema": {
                    "type": "string",
                    "format": "binary"
                  }
                }
              }
            },
            "401": {
              "description": "Token ausente, inválido ou expirado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "campo": {
                              "type": "string"
                            },
                            "erro": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "503": {
              "description": "Serviço de autenticação central indisponível.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "campo": {
                              "type": "string"
                            },
                            "erro": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "400": {
              "description": "JSON inválido.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "campo": {
                              "type": "string"
                            },
                            "erro": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "413": {
              "description": "Corpo maior que 2 MB.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "campo": {
                              "type": "string"
                            },
                            "erro": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "422": {
              "description": "Campos da ficha inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "campo": {
                              "type": "string"
                            },
                            "erro": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "500": {
              "description": "Falha na geração do PDF.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      },
                      "campos": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "campo": {
                              "type": "string"
                            },
                            "erro": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "properties": {
                    "pessoa": {
                      "properties": {
                        "id": {
                          "format": "uuid",
                          "title": "Id",
                          "type": "string"
                        },
                        "nome": {
                          "maxLength": 150,
                          "minLength": 1,
                          "title": "Nome",
                          "type": "string"
                        },
                        "documento": {
                          "anyOf": [
                            {
                              "maxLength": 50,
                              "type": "string"
                            },
                            {
                              "type": "null"
                            }
                          ],
                          "default": null,
                          "title": "Documento"
                        },
                        "dataNascimento": {
                          "anyOf": [
                            {
                              "format": "date",
                              "type": "string"
                            },
                            {
                              "type": "null"
                            }
                          ],
                          "default": null,
                          "title": "Datanascimento"
                        }
                      },
                      "required": [
                        "id",
                        "nome"
                      ],
                      "title": "Pessoa",
                      "type": "object"
                    },
                    "prontuario": {
                      "properties": {
                        "id": {
                          "format": "uuid",
                          "title": "Id",
                          "type": "string"
                        },
                        "alergias": {
                          "default": "",
                          "maxLength": 10000,
                          "title": "Alergias",
                          "type": "string"
                        },
                        "historico": {
                          "default": "",
                          "maxLength": 20000,
                          "title": "Historico",
                          "type": "string"
                        }
                      },
                      "required": [
                        "id"
                      ],
                      "title": "Prontuario",
                      "type": "object"
                    },
                    "atendimento": {
                      "properties": {
                        "id": {
                          "format": "uuid",
                          "title": "Id",
                          "type": "string"
                        },
                        "ocorridoEm": {
                          "format": "date-time",
                          "title": "Ocorridoem",
                          "type": "string"
                        },
                        "glasgow": {
                          "anyOf": [
                            {
                              "maximum": 15,
                              "minimum": 3,
                              "type": "integer"
                            },
                            {
                              "type": "null"
                            }
                          ],
                          "default": null,
                          "title": "Glasgow"
                        },
                        "protocoloTriagem": {
                          "pattern": "^(START|MANCHESTER)$",
                          "title": "Protocolotriagem",
                          "type": "string"
                        },
                        "classificacao": {
                          "maxLength": 30,
                          "minLength": 1,
                          "title": "Classificacao",
                          "type": "string"
                        },
                        "sinaisVitais": {
                          "anyOf": [
                            {
                              "additionalProperties": {
                                "anyOf": [
                                  {
                                    "type": "number"
                                  },
                                  {
                                    "type": "string"
                                  },
                                  {
                                    "type": "null"
                                  }
                                ]
                              },
                              "type": "object"
                            },
                            {
                              "type": "null"
                            }
                          ],
                          "default": null,
                          "title": "Sinaisvitais"
                        },
                        "observacoes": {
                          "default": "",
                          "maxLength": 20000,
                          "title": "Observacoes",
                          "type": "string"
                        },
                        "medicamentos": {
                          "items": {
                            "properties": {
                              "medicamento": {
                                "properties": {
                                  "id": {
                                    "format": "uuid",
                                    "title": "Id",
                                    "type": "string"
                                  },
                                  "nome": {
                                    "maxLength": 150,
                                    "minLength": 1,
                                    "title": "Nome",
                                    "type": "string"
                                  },
                                  "apresentacao": {
                                    "anyOf": [
                                      {
                                        "type": "string"
                                      },
                                      {
                                        "type": "null"
                                      }
                                    ],
                                    "default": null,
                                    "title": "Apresentacao"
                                  }
                                },
                                "required": [
                                  "id",
                                  "nome"
                                ],
                                "title": "Medicamento",
                                "type": "object"
                              },
                              "dose": {
                                "anyOf": [
                                  {
                                    "exclusiveMinimum": 0.0,
                                    "type": "number"
                                  },
                                  {
                                    "type": "string"
                                  }
                                ],
                                "title": "Dose"
                              },
                              "unidade": {
                                "maxLength": 30,
                                "minLength": 1,
                                "title": "Unidade",
                                "type": "string"
                              },
                              "via": {
                                "maxLength": 50,
                                "minLength": 1,
                                "title": "Via",
                                "type": "string"
                              },
                              "administradoEm": {
                                "format": "date-time",
                                "title": "Administradoem",
                                "type": "string"
                              }
                            },
                            "required": [
                              "medicamento",
                              "dose",
                              "unidade",
                              "via",
                              "administradoEm"
                            ],
                            "title": "Administracao",
                            "type": "object"
                          },
                          "maxItems": 100,
                          "title": "Medicamentos",
                          "type": "array"
                        }
                      },
                      "required": [
                        "id",
                        "ocorridoEm",
                        "protocoloTriagem",
                        "classificacao"
                      ],
                      "title": "Atendimento",
                      "type": "object"
                    },
                    "profissional": {
                      "properties": {
                        "id": {
                          "format": "uuid",
                          "title": "Id",
                          "type": "string"
                        },
                        "nome": {
                          "maxLength": 150,
                          "minLength": 1,
                          "title": "Nome",
                          "type": "string"
                        },
                        "credencial": {
                          "maxLength": 100,
                          "minLength": 1,
                          "title": "Credencial",
                          "type": "string"
                        },
                        "tipoCredencial": {
                          "anyOf": [
                            {
                              "type": "string"
                            },
                            {
                              "type": "null"
                            }
                          ],
                          "default": null,
                          "title": "Tipocredencial"
                        }
                      },
                      "required": [
                        "id",
                        "nome",
                        "credencial"
                      ],
                      "title": "Profissional",
                      "type": "object"
                    }
                  },
                  "required": [
                    "pessoa",
                    "prontuario",
                    "atendimento",
                    "profissional"
                  ],
                  "title": "Ficha",
                  "type": "object"
                }
              }
            }
          }
        }
      }
    },
    "servers": [
      {
        "url": "https://177.44.248.45/pdf-api",
        "description": "VM da Univates"
      }
    ],
    "components": {
      "schemas": {
        "Administracao": {
          "properties": {
            "medicamento": {
              "properties": {
                "id": {
                  "format": "uuid",
                  "title": "Id",
                  "type": "string"
                },
                "nome": {
                  "maxLength": 150,
                  "minLength": 1,
                  "title": "Nome",
                  "type": "string"
                },
                "apresentacao": {
                  "anyOf": [
                    {
                      "type": "string"
                    },
                    {
                      "type": "null"
                    }
                  ],
                  "default": null,
                  "title": "Apresentacao"
                }
              },
              "required": [
                "id",
                "nome"
              ],
              "title": "Medicamento",
              "type": "object"
            },
            "dose": {
              "anyOf": [
                {
                  "exclusiveMinimum": 0.0,
                  "type": "number"
                },
                {
                  "type": "string"
                }
              ],
              "title": "Dose"
            },
            "unidade": {
              "maxLength": 30,
              "minLength": 1,
              "title": "Unidade",
              "type": "string"
            },
            "via": {
              "maxLength": 50,
              "minLength": 1,
              "title": "Via",
              "type": "string"
            },
            "administradoEm": {
              "format": "date-time",
              "title": "Administradoem",
              "type": "string"
            }
          },
          "required": [
            "medicamento",
            "dose",
            "unidade",
            "via",
            "administradoEm"
          ],
          "title": "Administracao",
          "type": "object"
        },
        "Atendimento": {
          "properties": {
            "id": {
              "format": "uuid",
              "title": "Id",
              "type": "string"
            },
            "ocorridoEm": {
              "format": "date-time",
              "title": "Ocorridoem",
              "type": "string"
            },
            "glasgow": {
              "anyOf": [
                {
                  "maximum": 15,
                  "minimum": 3,
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ],
              "default": null,
              "title": "Glasgow"
            },
            "protocoloTriagem": {
              "pattern": "^(START|MANCHESTER)$",
              "title": "Protocolotriagem",
              "type": "string"
            },
            "classificacao": {
              "maxLength": 30,
              "minLength": 1,
              "title": "Classificacao",
              "type": "string"
            },
            "sinaisVitais": {
              "anyOf": [
                {
                  "additionalProperties": {
                    "anyOf": [
                      {
                        "type": "number"
                      },
                      {
                        "type": "string"
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "type": "object"
                },
                {
                  "type": "null"
                }
              ],
              "default": null,
              "title": "Sinaisvitais"
            },
            "observacoes": {
              "default": "",
              "maxLength": 20000,
              "title": "Observacoes",
              "type": "string"
            },
            "medicamentos": {
              "items": {
                "properties": {
                  "medicamento": {
                    "properties": {
                      "id": {
                        "format": "uuid",
                        "title": "Id",
                        "type": "string"
                      },
                      "nome": {
                        "maxLength": 150,
                        "minLength": 1,
                        "title": "Nome",
                        "type": "string"
                      },
                      "apresentacao": {
                        "anyOf": [
                          {
                            "type": "string"
                          },
                          {
                            "type": "null"
                          }
                        ],
                        "default": null,
                        "title": "Apresentacao"
                      }
                    },
                    "required": [
                      "id",
                      "nome"
                    ],
                    "title": "Medicamento",
                    "type": "object"
                  },
                  "dose": {
                    "anyOf": [
                      {
                        "exclusiveMinimum": 0.0,
                        "type": "number"
                      },
                      {
                        "type": "string"
                      }
                    ],
                    "title": "Dose"
                  },
                  "unidade": {
                    "maxLength": 30,
                    "minLength": 1,
                    "title": "Unidade",
                    "type": "string"
                  },
                  "via": {
                    "maxLength": 50,
                    "minLength": 1,
                    "title": "Via",
                    "type": "string"
                  },
                  "administradoEm": {
                    "format": "date-time",
                    "title": "Administradoem",
                    "type": "string"
                  }
                },
                "required": [
                  "medicamento",
                  "dose",
                  "unidade",
                  "via",
                  "administradoEm"
                ],
                "title": "Administracao",
                "type": "object"
              },
              "maxItems": 100,
              "title": "Medicamentos",
              "type": "array"
            }
          },
          "required": [
            "id",
            "ocorridoEm",
            "protocoloTriagem",
            "classificacao"
          ],
          "title": "Atendimento",
          "type": "object"
        },
        "Medicamento": {
          "properties": {
            "id": {
              "format": "uuid",
              "title": "Id",
              "type": "string"
            },
            "nome": {
              "maxLength": 150,
              "minLength": 1,
              "title": "Nome",
              "type": "string"
            },
            "apresentacao": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "null"
                }
              ],
              "default": null,
              "title": "Apresentacao"
            }
          },
          "required": [
            "id",
            "nome"
          ],
          "title": "Medicamento",
          "type": "object"
        },
        "Pessoa": {
          "properties": {
            "id": {
              "format": "uuid",
              "title": "Id",
              "type": "string"
            },
            "nome": {
              "maxLength": 150,
              "minLength": 1,
              "title": "Nome",
              "type": "string"
            },
            "documento": {
              "anyOf": [
                {
                  "maxLength": 50,
                  "type": "string"
                },
                {
                  "type": "null"
                }
              ],
              "default": null,
              "title": "Documento"
            },
            "dataNascimento": {
              "anyOf": [
                {
                  "format": "date",
                  "type": "string"
                },
                {
                  "type": "null"
                }
              ],
              "default": null,
              "title": "Datanascimento"
            }
          },
          "required": [
            "id",
            "nome"
          ],
          "title": "Pessoa",
          "type": "object"
        },
        "Profissional": {
          "properties": {
            "id": {
              "format": "uuid",
              "title": "Id",
              "type": "string"
            },
            "nome": {
              "maxLength": 150,
              "minLength": 1,
              "title": "Nome",
              "type": "string"
            },
            "credencial": {
              "maxLength": 100,
              "minLength": 1,
              "title": "Credencial",
              "type": "string"
            },
            "tipoCredencial": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "null"
                }
              ],
              "default": null,
              "title": "Tipocredencial"
            }
          },
          "required": [
            "id",
            "nome",
            "credencial"
          ],
          "title": "Profissional",
          "type": "object"
        },
        "Prontuario": {
          "properties": {
            "id": {
              "format": "uuid",
              "title": "Id",
              "type": "string"
            },
            "alergias": {
              "default": "",
              "maxLength": 10000,
              "title": "Alergias",
              "type": "string"
            },
            "historico": {
              "default": "",
              "maxLength": 20000,
              "title": "Historico",
              "type": "string"
            }
          },
          "required": [
            "id"
          ],
          "title": "Prontuario",
          "type": "object"
        },
        "Ficha": {
          "properties": {
            "pessoa": {
              "properties": {
                "id": {
                  "format": "uuid",
                  "title": "Id",
                  "type": "string"
                },
                "nome": {
                  "maxLength": 150,
                  "minLength": 1,
                  "title": "Nome",
                  "type": "string"
                },
                "documento": {
                  "anyOf": [
                    {
                      "maxLength": 50,
                      "type": "string"
                    },
                    {
                      "type": "null"
                    }
                  ],
                  "default": null,
                  "title": "Documento"
                },
                "dataNascimento": {
                  "anyOf": [
                    {
                      "format": "date",
                      "type": "string"
                    },
                    {
                      "type": "null"
                    }
                  ],
                  "default": null,
                  "title": "Datanascimento"
                }
              },
              "required": [
                "id",
                "nome"
              ],
              "title": "Pessoa",
              "type": "object"
            },
            "prontuario": {
              "properties": {
                "id": {
                  "format": "uuid",
                  "title": "Id",
                  "type": "string"
                },
                "alergias": {
                  "default": "",
                  "maxLength": 10000,
                  "title": "Alergias",
                  "type": "string"
                },
                "historico": {
                  "default": "",
                  "maxLength": 20000,
                  "title": "Historico",
                  "type": "string"
                }
              },
              "required": [
                "id"
              ],
              "title": "Prontuario",
              "type": "object"
            },
            "atendimento": {
              "properties": {
                "id": {
                  "format": "uuid",
                  "title": "Id",
                  "type": "string"
                },
                "ocorridoEm": {
                  "format": "date-time",
                  "title": "Ocorridoem",
                  "type": "string"
                },
                "glasgow": {
                  "anyOf": [
                    {
                      "maximum": 15,
                      "minimum": 3,
                      "type": "integer"
                    },
                    {
                      "type": "null"
                    }
                  ],
                  "default": null,
                  "title": "Glasgow"
                },
                "protocoloTriagem": {
                  "pattern": "^(START|MANCHESTER)$",
                  "title": "Protocolotriagem",
                  "type": "string"
                },
                "classificacao": {
                  "maxLength": 30,
                  "minLength": 1,
                  "title": "Classificacao",
                  "type": "string"
                },
                "sinaisVitais": {
                  "anyOf": [
                    {
                      "additionalProperties": {
                        "anyOf": [
                          {
                            "type": "number"
                          },
                          {
                            "type": "string"
                          },
                          {
                            "type": "null"
                          }
                        ]
                      },
                      "type": "object"
                    },
                    {
                      "type": "null"
                    }
                  ],
                  "default": null,
                  "title": "Sinaisvitais"
                },
                "observacoes": {
                  "default": "",
                  "maxLength": 20000,
                  "title": "Observacoes",
                  "type": "string"
                },
                "medicamentos": {
                  "items": {
                    "properties": {
                      "medicamento": {
                        "properties": {
                          "id": {
                            "format": "uuid",
                            "title": "Id",
                            "type": "string"
                          },
                          "nome": {
                            "maxLength": 150,
                            "minLength": 1,
                            "title": "Nome",
                            "type": "string"
                          },
                          "apresentacao": {
                            "anyOf": [
                              {
                                "type": "string"
                              },
                              {
                                "type": "null"
                              }
                            ],
                            "default": null,
                            "title": "Apresentacao"
                          }
                        },
                        "required": [
                          "id",
                          "nome"
                        ],
                        "title": "Medicamento",
                        "type": "object"
                      },
                      "dose": {
                        "anyOf": [
                          {
                            "exclusiveMinimum": 0.0,
                            "type": "number"
                          },
                          {
                            "type": "string"
                          }
                        ],
                        "title": "Dose"
                      },
                      "unidade": {
                        "maxLength": 30,
                        "minLength": 1,
                        "title": "Unidade",
                        "type": "string"
                      },
                      "via": {
                        "maxLength": 50,
                        "minLength": 1,
                        "title": "Via",
                        "type": "string"
                      },
                      "administradoEm": {
                        "format": "date-time",
                        "title": "Administradoem",
                        "type": "string"
                      }
                    },
                    "required": [
                      "medicamento",
                      "dose",
                      "unidade",
                      "via",
                      "administradoEm"
                    ],
                    "title": "Administracao",
                    "type": "object"
                  },
                  "maxItems": 100,
                  "title": "Medicamentos",
                  "type": "array"
                }
              },
              "required": [
                "id",
                "ocorridoEm",
                "protocoloTriagem",
                "classificacao"
              ],
              "title": "Atendimento",
              "type": "object"
            },
            "profissional": {
              "properties": {
                "id": {
                  "format": "uuid",
                  "title": "Id",
                  "type": "string"
                },
                "nome": {
                  "maxLength": 150,
                  "minLength": 1,
                  "title": "Nome",
                  "type": "string"
                },
                "credencial": {
                  "maxLength": 100,
                  "minLength": 1,
                  "title": "Credencial",
                  "type": "string"
                },
                "tipoCredencial": {
                  "anyOf": [
                    {
                      "type": "string"
                    },
                    {
                      "type": "null"
                    }
                  ],
                  "default": null,
                  "title": "Tipocredencial"
                }
              },
              "required": [
                "id",
                "nome",
                "credencial"
              ],
              "title": "Profissional",
              "type": "object"
            }
          },
          "required": [
            "pessoa",
            "prontuario",
            "atendimento",
            "profissional"
          ],
          "title": "Ficha",
          "type": "object"
        }
      },
      "securitySchemes": {
        "bearerAuth": {
          "type": "http",
          "scheme": "bearer",
          "bearerFormat": "JWT"
        }
      }
    },
    "security": [
      {
        "bearerAuth": []
      }
    ]
  },
  "email": {
    "openapi": "3.1.0",
    "info": {
      "title": "MedicalField — API Node.js",
      "version": "1.0.0",
      "description": "Envia a ficha PDF por SMTP. Use o JWT emitido por POST /auth/login da API Java. A Java gera o PDF pela Python e encaminha o arquivo a esta API. O envio é REAL. Utilize destinatário autorizado. ENVIADO significa aceitação pelo SMTP; não confirma leitura ou entrega na caixa de entrada."
    },
    "servers": [
      {
        "url": "https://177.44.248.45/email-api",
        "description": "VM da Univates"
      }
    ],
    "security": [
      {
        "bearerAuth": []
      }
    ],
    "tags": [
      {
        "name": "Serviço"
      },
      {
        "name": "E-mail"
      },
      {
        "name": "Auditoria"
      }
    ],
    "paths": {
      "/saude": {
        "get": {
          "operationId": "saudeEmail",
          "tags": [
            "Serviço"
          ],
          "summary": "Consultar saúde da API de e-mail",
          "responses": {
            "200": {
              "description": "Serviço disponível.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "servico": {
                        "type": "string",
                        "example": "email-api"
                      },
                      "linguagem": {
                        "type": "string",
                        "example": "JavaScript / Node.js"
                      },
                      "status": {
                        "type": "string",
                        "example": "ok"
                      },
                      "smtpConfigurado": {
                        "type": "boolean"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Token ausente, inválido ou expirado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "503": {
              "description": "Autenticação central ou SMTP indisponível.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/auditoria": {
        "get": {
          "operationId": "auditoriaEmail",
          "tags": [
            "Auditoria"
          ],
          "summary": "Consultar acessos [ADMIN]",
          "description": "Até 100 acessos recentes. Somente administrador.",
          "responses": {
            "200": {
              "description": "Logs de acesso.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "data_hora": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "ip_cliente": {
                          "type": "string"
                        },
                        "profissional_id": {
                          "type": [
                            "string",
                            "null"
                          ],
                          "format": "uuid"
                        },
                        "metodo": {
                          "type": "string"
                        },
                        "rota": {
                          "type": "string"
                        },
                        "status_code": {
                          "type": "integer"
                        },
                        "duracao_ms": {
                          "type": "integer"
                        }
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Token ausente, inválido ou expirado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "403": {
              "description": "Somente administrador.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "503": {
              "description": "Autenticação central ou SMTP indisponível.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/notificacoes/email": {
        "post": {
          "operationId": "enviarEmail",
          "tags": [
            "E-mail"
          ],
          "summary": "Enviar PDF por e-mail",
          "description": "Chave UUID única por envio. Repetir a mesma chave e conteúdo não duplica mensagem confirmada. Em estado INCERTO, confira a auditoria e o destinatário antes de criar outro envio. Limite JSON: 15 MB; PDF decodificado: 10 MB.",
          "parameters": [
            {
              "name": "Idempotency-Key",
              "in": "header",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              },
              "description": "UUID da operação. Reutilize apenas para repetir o mesmo pedido."
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "required": [
                    "destinatario",
                    "arquivo"
                  ],
                  "properties": {
                    "destinatario": {
                      "type": "string",
                      "format": "email",
                      "maxLength": 254,
                      "example": "destinatario@example.invalid"
                    },
                    "assunto": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 160,
                      "default": "Ficha de atendimento MedicalField"
                    },
                    "arquivo": {
                      "type": "object",
                      "required": [
                        "nome",
                        "contentType",
                        "base64"
                      ],
                      "properties": {
                        "nome": {
                          "type": "string",
                          "maxLength": 180,
                          "pattern": "^[a-zA-Z0-9_.-]+\\.pdf$",
                          "example": "atendimento.pdf"
                        },
                        "contentType": {
                          "type": "string",
                          "enum": [
                            "application/pdf"
                          ]
                        },
                        "base64": {
                          "type": "string",
                          "contentEncoding": "base64",
                          "maxLength": 14680064,
                          "description": "Conteúdo completo de um PDF válido, em Base64 canônico. A Java monta este campo automaticamente no fluxo integrado."
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "Mensagem aceita pelo servidor SMTP, ou resultado já confirmado da mesma chave.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "status": {
                        "type": "string",
                        "enum": [
                          "ENVIADO"
                        ]
                      },
                      "messageId": {
                        "type": [
                          "string",
                          "null"
                        ]
                      },
                      "repetido": {
                        "type": "boolean"
                      },
                      "mensagem": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "400": {
              "description": "JSON, campos ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Token ausente, inválido ou expirado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "409": {
              "description": "Chave com outro conteúdo, envio em processamento ou resultado incerto.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "413": {
              "description": "Corpo ou anexo excedeu o limite.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "502": {
              "description": "SMTP recusou o envio ou a confirmação ficou incerta.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "503": {
              "description": "Autenticação central ou SMTP indisponível.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/notificacoes/email/{chave}": {
        "get": {
          "operationId": "consultarEmail",
          "tags": [
            "E-mail"
          ],
          "summary": "Consultar meu envio por chave",
          "description": "Consulta somente os envios do profissional autenticado.",
          "parameters": [
            {
              "name": "chave",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string",
                "format": "uuid"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Estado persistido do envio.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "chave": {
                        "type": "string",
                        "format": "uuid"
                      },
                      "status": {
                        "type": "string",
                        "enum": [
                          "PROCESSANDO",
                          "ENVIADO",
                          "FALHA",
                          "INCERTO"
                        ]
                      },
                      "messageId": {
                        "type": [
                          "string",
                          "null"
                        ]
                      },
                      "atualizadoEm": {
                        "type": "string",
                        "format": "date-time"
                      }
                    }
                  }
                }
              }
            },
            "400": {
              "description": "JSON, campos ou cabeçalhos inválidos.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "401": {
              "description": "Token ausente, inválido ou expirado.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "404": {
              "description": "Envio não encontrado para o profissional.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            },
            "503": {
              "description": "Autenticação central ou SMTP indisponível.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "erro": {
                        "type": "string"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "components": {
      "securitySchemes": {
        "bearerAuth": {
          "type": "http",
          "scheme": "bearer",
          "bearerFormat": "JWT"
        }
      },
      "schemas": {
        "Erro": {
          "type": "object",
          "properties": {
            "erro": {
              "type": "string"
            }
          }
        },
        "PedidoEmail": {
          "type": "object",
          "required": [
            "destinatario",
            "arquivo"
          ],
          "properties": {
            "destinatario": {
              "type": "string",
              "format": "email",
              "maxLength": 254,
              "example": "destinatario@example.invalid"
            },
            "assunto": {
              "type": "string",
              "minLength": 1,
              "maxLength": 160,
              "default": "Ficha de atendimento MedicalField"
            },
            "arquivo": {
              "type": "object",
              "required": [
                "nome",
                "contentType",
                "base64"
              ],
              "properties": {
                "nome": {
                  "type": "string",
                  "maxLength": 180,
                  "pattern": "^[a-zA-Z0-9_.-]+\\.pdf$",
                  "example": "atendimento.pdf"
                },
                "contentType": {
                  "type": "string",
                  "enum": [
                    "application/pdf"
                  ]
                },
                "base64": {
                  "type": "string",
                  "contentEncoding": "base64",
                  "maxLength": 14680064,
                  "description": "Conteúdo completo de um PDF válido, em Base64 canônico. A Java monta este campo automaticamente no fluxo integrado."
                }
              }
            }
          }
        },
        "ResultadoEmail": {
          "type": "object",
          "properties": {
            "status": {
              "type": "string",
              "enum": [
                "ENVIADO"
              ]
            },
            "messageId": {
              "type": [
                "string",
                "null"
              ]
            },
            "repetido": {
              "type": "boolean"
            },
            "mensagem": {
              "type": "string"
            }
          }
        },
        "LogAcesso": {
          "type": "object",
          "properties": {
            "data_hora": {
              "type": "string",
              "format": "date-time"
            },
            "ip_cliente": {
              "type": "string"
            },
            "profissional_id": {
              "type": [
                "string",
                "null"
              ],
              "format": "uuid"
            },
            "metodo": {
              "type": "string"
            },
            "rota": {
              "type": "string"
            },
            "status_code": {
              "type": "integer"
            },
            "duracao_ms": {
              "type": "integer"
            }
          }
        }
      }
    }
  }
};
