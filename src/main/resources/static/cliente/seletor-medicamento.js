let sequencia = 0;
const normalizar = texto => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
function criar(tag, texto) {
  const el = document.createElement(tag);
  if (texto !== undefined) el.textContent = texto;
  return el;
}

// Um único campo visível pesquisa e seleciona; o ID enviado continua sendo o do cadastro.
export class SeletorMedicamento {
  constructor(medicamentos, valor = '') {
    this.medicamentos = medicamentos;
    const id = `medicamento-${++sequencia}`;
    this.elemento = criar('div'); this.elemento.className = 'med-escolha';
    const label = criar('label', 'Medicamento'); label.htmlFor = id;
    this.controle = criar('div'); this.controle.className = 'med-combo';
    this.input = criar('input'); this.input.id = id; this.input.type = 'text';
    this.input.placeholder = 'Selecione ou pesquise'; this.input.autocomplete = 'off';
    this.input.required = true; this.input.maxLength = 150; this.input.dataset.campoVisual = 'medicamentoId';
    for (const [atributo, texto] of Object.entries({role:'combobox', 'aria-autocomplete':'list', 'aria-expanded':'false',
      'aria-haspopup':'listbox', 'aria-controls':`${id}-lista`, 'aria-required':'true'})) this.input.setAttribute(atributo, texto);
    this.campoId = criar('input'); this.campoId.type = 'hidden'; this.campoId.dataset.campo = 'medicamentoId'; this.campoId.value = valor;
    const abrir = criar('button', '▾'); abrir.type = 'button'; abrir.tabIndex = -1; abrir.className = 'med-abrir';
    abrir.setAttribute('aria-label', 'Mostrar medicamentos'); abrir.setAttribute('aria-controls', `${id}-lista`);
    abrir.addEventListener('pointerdown', e => e.preventDefault());
    abrir.addEventListener('click', () => {
      const estavaAberto = this.aberto;
      this.input.focus();
      if (estavaAberto) this.fechar(); else this.abrir(Boolean(this.campoId.value));
    });
    this.lista = criar('div'); this.lista.id = `${id}-lista`; this.lista.className = 'med-lista';
    this.lista.setAttribute('role', 'listbox'); this.lista.setAttribute('aria-label', 'Medicamentos'); this.lista.hidden = true;
    this.status = criar('span'); this.status.className = 'med-status'; this.status.setAttribute('role', 'status');
    this.controle.append(this.input, abrir, this.lista);
    this.elemento.append(label, this.controle, this.campoId, this.status);
    this.elemento.addEventListener('focusout', e => { if (!this.elemento.contains(e.relatedTarget)) this.fechar(); });
    this.input.addEventListener('focus', () => this.abrir(Boolean(this.campoId.value)));
    this.input.addEventListener('click', () => { if (!this.aberto) this.abrir(Boolean(this.campoId.value)); });
    this.input.addEventListener('input', () => {
      if (this.campoId.value) {
        this.campoId.value = '';
        this.campoId.dispatchEvent(new Event('change', {bubbles:true}));
      }
      this.input.setCustomValidity(this.input.value ? 'Selecione um medicamento da lista.' : '');
      this.abrir();
    });
    this.input.addEventListener('keydown', e => this.tecla(e));
    this.atualizar();
  }

  atualizar() {
    const medicamento = this.medicamentos().find(m => m.id === this.campoId.value);
    if (medicamento) { this.input.value = medicamento.nome; this.input.setCustomValidity(''); }
    if (this.aberto) this.renderizar();
  }

  abrir(todos = false) {
    this.consulta = todos ? '' : this.input.value.trim(); this.aberto = true;
    this.input.setAttribute('aria-expanded', 'true'); this.lista.hidden = false;
    this.controle.classList.add('aberto'); this.renderizar();
  }

  fechar() {
    this.aberto = false; this.lista.hidden = true;
    this.input.setAttribute('aria-expanded', 'false'); this.input.removeAttribute('aria-activedescendant');
    this.controle.classList.remove('aberto');
  }

  renderizar() {
    const consulta = normalizar(this.consulta ?? '');
    this.opcoes = this.medicamentos().filter(m => (m.ativo || m.id === this.campoId.value) && normalizar(m.nome).includes(consulta))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    this.lista.replaceChildren();
    this.status.textContent = `${this.opcoes.length} medicamento(s) encontrado(s).`;
    for (const [indice, medicamento] of this.opcoes.entries()) {
      const opcao = criar('div', medicamento.nome); opcao.id = `${this.lista.id}-${indice}`;
      opcao.className = 'med-opcao'; opcao.setAttribute('role', 'option');
      opcao.addEventListener('pointerdown', e => e.preventDefault());
      opcao.addEventListener('pointermove', () => this.destacar(indice));
      opcao.addEventListener('click', () => this.escolher(medicamento));
      this.lista.append(opcao);
    }
    if (!this.opcoes.length) {
      const vazio = criar('p', 'Nenhum medicamento encontrado.'); vazio.className = 'med-sem-resultado'; this.lista.append(vazio);
    }
    const selecionado = this.opcoes.findIndex(m => m.id === this.campoId.value);
    this.destacar(selecionado);
    const posicao = this.input.getBoundingClientRect();
    this.lista.classList.toggle('acima', window.innerHeight - posicao.bottom < 190 && posicao.top > 260);
  }

  destacar(indice, rolar = false) {
    this.indice = indice;
    [...this.lista.querySelectorAll('[role="option"]')].forEach((opcao, n) => {
      opcao.classList.toggle('destacada', n === indice); opcao.setAttribute('aria-selected', String(n === indice));
      if (n === indice) { this.input.setAttribute('aria-activedescendant', opcao.id); if (rolar) opcao.scrollIntoView({block:'nearest'}); }
    });
    if (indice < 0) this.input.removeAttribute('aria-activedescendant');
  }

  escolher(medicamento) {
    this.campoId.value = medicamento.id; this.input.value = medicamento.nome; this.input.setCustomValidity('');
    this.input.focus(); this.fechar();
    this.campoId.dispatchEvent(new Event('change', {bubbles:true}));
  }

  tecla(evento) {
    if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      evento.preventDefault();
      if (!this.aberto) this.abrir(Boolean(this.campoId.value));
      const delta = evento.key === 'ArrowDown' ? 1 : -1;
      const indice = this.indice < 0 ? (delta > 0 ? 0 : this.opcoes.length - 1) : this.indice + delta;
      this.destacar(Math.max(-1, Math.min(this.opcoes.length - 1, indice)), true);
    } else if (evento.key === 'Enter' && this.aberto) {
      evento.preventDefault();
      const medicamento = this.opcoes[this.indice < 0 ? 0 : this.indice];
      if (medicamento) this.escolher(medicamento);
    } else if (evento.key === 'Escape') { evento.preventDefault(); this.fechar(); }
    else if (evento.key === 'Tab') this.fechar();
  }
}
