// Observer: o retorno da conexão avisa o serviço de sincronização.
export class Conexao {
  constructor() {
    this.simularOffline = sessionStorage.getItem('mf-offline') === 'true';
    this.servidorDisponivel = null;
    this.ouvintes = new Set();
    window.addEventListener('online', () => this.notificar());
    window.addEventListener('offline', () => this.notificar());
  }
  get online() { return !this.simularOffline && navigator.onLine !== false; }
  get descricao() {
    if (this.simularOffline) return 'Offline simulado';
    if (navigator.onLine === false) return 'Sem conexão';
    if (this.servidorDisponivel === false) return 'Servidor indisponível';
    return this.servidorDisponivel ? 'Online' : 'Verificando acesso';
  }
  registrarServidor(disponivel) { this.servidorDisponivel = disponivel; }
  alterarSimulacao(offline) {
    this.simularOffline = offline;
    sessionStorage.setItem('mf-offline', String(offline));
    this.notificar();
  }
  assinar(ouvinte) { this.ouvintes.add(ouvinte); return () => this.ouvintes.delete(ouvinte); }
  notificar() { this.ouvintes.forEach(fn => fn(this.online)); }
}
