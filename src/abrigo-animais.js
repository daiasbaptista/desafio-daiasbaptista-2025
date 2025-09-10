class AbrigoAnimais {

  encontraPessoas(brinquedosPessoa1, brinquedosPessoa2, ordemAnimais) {
  }

    // Estrutura de dados com as informações dos animais para fácil consulta.
  // Usar um Map garante a ordem de inserção e facilita a busca.
  ANIMAIS = new Map([
    ['Rex',  { tipo: 'cão',    brinquedos: ['RATO', 'BOLA'] }],
    ['Mimi', { tipo: 'gato',   brinquedos: ['BOLA', 'LASER'] }],
    ['Fofo', { tipo: 'gato',   brinquedos: ['BOLA', 'RATO', 'LASER'] }],
    ['Zero', { tipo: 'gato',   brinquedos: ['RATO', 'BOLA'] }],
    ['Bola', { tipo: 'cão',    brinquedos: ['CAIXA', 'NOVELO'] }],
    ['Bebe', { tipo: 'cão',    brinquedos: ['LASER', 'RATO', 'BOLA'] }],
    ['Loco', { tipo: 'jabuti', brinquedos: ['SKATE', 'RATO'] }]
  ]);

  // Conjunto com todos os brinquedos válidos para facilitar a validação.
  TODOS_OS_BRINQUEDOS = new Set([
      'RATO', 'BOLA', 'LASER', 'CAIXA', 'NOVELO', 'SKATE'
  ]);

  /**
   * Valida uma lista de itens (animais ou brinquedos) contra uma lista de válidos.
   * @param {string[]} itens - Array de itens a serem validados.
   * @param {Set<string>|Map<string, any>} validos - Um Set ou Map contendo os itens válidos.
   * @throws {Error} - Lança um erro se houver itens inválidos ou duplicados.
   */
  _validarLista(itens, validos) {
    // Verifica duplicatas
    if (new Set(itens).size !== itens.length) {
      return false;
    }
    // Verifica se todos os itens são válidos
    for (const item of itens) {
      if (!validos.has(item)) {
        return false;
      }
    }
    return true;
  }
  
  /**
   * Verifica se uma pessoa está apta a adotar um animal específico.
   * @param {string[]} brinquedosPessoa - Os brinquedos que a pessoa oferece.
   * @param {object} animal - O objeto do animal com tipo e brinquedos.
   * @param {number} adocoesAnteriores - Quantidade de animais que a pessoa já adotou.
   * @returns {boolean} - True se a pessoa for apta, false caso contrário.
   */
  _verificaAptidao(brinquedosPessoa, animal, adocoesAnteriores) {
    const { tipo, brinquedos: brinquedosAnimal, nome } = animal;

    // Regra 6: Regra especial do Loco
    if (tipo === 'jabuti') { // Assumindo que Loco é o único jabuti
      const temCompanhia = adocoesAnteriores > 0;
      if (!temCompanhia) return false;
      
      // Para Loco, a ordem não importa, apenas a presença de todos os brinquedos
      return brinquedosAnimal.every(b => brinquedosPessoa.includes(b));
    }

    // Regra 3: Gatos não dividem brinquedos (não aceitam brinquedos extras)
    if (tipo === 'gato') {
    const temBrinquedoEstranho = brinquedosPessoa.filter(b => !brinquedosAnimal.includes(b));
    if (temBrinquedoEstranho.length > 0) {
        return false;
    }if (temBrinquedoEstranho) {
        return false;
      }
    }

    // Regra 1 e 2: Verifica se os brinquedos do animal aparecem na ordem correta
    // nos brinquedos da pessoa (lógica de subsequência).
    let indiceBrinquedoAnimal = 0;
    for (const brinquedoPessoa of brinquedosPessoa) {
      if (brinquedoPessoa === brinquedosAnimal[indiceBrinquedoAnimal]) {
        indiceBrinquedoAnimal++;
      }
      if (indiceBrinquedoAnimal === brinquedosAnimal.length) {
        return true; // Encontrou todos na ordem
      }
    }

    return false; // Não encontrou a subsequência completa
  }

  /**
   * Encontra pessoas aptas a levar os animais para casa.
   * @param {string} brinquedosPessoa1 - Brinquedos da primeira pessoa, separados por vírgula.
   * @param {string} brinquedosPessoa2 - Brinquedos da segunda pessoa, separados por vírgula.
   * @param {string} ordemAnimais - Animais a serem considerados, separados por vírgula.
   * @returns {object} - Um objeto com a lista de resultados ou uma mensagem de erro.
   */
  encontraPessoas(brinquedosPessoa1, brinquedosPessoa2, ordemAnimais) {
    try {
      const listaBrinquedos1 = brinquedosPessoa1.split(',').map(s => s.trim());
      const listaBrinquedos2 = brinquedosPessoa2.split(',').map(s => s.trim());
      const listaAnimais = ordemAnimais.split(',').map(s => s.trim());

      // Validação das entradas
      if (!this._validarLista(listaBrinquedos1, this.TODOS_OS_BRINQUEDOS) || 
          !this._validarLista(listaBrinquedos2, this.TODOS_OS_BRINQUEDOS)) {
        return { erro: 'Brinquedo inválido' };
      }
      if (!this._validarLista(listaAnimais, this.ANIMAIS)) {
        return { erro: 'Animal inválido' };
      }

      const adocoes = { 'pessoa 1': 0, 'pessoa 2': 0 };
      const resultados = [];

      for (const nomeAnimal of listaAnimais) {
        const animal = { ...this.ANIMAIS.get(nomeAnimal), nome: nomeAnimal };
        let destino = 'abrigo';

        // Verifica a aptidão de cada pessoa para o animal atual
        const aptidaoPessoa1 = this._verificaAptidao(listaBrinquedos1, animal, adocoes['pessoa 1']);
        const aptidaoPessoa2 = this._verificaAptidao(listaBrinquedos2, animal, adocoes['pessoa 2']);

        // Aplica as regras de adoção
        if (aptidaoPessoa1 && aptidaoPessoa2) {
          // Regra 4: Se ambas podem, ninguém fica
          destino = 'abrigo';
        } else if (aptidaoPessoa1) {
          // Regra 5: Limite de 3 animais
          if (adocoes['pessoa 1'] < 3) {
            destino = 'pessoa 1';
            adocoes['pessoa 1']++;
          }
        } else if (aptidaoPessoa2) {
          if (adocoes['pessoa 2'] < 3) {
            destino = 'pessoa 2';
            adocoes['pessoa 2']++;
          }
        }
        
        resultados.push({ nome: nomeAnimal, destino });
      }

      // Ordena alfabeticamente e formata a saída
      const listaFinal = resultados
        .sort((a, b) => a.nome.localeCompare(b.nome))
        .map(res => `${res.nome} - ${res.destino}`);

      return { lista: listaFinal };

    } catch (e) {
        // Captura erros inesperados durante o processamento
        return { erro: 'Ocorreu um erro inesperado.' };
    }
  }
}

export { AbrigoAnimais as AbrigoAnimais };

// Para exportar a classe se estiver usando módulos do Node.js
// module.exports = AbrigoAnimais;
