/**
 * Classe que representa o Autômato de Pilha
 * Implementa a lógica de validação de palavras segundo a gramática:
 * S → aD | cC
 * C → c
 * B → b
 * D → aDB | cCB
 */
class AutomatoPilha {
    constructor(palavra) {
        this.palavra = palavra;
        this.pilha = [];
        this.estado = 'q0';
        this.posicao = 0;
        this.passos = [];
        this.passo = 0;
    }

    /**
     * Registra cada passo da execução com transição formal δ(...)
     */
    registrarPasso(descricao, leituraFita = '', topoPilha = '', escritaPilha = '') {
        this.passo++;

        let delta = '';

        if (leituraFita !== '' && topoPilha !== '') {
            delta = `δ(${this.estado}, ${leituraFita}, ${topoPilha}) = (${this.estado}, ${escritaPilha})`;
        }

        this.passos.push({
            passo: this.passo,
            estado: this.estado,
            entradaRestante: this.palavra.substring(this.posicao) || 'ε',
            pilha: [...this.pilha].reverse().join('') || 'ε',
            transicao: delta ? `${delta} — ${descricao}` : descricao
        });
    }

    /**
     * Método principal que simula o AP
     */
    simular() {
        // Estado inicial q0 -> empilha S e vai para q1
        this.estado = 'q0';
        this.registrarPasso('Configuração inicial');

        this.pilha.push('S');
        this.estado = 'q1';

        this.registrarPasso(
            "início, empilha S",
            "ε",
            "ε",
            "S"
        );

        // Loop principal do AP
        while (this.pilha.length > 0 && this.estado === 'q1') {
            const topo = this.pilha[this.pilha.length - 1];
            const atual = this.posicao < this.palavra.length ? this.palavra[this.posicao] : null;

            // Terminal
            if (this.isTerminal(topo)) {
                if (topo === atual) {

                    this.pilha.pop();

                    this.registrarPasso(
                        `consome '${topo}'`,
                        topo,
                        topo,
                        'ε'
                    );

                    this.posicao++;
                } else {
                    this.registrarPasso(
                        `ERRO: terminal '${topo}' não casa com '${atual || 'ε'}'`
                    );
                    return false;
                }
            }

            // Não-terminal
            else if (this.isNaoTerminal(topo)) {
                const regra = this.escolherRegra(topo, atual);

                if (!regra) {
                    this.registrarPasso(
                        `ERRO: nenhuma regra aplicável para '${topo}' com entrada '${atual || 'ε'}'`
                    );
                    return false;
                }

                this.pilha.pop();

                // Empilhar produção da direita para esquerda
                for (let i = regra.producao.length - 1; i >= 0; i--) {
                    this.pilha.push(regra.producao[i]);
                }

                const escrita = regra.producao.join('') || 'ε';

                this.registrarPasso(
                    `produção ${regra.descricao}`,
                    'ε',
                    topo,
                    escrita
                );
            }

            else {
                this.registrarPasso(`ERRO: símbolo inválido '${topo}'`);
                return false;
            }
        }

        // Aceita
        if (this.pilha.length === 0 && this.posicao === this.palavra.length) {
            this.estado = 'q2';
            this.registrarPasso(
                'fim, aceita se pilha e entrada estão vazias',
                '?',
                '?',
                'ε'
            );
            return true;
        }

        // Rejeita
        if (this.pilha.length > 0) {
            this.registrarPasso(`REJEITADA — pilha não vazia: ${this.pilha}`);
        } else {
            this.registrarPasso(`REJEITADA — entrada não consumida`);
        }

        return false;
    }

    isTerminal(simbolo) {
        return ['a', 'b', 'c'].includes(simbolo);
    }

    isNaoTerminal(simbolo) {
        return ['S', 'B', 'C', 'D'].includes(simbolo);
    }

    /**
     * Escolhe regra com base na gramática fornecida
     */
    escolherRegra(naoTerminal, lookahead) {

        // S → aD | cC
        if (naoTerminal === 'S') {
            if (lookahead === 'a')
                return { producao: ['a', 'D'], descricao: 'S → aD' };

            if (lookahead === 'c')
                return { producao: ['c', 'C'], descricao: 'S → cC' };
        }

        // D → aDB | cCB
        if (naoTerminal === 'D') {
            if (lookahead === 'a')
                return { producao: ['a', 'D', 'B'], descricao: 'D → aDB' };

            if (lookahead === 'c')
                return { producao: ['c', 'C', 'B'], descricao: 'D → cCB' };
        }

        // C → c
        if (naoTerminal === 'C') {
            return { producao: ['c'], descricao: 'C → c' };
        }

        // B → b
        if (naoTerminal === 'B') {
            return { producao: ['b'], descricao: 'B → b' };
        }

        return null;
    }

    /**
     * Retorna os passos
     */
    getPassos() {
        return this.passos;
    }
}

/**
 * Função principal
 */
function simular() {
    const input = document.getElementById('inputWord');
    const palavra = input.value.trim();
    const resultDiv = document.getElementById('result');
    const tableContainer = document.getElementById('executionTableContainer');
    const tableBody = document.getElementById('executionTableBody');

    if (!palavra) {
        alert('Digite uma palavra!');
        return;
    }

    if (!/^[abc]*$/.test(palavra)) {
        alert('A palavra deve conter apenas os símbolos: a, b, c');
        return;
    }

    const automato = new AutomatoPilha(palavra);
    const aceita = automato.simular();
    const passos = automato.getPassos();

    // Exibir resultado
    resultDiv.className = 'result ' + (aceita ? 'aceita' : 'rejeitada');
    resultDiv.textContent = aceita
        ? `✓ Palavra "${palavra}" foi RECONHECIDA pelo AP`
        : `✗ Palavra "${palavra}" foi REJEITADA pelo AP`;

    // Preencher tabela
    tableBody.innerHTML = '';
    passos.forEach(p => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${p.passo}</td>
            <td>${p.estado}</td>
            <td>${p.entradaRestante}</td>
            <td>${p.pilha}</td>
            <td>${p.transicao}</td>
        `;
        tableBody.appendChild(row);
    });

    tableContainer.classList.remove('hidden');
}

// Enter = simular
document.getElementById('inputWord')
    .addEventListener('keypress', e => {
        if (e.key === 'Enter') simular();
    });
