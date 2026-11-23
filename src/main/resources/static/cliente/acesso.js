// O acesso preparado online é cifrado com uma chave derivada da senha do profissional.
// A senha e a chave de decifragem nunca são gravadas no dispositivo.
class ArmazemAcessos {
  async executar(modo, acao) {
    const db = await new Promise((resolve, reject) => {
      const pedido = indexedDB.open('medicalfield-acessos', 1);
      pedido.onupgradeneeded = () => pedido.result.createObjectStore('perfis', { keyPath: 'credencial' });
      pedido.onsuccess = () => resolve(pedido.result);
      pedido.onerror = () => reject(new Error('Não foi possível abrir os acessos locais.'));
    });
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('perfis', modo);
        const pedido = acao(tx.objectStore('perfis'));
        let resultado;
        pedido.onsuccess = () => { resultado = pedido.result; };
        tx.oncomplete = () => resolve(resultado);
        tx.onabort = tx.onerror = () => reject(tx.error ?? new Error('Falha no armazenamento do acesso local.'));
      });
    } finally { db.close(); }
  }
  ler(credencial) { return this.executar('readonly', store => store.get(credencial)); }
  gravar(registro) { return this.executar('readwrite', store => store.put(registro)); }
}

const ITERACOES = 600000;
const normalizar = credencial => credencial.trim().toUpperCase();
async function derivar(senha, salt) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITERACOES, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export class AcessoLocal {
  constructor(armazem = new ArmazemAcessos()) { this.armazem = armazem; }
  async preparar(sessao, senha) {
    const credencial = normalizar(sessao.profissional.credencial);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const chave = await derivar(senha, salt);
    const dados = new TextEncoder().encode(JSON.stringify({ token: sessao.token, profissional: sessao.profissional }));
    const cifrado = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(credencial) }, chave, dados);
    await this.armazem.gravar({ credencial, versao: 1, salt, iv, cifrado });
  }
  async entrar(credencial, senha) {
    const login = normalizar(credencial);
    const registro = await this.armazem.ler(login);
    if (!registro) throw new Error('Este profissional ainda não preparou o acesso neste dispositivo. Entre uma vez com conexão.');
    try {
      if (registro.versao !== 1) throw new Error();
      const chave = await derivar(senha, registro.salt);
      const dados = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: registro.iv, additionalData: new TextEncoder().encode(login) }, chave, registro.cifrado);
      const sessao = JSON.parse(new TextDecoder().decode(dados));
      if (!sessao.token || !sessao.profissional?.id || normalizar(sessao.profissional.credencial) !== login) throw new Error();
      return { ...sessao, acessoLocal: true };
    } catch { throw new Error('Não foi possível abrir o acesso local. Confira a credencial e a senha usadas na última entrada online.'); }
  }
  async autenticar(credencial, senha, online, entrarOnline) {
    if (online) {
      let sessao;
      try { sessao = await entrarOnline(credencial, senha); }
      catch (erro) {
        // Uma recusa de autenticação do servidor nunca é substituída pelo acesso local.
        if (erro.status && erro.status < 500) throw erro;
        return this.entrar(credencial, senha);
      }
      await this.preparar(sessao, senha);
      return sessao;
    }
    return this.entrar(credencial, senha);
  }
}
