import { readFileSync } from 'node:fs';
import { importSPKI, jwtVerify } from 'jose';
import { ErroHttp } from './erro.js';

export class Autenticacao {
  constructor(config, consultar) {
    this.config = config;
    this.chave = importSPKI(readFileSync(config.chavePublica, 'utf8'), 'RS256');
    this.consultar = consultar ?? this.consultarJava.bind(this);
  }
  async consultarJava(token) {
    let resposta;
    try { resposta = await fetch(this.config.javaUrl + '/auth/me', { headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(3000) }); }
    catch { throw new ErroHttp(503, 'Serviço de autenticação indisponível'); }
    if ([401, 403].includes(resposta.status)) throw new ErroHttp(401, 'Acesso inválido ou profissional desativado');
    if (!resposta.ok) throw new ErroHttp(503, 'Serviço de autenticação indisponível');
    return resposta.json();
  }
  async autenticar(authorization) {
    if (!authorization?.startsWith('Bearer ')) throw new ErroHttp(401, 'Informe o Bearer Token obtido na API Java');
    const token = authorization.slice(7);
    let claims;
    try {
      ({ payload: claims } = await jwtVerify(token, await this.chave, { algorithms: ['RS256'], issuer: this.config.issuer,
        audience: this.config.audience, requiredClaims: ['exp', 'iat', 'sub', 'credencial', 'iss', 'aud'] }));
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(claims.sub) || typeof claims.credencial !== 'string' || !claims.credencial.trim()) throw new Error();
    } catch { throw new ErroHttp(401, 'Token inválido ou expirado'); }
    const profissional = await this.consultar(token);
    if (profissional.id !== claims.sub || !profissional.ativo) throw new ErroHttp(401, 'Profissional não autorizado');
    return profissional;
  }
}
