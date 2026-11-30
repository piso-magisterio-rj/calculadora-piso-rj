# Calculadora do Piso – Magistério Estadual RJ

Página que mostra ao professor da rede estadual do Rio de Janeiro (SEEDUC) quanto ele deveria
receber se o piso nacional do magistério fosse aplicado à carreira. O resultado compara, linha a
linha, o salário de hoje com o salário com o piso, até o líquido.

Tudo é calculado no navegador. Nenhum dado digitado sai do aparelho.

## Base legal

- **STF, Temas 1218 e 1324** (julgamento de 26/11/2026): o piso atualizado pelas portarias do MEC é
  obrigatório para o vencimento inicial; os reflexos na carreira seguem a lei local.
- **Leis RJ 5.539/2009 e 6.834/2014:** a carreira tem interstício de 12% entre referências.
- **Lei 11.738/2008, art. 2º, §3º:** jornadas diferentes de 40h recebem, no mínimo, o piso proporcional.

A página oferece duas hipóteses: piso aplicado na **referência 1** ou na **referência 3**.

É uma estimativa baseada na interpretação dessas leis, não um parecer jurídico.

## Como rodar

```bash
npm test                    # testes das regras de cálculo (Node 22+)
python -m http.server 8000  # depois abra http://localhost:8000
```

A página precisa ser servida por HTTP (abrir o `index.html` direto no navegador não carrega os módulos).

## Atualização anual

Todos os valores legais ficam em [`src/parametros.js`](src/parametros.js), com a fonte de cada um:
piso do ano (portaria do MEC), teto do INSS, alíquota da previdência e tabela do IR.

Ao trocar o piso, atualize também os valores esperados nos testes que usam o caso de referência
(`tests/carreira.test.js` e `tests/folha.test.js`) e rode `npm test`.

## Organização

| Arquivo | Papel |
|---|---|
| `src/parametros.js` | Valores legais do ano |
| `src/formato.js` | Leitura e formatação de valores em reais |
| `src/carreira.js` | Cargos, referências, piso proporcional, ampliação 18h → 30h |
| `src/descontos.js` | Previdência por situação e IRRF |
| `src/folha.js` | Monta a folha e compara hoje × com o piso |
| `src/app.js` | Liga o formulário às funções (sem regra de cálculo) |
| `docs/superpowers/` | Design e plano de implementação |

## Fora desta versão

Atrasados, leitura automática do PDF do contracheque, Gratificação de Ampliação de Jornada (GAJ),
outras ampliações além de 18h → 30h, dependentes e isenções de IR por idade ou doença.
