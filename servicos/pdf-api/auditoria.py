"""Um registro por requisição, inclusive falhas de autenticação e validação."""
import json
import logging
import psycopg

logger = logging.getLogger("medicalfield.pdf")


class Auditoria:
    def __init__(self, config):
        self.banco = config.banco

    def registrar(self, registro):
        # O journal do serviço também recebe o registro, sem conteúdo clínico ou token.
        logger.info(json.dumps(registro, ensure_ascii=False))
        try:
            with psycopg.connect(**self.banco) as conexao:
                conexao.execute("""INSERT INTO servico_log_acesso
                    (servico, data_hora, ip_cliente, profissional_id, metodo, rota, status_code, duracao_ms)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s)""",
                    ("pdf-api", registro["dataHora"], registro["ipCliente"], registro["profissionalId"],
                     registro["metodo"], registro["rota"], registro["statusCode"], registro["duracaoMs"]))
        except psycopg.Error:
            logger.error("Não foi possível consolidar o log PDF no PostgreSQL; registro preservado no journal")

    def listar(self):
        with psycopg.connect(**self.banco, row_factory=psycopg.rows.dict_row) as conexao:
            return conexao.execute("SELECT * FROM servico_log_acesso WHERE servico = 'pdf-api' ORDER BY id DESC LIMIT 100").fetchall()
