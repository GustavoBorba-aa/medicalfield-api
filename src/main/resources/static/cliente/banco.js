import { estadoInicial } from './modelo.js?v=20261123.1';

// Repository local: IndexedDB guarda dados, fila e logs na mesma transação.
export class BancoLocal {
  constructor(profissionalId) { this.nome = `medicalfield-cliente-${profissionalId}`; }

  async abrir() {
    this.db = await new Promise((resolve, reject) => {
      const pedido = indexedDB.open(this.nome, 1);
      pedido.onupgradeneeded = () => pedido.result.createObjectStore('estado');
      pedido.onsuccess = () => resolve(pedido.result);
      pedido.onerror = () => reject(new Error('Não foi possível abrir o banco local. Verifique o armazenamento do navegador.'));
      pedido.onblocked = () => reject(new Error('Feche outras abas do cliente para atualizar o banco local.'));
    });
    this.db.onversionchange = () => this.db.close();
    return this;
  }

  ler() {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('estado', 'readonly');
      const pedido = tx.objectStore('estado').get('principal');
      let estado;
      pedido.onsuccess = () => { estado = pedido.result ?? estadoInicial(); };
      tx.oncomplete = () => resolve(estado);
      tx.onabort = tx.onerror = () => reject(tx.error ?? new Error('Falha na leitura local.'));
    });
  }

  alterar(mutacao) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('estado', 'readwrite');
      const store = tx.objectStore('estado');
      const pedido = store.get('principal');
      let retorno, erro;
      pedido.onsuccess = () => {
        try {
          const estado = pedido.result ?? estadoInicial();
          retorno = mutacao(estado); // Síncrona: a transação permanece aberta.
          store.put(estado, 'principal');
        } catch (e) { erro = e; tx.abort(); }
      };
      tx.oncomplete = () => resolve(retorno);
      tx.onabort = tx.onerror = () => reject(erro ?? tx.error ?? new Error('Não foi possível salvar. O armazenamento pode estar cheio.'));
    });
  }

  fechar() { this.db?.close(); }
}
