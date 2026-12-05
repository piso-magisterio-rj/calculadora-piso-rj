# Calculadora do Piso – Magistério Estadual RJ — Design

Data: 30/11/2026

## Intenção e porquê

Professores da rede estadual do Rio de Janeiro (SEEDUC) querem saber quanto deveriam
receber se o piso nacional do magistério fosse aplicado à carreira, depois do julgamento
conjunto dos Temas 1218 e 1324 pelo STF (26/11/2026). O autor é professor da rede nessa
situação e quer calcular os próprios vencimentos e ajudar os colegas a calcular os deles,
compartilhando um link (ex.: grupos de WhatsApp).

Base jurídica que justifica a conta:
- **STF, Temas 1218/1324:** estados devem observar o piso atualizado pelas portarias anuais do
  MEC; o piso vale para o vencimento inicial; os reflexos nos demais níveis dependem da lei local.
- **RJ já tem a lei local de reflexos:** Lei 5.539/2009 e Lei 6.834/2014 escalonam a carreira com
  interstício de 12% entre referências. Há decisões do TJRJ reconhecendo o piso a partir do nível 1
  da carreira com efeito cascata.
- **Lei 11.738/2008, art. 2º, §3º:** vencimentos das jornadas diferentes de 40h são, no mínimo,
  proporcionais ao piso.

## Objetivos

1. O professor informa sua situação funcional e vê, lado a lado, o salário **atual** e o salário
   **com o piso aplicado**, e a **diferença mensal** (bruta e líquida).
2. Duas hipóteses de aplicação do piso, ambas exibidas (ou alternáveis): **piso na referência 1**
   e **piso na referência 3**.
3. Funciona bem no celular e pode ser compartilhado por link.
4. Parâmetros anuais (piso, alíquotas, tabela do IR) atualizáveis em um único lugar.

## Não-objetivos (por agora)

- Cálculo de **atrasados** (diferenças retroativas de 5 anos, correção monetária) — segunda etapa.
- **Leitura automática do PDF** do contracheque — melhoria futura (opção B).
- **Gratificação de Ampliação de Jornada (GAJ, código 2000)** — opcional, nem todos recebem;
  incorporar depois se for o caso. Fica fora do cálculo.
- Outras redes (municípios, outros estados).
- Cadastro, login, banco de dados.

## Anti-objetivos (seria fracasso mesmo funcionando)

- Coletar, enviar ou guardar dados de qualquer professor. Nada sai do navegador; sem analytics
  que capture os valores digitados.
- Apresentar o resultado como parecer jurídico ou valor garantido. A página deve deixar claro que
  é uma estimativa baseada na interpretação das leis citadas.
- Fórmula escondida: o professor precisa conseguir conferir cada linha da conta.

## Restrições

- Página estática (HTML + CSS + JavaScript puro), sem servidor, sem etapa de build.
- Hospedagem no **GitHub Pages**, repositório no GitHub do autor.
- Interface toda em português do Brasil.
- Valores monetários em R$, formato brasileiro (1.234,56), arredondamento a 2 casas por linha,
  como no contracheque.

## Abordagens consideradas

| Opção | O que é | Prós | Contras |
|---|---|---|---|
| **A. Página única que calcula no navegador** (escolhida) | Formulário + resultado, tudo em JS no cliente | Simples, rápida, zero risco de privacidade, fácil de compartilhar | Professor digita os dados do contracheque |
| B. A + leitura do PDF do contracheque | Upload do PDF do SOURJ, parse no navegador | Mais cômodo | Frágil a mudanças de layout do PDF; pode vir depois em cima de A |
| C. Sistema com cadastro e banco | Login, histórico, base para atrasados | Histórico salvo | Responsabilidade de guardar dados salariais e custo de servidor sem necessidade |

O autor escolheu **A**, publicada no **GitHub Pages**.

## Regras de cálculo

### Parâmetros (arquivo único de configuração)

- `PISO_40H` = **R$ 5.130,63** (Portaria MEC nº 82, de 29/01/2026, vigência 01/01/2026).
- `INTERSTICIO` = 1,12.
- `ALIQ_PREVIDENCIA` = 14% (Rioprevidência, conferido no contracheque).
- Tabela progressiva do IRPF mensal vigente em 2026 (ver "Pontos a validar").
- Data/fonte de cada parâmetro, exibida no rodapé da página.

### Estrutura da carreira (Lei 6.834/2014, Anexo I)

A tabela estadual é uma escala única: Docente II 22h, ref. 1 = base; cada referência é a anterior
× 1,12. Os demais cargos são a mesma escala × fator de carga. Referências de 1 a 9.

| Cargo | Referências | Cargas possíveis |
|---|---|---|
| Professor Docente I | 3 a 9 | 18h (cargo de origem antigo; quem era 16h foi migrado para 18h pelo Estado), 30h, 40h (Ex-FAEP) |
| Professor Docente II | 1 a 9 | 22h, 40h (Ex-FAEP) |
| Supervisor Escolar / Orientador Educacional / Inspetor Escolar | 3 a 9 | 25h |

O contracheque mostra a referência como "D08"; o número é a referência (8).

### Vencimento com o piso

Fator de carga `f = carga_de_origem / 40` (proporção real das horas, conforme Lei 11.738, art. 2º, §3º;
ex.: 16h = 0,40; 18h = 0,45; 22h = 0,55; 25h = 0,625; 30h = 0,75).

- **Hipótese "piso na ref. 1":** `venc_piso(ref) = PISO_40H × f × 1,12^(ref − 1)`
- **Hipótese "piso na ref. 3":** `venc_piso(ref) = PISO_40H × f × 1,12^(ref − 3)`
  (para ref. 1 e 2 do Docente II, nesta hipótese, o valor é o piso proporcional, sem redução: `max(ref − 3, 0)`).

Nota exibida ao usuário: a tabela estadual trata o Docente II 22h como 20h (metade do 40h); o app usa
a proporção real (55%), que é o mínimo legal; essa diferença pode ser discutida.

### Ampliação de jornada ("Dif. Magistério 18h p/ 30h", código 0217)

Na primeira versão, a **única** ampliação oferecida é **Docente I 18h → 30h**, a única confirmada pelo
autor como paga pela rubrica 0217. Para os demais cargos e cargas, carga atual = carga de origem (campo
desabilitado). Outras combinações entram depois, à medida que forem confirmadas (há ampliações pagas pela
GAJ, que está fora do cálculo, e incluí-las aqui inflaria o resultado).

Fórmula, quando a carga atual é maior que a de origem (ex.: "Docente I – 30 horas ex 18 horas"):
`dif = vencimento × (carga_atual / carga_de_origem − 1)`.
Conferido no contracheque: 3.122,73 × (30/18 − 1) = 2.081,82 (contracheque: 2.081,86; diferença de
centavos por arredondamento do estado — aceitar tolerância de R$ 0,10 nos testes).

### Composição do bruto (as duas colunas, atual e com piso, usam as mesmas regras)

| Linha | Regra |
|---|---|
| Vencimento | atual: digitado pelo usuário; com piso: fórmula acima |
| Dif. ampliação de jornada | regra acima (só se carga atual > carga de origem) |
| Triênio | `% triênio × (vencimento + dif)`; % digitado pelo usuário (ex.: 40%) |
| Adicional de Qualificação | valor fixo digitado (não muda com o piso) |
| Auxílios transporte/alimentação | opcionais, digitados, iguais nas duas colunas (indenizatórios) |

### Descontos

- **Base previdenciária** = vencimento + dif + triênio + AQ. Auxílios fora da base.
- **Previdência** depende do campo "Situação" (decidido pelo autor):

  | Situação | Regra |
  |---|---|
  | Ativo, ingresso antes da previdência complementar (RJPREV, 2013), sem adesão | 14% × base inteira. Conferido: 14% × 7.936,42 = 1.111,10 |
  | Ativo, ingresso depois da RJPREV (ou que aderiu a ela) | 14% × min(base, teto do RGPS) |
  | Aposentado com paridade | 14% × (base − limite de isenção), se positivo |

  Teto do RGPS de 2026, data de corte da RJPREV e limite de isenção dos aposentados no RJ ficam em
  `parametros.js`, com fonte, e devem ser confirmados pelo construtor (Rioprevidência / Lei 6.243/2012).
  Aposentados: sem auxílios e sem ampliação de jornada no formulário.
- **IR** = tabela progressiva sobre (vencimento + dif + triênio + AQ − previdência), sem dependentes
  na primeira versão (campo de dependentes opcional fica a critério do construtor).
- **Líquido** = bruto − previdência − IR.

### Saída

- Duas colunas (atual × com piso) linha a linha, mais a diferença mensal bruta e líquida.
- Seletor ou abas para as hipóteses "piso na ref. 1" e "piso na ref. 3".
- Seção "Como foi calculado" mostrando a fórmula com os números do usuário.
- Rodapé: fontes (STF Temas 1218/1324, Leis 5.539/2009, 6.834/2014, 11.738/2008, Portaria MEC 82/2026),
  data dos parâmetros e aviso de que não é parecer jurídico.

### Entradas do formulário

0. Situação (ativo antes da RJPREV / ativo depois da RJPREV / aposentado com paridade)
1. Cargo (lista da tabela acima)
2. Carga horária de origem
3. Carga horária atual (só editável para Docente I 18h → 30h; nos demais casos = origem)
4. Referência (limitada pelo cargo)
5. Vencimento atual (linha "0001 – VENCIMENTO" do contracheque)
6. % de triênio (linha "0100 – TRIENIO")
7. Adicional de Qualificação (R$, opcional)
8. Auxílios (R$, opcional)

Com dica visual de onde achar cada valor no contracheque.

## Caso de teste de referência (contracheque real, 11/2026, dados pessoais omitidos)

Docente I, origem 18h, atual 30h, ref. 8, triênio 40%, AQ 649,99, auxílios 324,90 + 449,10.

- **Atual:** vencimento 3.122,73; dif 2.081,82–2.081,86; triênio 2.081,84; AQ 649,99;
  base previdência 7.936,42; previdência 1.111,10; base IR 6.825,32 (sem GAJ).
- **Piso na ref. 1:** vencimento 18h = 5.130,63 × 0,45 × 1,12⁷ ≈ 5.103,98; + dif ≈ 3.402,65 →
  base 30h ≈ 8.506,63.
- **Piso na ref. 3:** 5.130,63 × 0,45 × 1,12⁵ ≈ 4.068,86; + dif ≈ 2.712,57 → base 30h ≈ 6.781,43.

## Pontos a validar pelo construtor

- **IR:** o contracheque de 11/2026 mostra IR de R$ 1.571,54 sobre base de R$ 7.563,64 (que inclui a GAJ).
  Confirmar a tabela do IRPF vigente em 2026 (incluindo o redutor da Lei 15.270/2025) no site da
  Receita Federal e reproduzir esse valor. Se não bater, rotular o IR e o líquido como "estimados".
- Confirmar o valor do piso direto no DOU (há fontes citando R$ 5.130,62 e "Portaria 83").

## Decidido pelo autor

- Escopo da primeira etapa: salário mensal hoje e diferença; atrasados depois.
- Duas hipóteses: piso na referência 1 e na referência 3.
- GAJ fora por agora.
- Opção A, publicada no GitHub Pages.
- Previdência com três situações (ativo antes da RJPREV, ativo depois, aposentado com paridade).
- Ampliação de jornada só 18h → 30h na primeira versão.

## Escolhas minhas (corrigíveis)

- Fator de carga = proporção real das horas (Lei 11.738, art. 2º, §3º), com nota sobre o 22h.
- Fórmula em vez de tabelas estaduais embutidas; o vencimento atual vem do contracheque.
- Previdência e IR incluídos para mostrar o líquido.
- Nenhuma coleta de dados; aviso de "não é parecer jurídico".
- IR sem as regras especiais de aposentado com 65+ anos e de moléstia grave na primeira versão; a
  página avisa que, nesses casos, o líquido pode ser maior.

## Deixado ao construtor

Layout visual, nome do repositório, organização dos arquivos (sugestão: `index.html`, `estilo.css`,
`calculo.js` puro e testável, `parametros.js`), testes automatizados das funções de cálculo (Node está
instalado), passo a passo de publicação no GitHub Pages.
