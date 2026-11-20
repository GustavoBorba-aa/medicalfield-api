// Observer: o retorno da conexão avisa o serviço de sincronização.
export class Conexao {
  constructor() {
    this.simularOffline = sessionStorage.getItem('mf-offline') === 'true';
    this.ouvintes = new Set();
    window.addEventListener('online', () => this.notificar());
    window.addEventListener('offline', () => this.notificar());
  }
  get online() { return !this.simularOffline && navigator.onLine; }
  alterarSimulacao(offline) {
    this.simularOffline = offline;
    sessionStorage.setItem('mf-offline', String(offline));
    this.notificar();
  }
  assinar(ouvinte) { this.ouvintes.add(ouvinte); return () => this.ouvintes.delete(ouvinte); }
  notificar() { this.ouvintes.forEach(fn => fn(this.online)); }
}
