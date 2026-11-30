# Calculadora do Piso – Magistério Estadual RJ — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** página estática, publicada no GitHub Pages, em que o professor da rede estadual do RJ compara o salário atual com o salário com o piso aplicado (na referência 1 ou na 3), linha a linha, até o líquido.

**Arquitetura:** módulos ES puros e testáveis em `src/` (parâmetros, formatação, carreira, descontos, folha). Uma camada fina `src/app.js` liga o formulário de `index.html` às funções. Nenhum dado sai do navegador.

**Stack:** HTML + CSS + JavaScript (ES modules), sem dependências. Testes com `node --test` (Node 22, já instalado). Servidor local de teste: `python -m http.server` (Python 3.13, já instalado).

**Spec:** `docs/superpowers/specs/2026-11-30-calculadora-piso-rj-design.md`

## Restrições globais

- Zero dependências npm; sem etapa de build; sem analytics, cookies, `fetch` ou `localStorage` com os valores digitados.
- Todo texto visível em português do Brasil.
- Moeda no formato `R$ 1.234,56`. Cada linha é arredondada a 2 casas antes de entrar em somas (`arred2`), como no contracheque.
- Todos os números legais vivem só em `src/parametros.js`, cada um com a fonte e a data.
- Aviso obrigatório no rodapé: "Estimativa baseada na interpretação das leis citadas. Não é parecer jurídico."
- Fora do escopo: GAJ, atrasados, leitura de PDF, dependentes de IR, isenções de IR por idade ou moléstia.

## Foco da revisão

1. **Valores digitados em formatos variados** ("3.122,73", "3122,73", "3122.73", "R$ 3.122,73"): todos precisam ser lidos como 3122.73. Teste na Tarefa 1.
2. **Campo obrigatório vazio ou inválido:** a página mostra uma mensagem no campo e nunca exibe "NaN" ou "R$ NaN". Teste na Tarefa 4 (`validarEntrada`).
3. **Troca de cargo depois de escolher a referência** (ex.: Docente II ref. 1 → Docente I): as referências e as cargas permitidas são recalculadas, e um valor inválido nunca chega ao cálculo. Teste na Tarefa 2 (`opcoesDoCargo`) e na Tarefa 4 (`validarEntrada`).
4. **O professor já ganha mais que o valor com o piso:** a diferença aparece negativa e com uma frase clara ("o piso não altera seu vencimento nesta hipótese"), sem esconder nada. Teste na Tarefa 4.
5. **Aposentado com auxílios ou ampliação preenchidos antes de trocar a situação:** auxílios e ampliação são ignorados no cálculo. Teste na Tarefa 4.

---

### Tarefa 1: Estrutura do projeto, parâmetros e formatação

**Arquivos:**
- Criar: `package.json`, `.gitignore`, `src/parametros.js`, `src/formato.js`
- Teste: `tests/formato.test.js`

**Interfaces:**
- Produz:
  - `PARAMETROS` (objeto congelado, em `src/parametros.js`)
  - `arred2(x: number): number`
  - `formatarReais(x: number): string` → `"R$ 3.122,73"`; negativos como `"-R$ 12,34"`
  - `lerReais(texto: string): number | null` → `null` se vazio ou inválido
  - `lerPercentual(texto: string): number | null` → `"40"` e `"40%"` dão `0.40`

- [ ] **Passo 1: Criar `package.json`**

  Conteúdo: `{"name":"calculadora-piso-rj","private":true,"type":"module","scripts":{"test":"node --test tests/"}}`. No `.gitignore`: `node_modules/`.

- [ ] **Passo 2: Criar `src/parametros.js` com estes valores exatos** (comentário com a fonte em cada um)

  ```js
  export const PARAMETROS = Object.freeze({
    anoReferencia: 2026,
    piso40h: 5130.63,          // Portaria MEC nº 82, de 29/01/2026 (DOU 30/01/2026), vigência 01/01/2026
    intersticio: 1.12,         // Leis RJ 5.539/2009 e 6.834/2014 (Anexo I): 12% entre referências
    aliquotaPrevidencia: 0.14, // Rioprevidência (conferido em contracheque 11/2026)
    tetoRGPS: 8475.55,         // Portaria Interministerial MPS/MF nº 13/2026
    irrf: Object.freeze({      // Tabela progressiva mensal (inalterada em 2026) + redutor Lei 15.270/2025
      faixas: [
        { ate: 2428.80, aliquota: 0,     deduzir: 0 },
        { ate: 2826.65, aliquota: 0.075, deduzir: 182.16 },
        { ate: 3751.05, aliquota: 0.15,  deduzir: 394.16 },
        { ate: 4664.68, aliquota: 0.225, deduzir: 675.49 },
        { ate: Infinity, aliquota: 0.275, deduzir: 908.73 },
      ],
      descontoSimplificado: 607.20,
      redutorAte5000: 312.89,
      redutorTransicao: { ate: 7350.00, constante: 978.62, fator: 0.133145 },
    }),
    fontes: [ /* { nome, url } para exibir no rodapé — STF Temas 1218/1324, Leis 5.539/2009,
                 6.834/2014, 11.738/2008, Portaria MEC 82/2026, Portaria MPS/MF 13/2026, Lei 15.270/2025 */ ],
  });
  ```

  Notas de fonte para o comentário: data de corte da RJPREV = posse depois de 04/09/2013 (Lei RJ 6.243/2012; relatório da Rioprevidência). Aposentados: 14% sobre a parcela que excede o teto do RGPS (cartilha do segurado da Rioprevidência). Esses dois valores aparecem só no texto de ajuda do campo "Situação".

- [ ] **Passo 3: Escrever os testes que falham, em `tests/formato.test.js`**

  ```js
  test('lerReais aceita formatos brasileiros e com ponto', () => {
    for (const t of ['3.122,73', '3122,73', '3122.73', 'R$ 3.122,73', ' 3.122,73 '])
      assert.equal(lerReais(t), 3122.73);
    assert.equal(lerReais('1.000'), 1000);   // ponto de milhar sem decimais
    assert.equal(lerReais(''), null);
    assert.equal(lerReais('abc'), null);
  });
  test('lerPercentual', () => {
    assert.equal(lerPercentual('40'), 0.4);
    assert.equal(lerPercentual('40%'), 0.4);
    assert.equal(lerPercentual('12,5'), 0.125);
    assert.equal(lerPercentual(''), null);
  });
  test('formatarReais e arred2', () => {
    assert.equal(formatarReais(3122.73), 'R$ 3.122,73');
    assert.equal(formatarReais(-12.35), '-R$ 12,35');
    assert.equal(formatarReais(0), 'R$ 0,00');
    assert.equal(arred2(1.005), 1.01);
    assert.equal(arred2(2081.8166), 2081.82);
  });
  ```

  Regra para `lerReais`: se houver vírgula, ela é o separador decimal e os pontos são de milhar. Se não houver vírgula, um único ponto seguido de exatamente 3 dígitos é de milhar; caso contrário, é decimal.

- [ ] **Passo 4: Rodar `npm test`** — esperado: FALHA (módulo não encontrado).

- [ ] **Passo 5: Implementar `src/formato.js`.** `arred2` usa `Math.round((x + Number.EPSILON) * 100) / 100`. `formatarReais` usa `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` e normaliza os espaços especiais para espaço comum.

- [ ] **Passo 6: Rodar `npm test`** — esperado: PASSA.

- [ ] **Passo 7: Commit** — `git add -A && git commit -m "Estrutura, parâmetros 2026 e formatação de valores"`

---

### Tarefa 2: Regras da carreira

**Arquivos:**
- Criar: `src/carreira.js`
- Teste: `tests/carreira.test.js`

**Interfaces:**
- Consome: `PARAMETROS`, `arred2`
- Produz:
  - `CARGOS`: mapa `{ docente1, docente2, especialista }`. Cada um tem `{ nome, refMin, refMax: 9, cargas: number[] }`:
    - `docente1`: nome "Professor Docente I", refMin 3, cargas [16, 18, 30, 40]
    - `docente2`: nome "Professor Docente II", refMin 1, cargas [22, 40]
    - `especialista`: nome "Supervisor Escolar / Orientador Educacional / Inspetor Escolar", refMin 3, cargas [25]
  - `opcoesDoCargo(cargo: string): { referencias: number[], cargasOrigem: number[] }`
  - `cargasAtuaisPermitidas(cargo: string, cargaOrigem: number): number[]` → `[18, 30]` só para docente1 de origem 18h; nos demais casos, `[cargaOrigem]`
  - `fatorCarga(horas: number): number` → `horas / 40`
  - `vencimentoComPiso({ referencia, cargaOrigem, hipotese: 'ref1' | 'ref3' }, params = PARAMETROS): number` → `arred2(piso40h × fatorCarga × intersticio^expoente)`, com expoente `referencia − 1` na hipótese ref1 e `max(referencia − 3, 0)` na hipótese ref3
  - `difAmpliacao(vencimento: number, cargaOrigem: number, cargaAtual: number): number` → `arred2(vencimento × (cargaAtual / cargaOrigem − 1))`, ou 0 se as cargas forem iguais

- [ ] **Passo 1: Escrever os testes que falham** (`perto(a, b, tol = 0.02)` = `Math.abs(a − b) <= tol`)

  ```js
  test('fatorCarga usa a proporção real', () => {
    assert.equal(fatorCarga(16), 0.4); assert.equal(fatorCarga(22), 0.55);
    assert.equal(fatorCarga(25), 0.625); assert.equal(fatorCarga(30), 0.75);
  });
  test('caso de referência: Docente I 18h ref. 8', () => {
    assert.ok(perto(vencimentoComPiso({ referencia: 8, cargaOrigem: 18, hipotese: 'ref1' }), 5103.98));
    assert.ok(perto(vencimentoComPiso({ referencia: 8, cargaOrigem: 18, hipotese: 'ref3' }), 4068.87));
  });
  test('Docente II ref. 1 e 2 na hipótese ref3 recebem o piso proporcional', () => {
    assert.equal(vencimentoComPiso({ referencia: 1, cargaOrigem: 22, hipotese: 'ref3' }), 2821.85);
    assert.equal(vencimentoComPiso({ referencia: 2, cargaOrigem: 22, hipotese: 'ref3' }), 2821.85);
    assert.equal(vencimentoComPiso({ referencia: 1, cargaOrigem: 22, hipotese: 'ref1' }), 2821.85);
  });
  test('difAmpliacao 18h → 30h confere com o contracheque', () => {
    assert.equal(difAmpliacao(3122.73, 18, 30), 2081.82);
    assert.equal(difAmpliacao(3122.73, 18, 18), 0);
  });
  test('opções por cargo', () => {
    assert.deepEqual(opcoesDoCargo('docente1').referencias, [3,4,5,6,7,8,9]);
    assert.deepEqual(opcoesDoCargo('docente2').referencias, [1,2,3,4,5,6,7,8,9]);
    assert.deepEqual(cargasAtuaisPermitidas('docente1', 18), [18, 30]);
    assert.deepEqual(cargasAtuaisPermitidas('docente1', 16), [16]);
    assert.deepEqual(cargasAtuaisPermitidas('docente2', 22), [22]);
  });
  ```

- [ ] **Passo 2: Rodar `npm test`** — esperado: FALHA nos testes de carreira.
- [ ] **Passo 3: Implementar `src/carreira.js`** conforme a seção Interfaces.
- [ ] **Passo 4: Rodar `npm test`** — esperado: PASSA.
- [ ] **Passo 5: Commit** — `git add src tests && git commit -m "Regras da carreira: piso proporcional, escala de 12% e ampliação 18h→30h"`

---

### Tarefa 3: Previdência e IRRF

**Arquivos:**
- Criar: `src/descontos.js`
- Teste: `tests/descontos.test.js`

**Interfaces:**
- Consome: `PARAMETROS`, `arred2`
- Produz:
  - `SITUACOES`: `{ ativo_antes: 'Ativo – posse até 04/09/2013', ativo_depois: 'Ativo – posse depois de 04/09/2013 (ou aderiu à RJPREV)', aposentado: 'Aposentado com paridade' }`
  - `previdencia(base: number, situacao: string, params = PARAMETROS): number`
    - ativo_antes: 14% × base
    - ativo_depois: 14% × min(base, teto)
    - aposentado: 14% × max(base − teto, 0)
  - `irrf({ rendimentoTributavel: number, deducoes: number }, params = PARAMETROS): number`
    - a base é `rendimento − max(deducoes, descontoSimplificado)`;
    - o imposto da tabela é calculado sobre essa base;
    - o redutor é calculado sobre o **rendimento tributável bruto**: até 5.000 vale `min(312,89, imposto)`; até 7.350 vale `978,62 − 0,133145 × rendimento`; acima disso é 0;
    - o redutor fica limitado ao imposto;
    - o resultado final é `arred2(imposto − redutor)`.

- [ ] **Passo 1: Escrever os testes que falham**

  ```js
  test('previdência por situação', () => {
    assert.equal(previdencia(7936.42, 'ativo_antes'), 1111.10);   // contracheque real
    assert.equal(previdencia(11000, 'ativo_depois'), 1186.58);
    assert.equal(previdencia(11000, 'aposentado'), 353.42);
    assert.equal(previdencia(8000, 'aposentado'), 0);
  });
  test('IRRF acima de 7.350 sem redutor', () => {
    // contracheque 11/2026: rendimento 8.674,74 (com GAJ), previdência 1.111,10 → base 7.563,64
    assert.equal(irrf({ rendimentoTributavel: 8674.74, deducoes: 1111.10 }), 1171.27);
  });
  test('IRRF com redutor de transição (exemplo da Receita)', () => {
    assert.equal(irrf({ rendimentoTributavel: 6000, deducoes: 0 }), 394.54);
  });
  test('IRRF zerado até 5.000', () => {
    assert.equal(irrf({ rendimentoTributavel: 5000, deducoes: 0 }), 0);
  });
  ```

  Nota para o implementador: o contracheque mostra IR de R$ 1.571,54 para o mesmo caso. A diferença (R$ 400,27) não é explicada pelas regras públicas. Por isso a interface rotula IR e líquido como "estimados" (Tarefa 5). Não ajuste a fórmula para "bater".

- [ ] **Passo 2: Rodar `npm test`** — esperado: FALHA.
- [ ] **Passo 3: Implementar `src/descontos.js`.**
- [ ] **Passo 4: Rodar `npm test`** — esperado: PASSA.
- [ ] **Passo 5: Commit** — `"Descontos: previdência por situação e IRRF 2026 com redutor"`

---

### Tarefa 4: Montagem da folha e comparação dos cenários

**Arquivos:**
- Criar: `src/folha.js`
- Teste: `tests/folha.test.js`

**Interfaces:**
- Consome: tudo das Tarefas 1 a 3
- Produz:
  - `Entrada` = `{ situacao, cargo, cargaOrigem, cargaAtual, referencia, vencimentoAtual, percentualTrienio, aq, auxilios }`. Números já convertidos; `aq` e `auxilios` são 0 quando vazios.
  - `validarEntrada(e: Entrada): { [campo]: string }` → objeto vazio quando válida. Mensagens:
    - "Informe o vencimento do contracheque", se vencimentoAtual for null ou ≤ 0
    - "Informe o percentual de triênio (0 se não tiver)", se for null
    - "Referência inválida para este cargo"
    - "Carga atual não permitida"
  - `montarFolha(e: Entrada, vencimento: number, params = PARAMETROS): Folha`, com `Folha = { vencimento, dif, trienio, aq, auxilios, basePrevidencia, previdencia, ir, bruto, liquido }`:
    - `dif = difAmpliacao(vencimento, cargaOrigem, cargaAtual)`
    - `trienio = arred2(percentualTrienio × (vencimento + dif))`
    - `basePrevidencia = vencimento + dif + trienio + aq`
    - `ir = irrf({ rendimentoTributavel: basePrevidencia, deducoes: previdencia })`
    - `bruto = basePrevidencia + auxilios`
    - `liquido = bruto − previdencia − ir`
    - Para aposentado, `cargaAtual` é tratada como `cargaOrigem` e `auxilios` como 0.
  - `compararCenarios(e: Entrada, params = PARAMETROS): { atual: Folha, ref1: Folha, ref3: Folha, diferenca: { ref1: { bruto, liquido }, ref3: { bruto, liquido } } }`
    - a folha `atual` usa `e.vencimentoAtual`;
    - as folhas `ref1` e `ref3` usam `vencimentoComPiso`;
    - a diferença é calculada contra a folha `atual` e **pode ser negativa**.

- [ ] **Passo 1: Escrever os testes que falham**, com `ENTRADA_REF` = `{ situacao: 'ativo_antes', cargo: 'docente1', cargaOrigem: 18, cargaAtual: 30, referencia: 8, vencimentoAtual: 3122.73, percentualTrienio: 0.40, aq: 649.99, auxilios: 774.00 }`

  ```js
  test('folha atual reproduz o contracheque (tolerância de R$ 0,10)', () => {
    const { atual } = compararCenarios(ENTRADA_REF);
    assert.ok(perto(atual.dif, 2081.86, 0.10));
    assert.ok(perto(atual.trienio, 2081.84, 0.10));
    assert.ok(perto(atual.basePrevidencia, 7936.42, 0.10));
    assert.ok(perto(atual.previdencia, 1111.10, 0.10));
  });
  test('cenário piso ref1', () => {
    const { ref1 } = compararCenarios(ENTRADA_REF);
    assert.ok(perto(ref1.vencimento + ref1.dif, 8506.63, 0.03));
    assert.ok(perto(ref1.trienio, 3402.65, 0.03));
  });
  test('cenário piso ref3', () => {
    const { ref3 } = compararCenarios(ENTRADA_REF);
    assert.ok(perto(ref3.vencimento + ref3.dif, 6781.43, 0.03));
  });
  test('diferença negativa é preservada', () => {
    const r = compararCenarios({ ...ENTRADA_REF, vencimentoAtual: 9000 });
    assert.ok(r.diferenca.ref3.bruto < 0);
  });
  test('aposentado ignora auxílios e ampliação', () => {
    const { atual } = compararCenarios({ ...ENTRADA_REF, situacao: 'aposentado' });
    assert.equal(atual.dif, 0);
    assert.equal(atual.auxilios, 0);
  });
  test('validarEntrada', () => {
    assert.deepEqual(validarEntrada(ENTRADA_REF), {});
    assert.ok(validarEntrada({ ...ENTRADA_REF, vencimentoAtual: null }).vencimentoAtual);
    assert.ok(validarEntrada({ ...ENTRADA_REF, referencia: 1 }).referencia);   // Docente I não tem ref. 1
    assert.ok(validarEntrada({ ...ENTRADA_REF, cargaOrigem: 16, cargaAtual: 30 }).cargaAtual);
  });
  ```

- [ ] **Passo 2: Rodar `npm test`** — esperado: FALHA.
- [ ] **Passo 3: Implementar `src/folha.js`.** Arredonde com `arred2` cada linha e cada soma.
- [ ] **Passo 4: Rodar `npm test`** — esperado: PASSA (todos os arquivos).
- [ ] **Passo 5: Commit** — `"Folha e comparação atual × piso (ref. 1 e ref. 3)"`

---

### Tarefa 5: Página (formulário + resultado)

**Arquivos:**
- Criar: `index.html`, `estilo.css`, `src/app.js`

**Interfaces:**
- Consome: `CARGOS`, `opcoesDoCargo`, `cargasAtuaisPermitidas` (Tarefa 2); `SITUACOES` (Tarefa 3); `validarEntrada`, `compararCenarios` (Tarefa 4); `lerReais`, `lerPercentual`, `formatarReais` (Tarefa 1); `PARAMETROS.fontes`.

**Requisitos da página** (o layout visual fica a critério do construtor, pensado primeiro para celular, com largura mínima de 360px e sem rolagem horizontal):

- **Título:** "Calculadora do Piso – Magistério Estadual RJ". Abaixo, uma linha: "Quanto você deveria receber com o piso nacional aplicado à carreira (STF, Temas 1218 e 1324)".
- **Campos, na ordem da Entrada.** Cada um tem uma dica de onde o valor aparece no contracheque:
  - Vencimento: "linha 0001 – VENCIMENTO"
  - Triênio: "linha 0100 – TRIENIO, coluna Informações Adicionais (ex.: 40.00%)"
  - AQ: "linha 1530 – ADICIONAL DE QUALIFICAÇÃO"
  - Auxílios: "soma das linhas 0709 e 0725"
  - Cargo: "Cargo Efetivo; em '30 HORAS EX 18 HORAS', a carga de origem é 18h e a atual é 30h"
  - Referência: "campo Ref.; D08 = referência 8"
- **Campos dependentes:**
  - Ao mudar o cargo, as listas de referência e de carga de origem são refeitas.
  - Ao mudar a carga de origem, a lista de carga atual é refeita.
  - Se o valor escolhido antes ficar inválido, o campo volta para a primeira opção válida.
  - O campo "carga atual" fica desabilitado quando só há uma opção.
  - Para aposentado, os campos "auxílios" e "carga atual" ficam ocultos.
- **Cálculo:** é refeito a cada alteração, sem botão obrigatório.
  - Com erros de `validarEntrada`, cada mensagem aparece abaixo do seu campo, e o resultado mostra "Preencha os campos destacados".
- **Resultado:**
  - Um seletor de duas opções: "Piso na referência 1" e "Piso na referência 3".
  - Uma tabela com as colunas "Hoje", "Com o piso" e "Diferença", e as linhas: vencimento, dif. ampliação (só se ≠ 0), triênio, AQ, auxílios, bruto, previdência, IR (estimado), líquido (estimado).
  - Um destaque com a diferença mensal bruta e líquida.
  - Se a diferença bruta for ≤ 0, mostrar: "Nesta hipótese, o piso não aumenta seu vencimento."
- **Bloco "Como foi calculado":** mostra a fórmula com os números do usuário. Exemplo: `R$ 5.130,63 × 0,45 (18h/40h) × 1,12⁷ = R$ 5.103,98`.
  - Inclui a nota sobre o 22h: "A tabela estadual trata o Docente II de 22h como 20h (metade do 40h). Aqui usamos a proporção real das horas (55%), que é o mínimo previsto na Lei 11.738/2008, art. 2º, §3º."
- **Rodapé:**
  - lista de fontes com links (`PARAMETROS.fontes`);
  - "Valores de referência: 2026";
  - o aviso obrigatório;
  - "Nenhum dado digitado sai do seu aparelho.";
  - "IR estimado pela tabela oficial; pode diferir do contracheque. Não considera dependentes nem isenções por idade ou doença."

- [ ] **Passo 1: Criar `index.html`, `estilo.css` e `src/app.js`** conforme os requisitos. `app.js` só lê o DOM, converte com `lerReais`/`lerPercentual`, chama `validarEntrada`/`compararCenarios` e escreve o resultado. Não deve haver regra de cálculo em `app.js`.

- [ ] **Passo 2: Rodar `npm test`** — esperado: continua PASSANDO.

- [ ] **Passo 3: Verificação manual no navegador**

  - Rodar `python -m http.server 8000` na raiz do projeto e abrir `http://localhost:8000`.
  - Digitar o caso de referência:
    - ativo antes de 2013, Docente I, 18h → 30h, ref. 8;
    - vencimento "3.122,73", triênio "40", AQ "649,99", auxílios "774,00".
  - Esperado:
    - coluna "Hoje" com previdência ≈ R$ 1.111,10;
    - "Piso na referência 1" com vencimento + dif ≈ R$ 8.506,63;
    - "Piso na referência 3" ≈ R$ 6.781,43;
    - nenhum "NaN" ao apagar campos;
    - ao trocar para Docente II, a referência 1 passa a aparecer e a carga atual fica desabilitada;
    - sem rolagem horizontal com 360px de largura (modo dispositivo do navegador).
  - O console do navegador não deve mostrar erros.

- [ ] **Passo 4: Commit** — `"Página: formulário, resultado e explicação do cálculo"`

---

### Tarefa 6: README e publicação no GitHub Pages

**Arquivos:**
- Criar: `README.md`

- [ ] **Passo 1: Escrever o `README.md`** (pt-BR), com:
  - o que a página faz;
  - a base legal;
  - como rodar os testes (`npm test`) e a página local;
  - como atualizar os valores a cada ano: só `src/parametros.js`, revisando os testes que usam o piso.
- [ ] **Passo 2: Commit** — `"README"`
- [ ] **Passo 3: Criar o repositório no GitHub.** O `gh` não está instalado. O autor cria pelo site o repositório público vazio `calculadora-piso-rj`, sem README, e informa o usuário do GitHub. Depois:
  - `git remote add origin https://github.com/<usuario>/calculadora-piso-rj.git`
  - `git push -u origin main`

  O Git pode abrir o navegador para login, e quem faz o login é o autor.
- [ ] **Passo 4: Ativar o Pages.** O autor faz isso no site: Settings → Pages → Source: "Deploy from a branch", branch `main`, pasta `/ (root)`.
- [ ] **Passo 5: Verificar o site publicado.** Abrir `https://<usuario>.github.io/calculadora-piso-rj/`. Esperado: o caso de referência dá os mesmos números da Tarefa 5, e os módulos carregam sem erro 404 (os caminhos em `index.html` devem ser relativos, como `./src/app.js`).
