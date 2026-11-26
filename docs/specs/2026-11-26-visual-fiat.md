# Spec: novo visual Fiat (fiel às referências de 26/11/2026)

Status: **aprovada em 26/11/2026** (publicar primeiro em prévia)

## Objetivo

Deixar o site o mais próximo possível das 5 imagens enviadas pelo cliente,
mantendo a captura de contatos funcionando.

## Referências

Zip `WhatsApp Unknown 2026-11-26 at 11.46.52.zip` (1536x1024 cada):

| Ref | Arquivo (sufixo) | Conteúdo |
|---|---|---|
| R1 | `11.46.44.jpeg` | Topo: cabeçalho, hero com Strada Ranch, início dos modelos |
| R2 | `11.46.44 (1).jpeg` | Simulador "Simule sua carta de crédito" |
| R3 | `11.46.44 (2).jpeg` | "Como funciona o consórcio" |
| R4 | `11.46.45.jpeg` | "Clientes do Grupo WR" |
| R5 | `11.46.45 (1).jpeg` | "Escolha o Fiat que você quer simular" |

## Identidade

- Fundo escuro (grafite quase preto) no cabeçalho, hero e simulador.
- Fundo creme claro (`#faf5ef` aproximado) em modelos, como funciona e clientes.
- Vermelho Fiat (`#d50a14` aproximado), texto escuro `#1a1a1a`.
- Motivo das três faixas inclinadas `///`, feito em CSS/SVG.
- Cantos pouco arredondados (botões ~8px, não pílula).
- Fonte próxima à das referências, peso 700/800 nos títulos.
- Marca no topo: `Grupo WR | FIAT Consórcios`.

## Ordem da página

1. Cabeçalho: Início, Consórcios (menu: Automóvel, Imóvel, Moto, Pesado),
   Modelos, Vantagens, Sobre o Grupo WR, botão WhatsApp. No celular, menu sanduíche.
2. Hero (R1): "Planeje a compra do seu próximo Fiat",
   "Compare opções de crédito e parcelas com o Grupo WR.",
   botões "Simular meu Fiat" e "Ver modelos".
3. Modelos (R5/R1): Strada, Pulse, Mobi, botão "Simular <modelo>".
4. Simulador (R2): abas Automóvel, Imóvel, Moto, Pesado; lista "Valor da carta";
   lista "Prazo do plano"; botão "Simular agora".
5. Como funciona (R3): banner, 3 passos, aviso de sorteio ou lance.
6. Clientes (R4): 3 espaços "Foto do cliente" + "Nome • Cidade • Modelo" e a nota
   "Espaço para fotos e depoimentos autorizados."
7. Extras mantidos, redesenhados no estilo claro: Vantagens (condições),
   Sobre o Grupo WR (números), Marcas parceiras, Dúvidas, formulário final, rodapé.
8. Mantidos: pop-up de revendedor autorizado e botão flutuante do WhatsApp.

## Requisitos de comportamento

- "Simular <modelo>" leva ao simulador com Automóvel marcado e guarda o modelo.
- "Simular agora" só funciona com valor e prazo escolhidos; senão mostra aviso.
  Em Imóvel e Moto não há tabela oficial, então só o valor é exigido e o prazo
  aparece como "A combinar com o consultor".
- Depois de simular: mostra a parcela e pede nome + WhatsApp.
- O envio usa `/api/lead` e a mensagem no WhatsApp inclui tipo, modelo (se houver),
  crédito, prazo, parcela e origem.
- Se o envio ao WhatsApp falhar, o visitante não pode ficar sem saída: mostrar
  botão para abrir a conversa com a mensagem pronta.
- Parcelas de Automóvel e Pesado vêm **exatamente** da tabela oficial (anexo),
  não de fator calculado. Automóvel de R$ 200 mil a R$ 240 mil só tem 100x.
- Imóvel e Moto não têm tabela oficial: mostrar **"Parcela sob consulta"** e
  capturar o contato. As parcelas estimadas atuais deixam de ser exibidas.

## Imagens

Recortadas das referências para `public/fiat/` (hero, 3 modelos, banner, chave).
Sem texto da interface dentro do recorte. Trocáveis por originais depois.

## Fora de escopo

- Fotos e depoimentos reais de clientes (aguardando o cliente).
- Tabelas oficiais de Imóvel e Moto.
- Páginas novas, login, banco de dados.

## Conteúdo removido

- Os 6 depoimentos atuais: são fictícios (escritos como exemplo).
- Formulário curto dentro do hero (a captura passa para o simulador e o final).

## Critérios de aceite

1. Em 1536px de largura, hero, simulador, modelos, como funciona e clientes são
   visualmente equivalentes às referências (comparação lado a lado).
2. Sem rolagem horizontal nem sobreposição em 375, 768, 1024, 1280 e 1536px.
3. Testes automatizados cobrem: tabela de parcelas, fluxo do simulador,
   validação e mensagem do `/api/lead`, e um E2E do caminho modelo → simular → contato.
4. `npm test`, `npm run lint` e `npm run build` passam.
5. Nenhum segredo no repositório.

## Publicação

Trabalho na branch `visual-fiat`, conferência em link de prévia e só depois
merge na `main`.

## Riscos e pendências

- Tabela: R$ 55.000 em 100x está como **550,42**; o padrão indica 500,42. Até o
  cliente confirmar, vale o que está escrito na tabela.
- Fotos recortadas (1536px de origem) perdem nitidez em telas grandes.
- As imagens parecem geradas por IA e mostram a marca Fiat; o cliente deve
  confirmar que pode usá-las como revendedor.
- WhatsApp em produção depende das 3 variáveis na Vercel. Confirmar antes de publicar.
- O texto do rodapé sobre administradora x representante segue sem confirmação.

## Anexo: tabela oficial Fiat (parcela em R$)

Automóvel (crédito: 100x / 80x)

```
50000: 454.93 / 645.32      110000: 1000.85 / 1419.69
55000: 550.42 / 709.87      120000: 1091.83 / 1548.76
60000: 545.92 / 774.38      130000: 1182.82 / 1677.82
65000: 591.41 / 838.93      140000: 1273.80 / 1806.88
70000: 636.90 / 903.44      150000: 1364.79 / 1935.95
75000: 682.40 / 967.99      160000: 1455.78 / 2065.01
80000: 727.89 / 1032.50     170000: 1546.76 / 2194.07
85000: 773.38 / 1097.06     180000: 1637.75 / 2323.13
90000: 818.87 / 1161.57     200000: 2461.52 / -
100000: 909.86 / 1290.63    210000: 2584.60 / -
220000: 2707.67 / -         230000: 2830.75 / -
240000: 2953.82 / -
```

Pesado (crédito: 100x)

```
250000: 3076.90   360000: 4430.74   470000: 5784.57   580000: 7138.41
260000: 3199.98   370000: 4553.81   480000: 5907.65   590000: 7261.48
270000: 3323.05   380000: 4676.89   490000: 6030.72   600000: 7384.56
280000: 3446.13   390000: 4799.96   500000: 6153.80   610000: 7507.64
290000: 3569.20   400000: 4923.04   510000: 6276.88   620000: 7630.71
300000: 3692.28   410000: 5046.12   520000: 6399.95   630000: 7753.79
310000: 3815.36   420000: 5169.19   530000: 6523.03   640000: 7876.86
320000: 3938.43   430000: 5292.27   540000: 6646.10   650000: 7999.94
330000: 4061.51   440000: 5415.34   550000: 6769.18   660000: 8123.02
340000: 4184.58   450000: 5538.42   560000: 6892.26   670000: 8246.09
350000: 4307.66   460000: 5661.50   570000: 7015.33   680000: 8369.17
                                                      690000: 8492.24
```
