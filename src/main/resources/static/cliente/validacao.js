// A dose é tratada como texto decimal para não arredondar o valor informado.
export function validarDose(entrada) {
  const texto = String(entrada ?? '').trim().replace(',', '.').replace(/^\./, '0.');
  if (!texto) return { erro: 'Informe a dose do medicamento.' };
  const partes = /^(\d+)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(texto);
  if (!partes) return { erro: 'Informe uma dose maior que zero. Use ponto ou vírgula como separador decimal.' };
  const digitos = partes[1] + (partes[2] ?? '');
  if (!/[1-9]/.test(digitos)) return { erro: 'A dose deve ser maior que zero.' };
  const expoente = Number(partes[3] ?? 0);
  if (!Number.isSafeInteger(expoente) || Math.abs(expoente) > 1000) return { erro: 'A dose aceita até 12 algarismos inteiros e 6 casas decimais.' };
  const ponto = partes[1].length + expoente;
  const inteira = (ponto <= 0 ? '0' : digitos.slice(0, ponto).padEnd(ponto, '0')).replace(/^0+(?=\d)/, '');
  const fracao = ponto < 0 ? '0'.repeat(-ponto) + digitos : digitos.slice(ponto);
  if (inteira.length > 12) return { erro: 'A dose tem mais de 12 algarismos na parte inteira. Confira o valor informado.' };
  if (fracao.length > 6) return { erro: `A dose tem ${fracao.length} casas decimais; o limite é 6. Confira o valor informado.` };
  return { valor: inteira + (fracao ? '.' + fracao : ''), erro: null };
}

export function errosDasDoses(atendimento, cadastros = []) {
  return (atendimento.medicamentos ?? []).flatMap((item, indice) => {
    const resultado = validarDose(item.dose);
    if (!resultado.erro) return [];
    const nome = cadastros.find(m => m.id === (item.medicamentoId ?? item.medicamento?.id))?.nome ?? item.medicamento?.nome;
    return [{ campo: `medicamentos[${indice}].dose`, rotulo: `Medicamento ${indice + 1}${nome ? ' · ' + nome : ''} — Dose`,
      valor: String(item.dose ?? ''), mensagem: resultado.erro }];
  });
}

export function erroNumericoAntigo(erro) {
  const texto = String(erro ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').toLowerCase();
  return /valor numerico fora do limite|numeric value out of bounds/.test(texto) && /12/.test(texto) && /6/.test(texto);
}

export function errosDaPendencia(op, cadastros = []) {
  if (op.tipo === 'ATENDIMENTO') {
    const locais = errosDasDoses(op.dados ?? {}, cadastros);
    if (locais.length) return locais;
    const dose = /medicamentos\[(\d+)\]\.dose:/.exec(op.erro ?? '');
    if (dose || erroNumericoAntigo(op.erro)) {
      return (op.dados?.medicamentos ?? []).flatMap((item, indice) => dose && Number(dose[1]) !== indice ? [] : [{
        campo: `medicamentos[${indice}].dose`, rotulo: `Medicamento ${indice + 1} — Dose`, valor: String(item.dose ?? ''),
        mensagem: 'O servidor recusou esta dose. Confira o valor: são permitidos até 12 algarismos inteiros e 6 casas decimais.'
      }]);
    }
  }
  const nomes = { nome: 'Nome', documento: 'Documento', dataNascimento: 'Data de nascimento', alergias: 'Alergias', historico: 'Histórico',
    ocorridoEm: 'Data e hora', glasgow: 'Glasgow', protocoloTriagem: 'Protocolo', classificacao: 'Classificação', observacoes: 'Observações',
    frequenciaCardiaca: 'Frequência cardíaca', frequenciaRespiratoria: 'Frequência respiratória', pressaoSistolica: 'Pressão sistólica',
    pressaoDiastolica: 'Pressão diastólica', saturacao: 'Saturação', temperatura: 'Temperatura', glicemia: 'Glicemia',
    dose: 'Dose', unidade: 'Unidade', via: 'Via', administradoEm: 'Data e hora do medicamento', medicamentoId: 'Medicamento' };
  const campos = String(op.erro ?? '').split(/;\s*/).map(texto => {
    const partes = /^([a-zA-Z]\w*(?:\[\d+\])?(?:\.\w+)*)\s*:\s*(.+)$/.exec(texto);
    if (!partes) return null;
    const ultimo = partes[1].split('.').at(-1), medicamento = /^medicamentos\[(\d+)\]/.exec(partes[1]);
    return { campo: partes[1], rotulo: (medicamento ? `Medicamento ${Number(medicamento[1]) + 1} — ` : '') + (nomes[ultimo] ?? ultimo), mensagem: partes[2] };
  }).filter(Boolean);
  if (campos.length) return campos;
  return [{ campo: null, rotulo: 'Cadastro recusado pelo servidor', mensagem: op.erro || 'Confira os dados da ficha antes de reenviar.' }];
}
