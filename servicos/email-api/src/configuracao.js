export function configuracao(ambiente = process.env) {
  const url = new URL((ambiente.DB_URL ?? 'jdbc:postgresql://127.0.0.1:5432/medicalfield').replace(/^jdbc:/, ''));
  if (!ambiente.JWT_PUBLIC_KEY_FILE || !ambiente.DB_PASSWORD) throw new Error('Configure JWT_PUBLIC_KEY_FILE e DB_PASSWORD no arquivo privado do serviço.');
  return {
    porta: Number(ambiente.PORT ?? 3001), chavePublica: ambiente.JWT_PUBLIC_KEY_FILE,
    javaUrl: (ambiente.JAVA_API_URL ?? 'http://127.0.0.1:8080').replace(/\/$/, ''),
    issuer: ambiente.JWT_ISSUER ?? 'medicalfield', audience: ambiente.JWT_AUDIENCE ?? 'medicalfield',
    banco: { host: url.hostname, port: Number(url.port || 5432), database: url.pathname.slice(1),
      user: ambiente.DB_USERNAME ?? 'medicalfield_user', password: ambiente.DB_PASSWORD, max: 3, connectionTimeoutMillis: 3000 },
    smtp: { host: ambiente.SMTP_HOST ?? '', port: Number(ambiente.SMTP_PORT ?? 465), secure: ambiente.SMTP_SECURE !== 'false',
      user: ambiente.SMTP_USER ?? '', password: ambiente.SMTP_PASSWORD ?? '', from: ambiente.SMTP_FROM ?? ambiente.SMTP_USER ?? '' }
  };
}
