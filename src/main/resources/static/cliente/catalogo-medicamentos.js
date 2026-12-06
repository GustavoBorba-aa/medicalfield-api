import { ErroApi } from './api.js?v=20261130.3';
import { substituir } from './modelo.js?v=20261130.3';

// O catálogo é confirmado no servidor antes de ficar disponível no banco local.
export class CatalogoMedicamentos {
  constructor(banco, api, conexao, profissional) {
    this.banco = banco; this.api = api; this.conexao = conexao; this.profissional = profissional;
  }

  cadastrar(dados) { return this.gravar(dados, () => this.api.cadastrarMedicamento(dados)); }
  editar(dados) { return this.gravar(dados, () => this.api.editarMedicamento(dados.id, dados)); }
  inativar(id) { return this.gravar({ id, ativo: false }, () => this.api.inativarMedicamento(id)); }

  async gravar(dados, enviar) {
    if (!this.profissional.administrador) throw new ErroApi('Somente um administrador pode alterar o catálogo de medicamentos.', 403);
    if (!this.conexao.online) throw new ErroApi('Conecte-se à internet para alterar o catálogo. Os medicamentos já recebidos continuam disponíveis offline.');
    const criar = async () => {
      let medicamento;
      try { medicamento = await enviar(); }
      catch (erro) {
        if (erro.status !== 0 && erro.status !== 409) throw erro;
        // Uma resposta pode se perder depois da gravação. A mesma UUID recupera o cadastro sem duplicá-lo.
        let existentes;
        try { existentes = await this.api.medicamentos(); } catch { throw erro; }
        medicamento = existentes.find(m => m.id === dados.id);
        if (!medicamento) throw erro;
        if (['nome', 'apresentacao', 'unidade', 'ativo'].some(campo => campo in dados && medicamento[campo] !== dados[campo])) {
          throw new ErroApi('Este cadastro já foi confirmado com outros dados. Atualize os cadastros para consultá-lo.', 409);
        }
      }
      if (!medicamento || medicamento.id !== dados.id || ['nome', 'apresentacao', 'unidade', 'ativo'].some(campo => campo in dados && medicamento[campo] !== dados[campo])) {
        throw new ErroApi('O servidor não confirmou os dados do medicamento. Tente novamente.');
      }
      await this.banco.alterar(estado => substituir(estado.medicamentos, medicamento));
      return medicamento;
    };
    return globalThis.navigator?.locks ? navigator.locks.request(`sync-${this.banco.nome}`, criar) : criar();
  }
}
