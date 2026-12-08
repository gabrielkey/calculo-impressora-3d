# Quanto custa essa peça

Calculadora do custo e do preço de venda de peças impressas em 3D: filamento, energia, depreciação da máquina, falha, embalagem, outros custos, margem e imposto.

O imposto (padrão 6%) incide sobre o preço de venda inteiro, como no Simples Nacional:
`preço = custo × (1 + markup) ÷ (1 − imposto)`. Assim, depois de pagar o imposto, o lucro do markup fica intacto.

Feita com **Tailwind CSS v4** e **JavaScript puro** (módulos ES), empacotados pelo **Vite**.

## Comandos

```bash
npm install       # primeira vez
npm run dev       # servidor local com recarga automática (http://localhost:5173)
npm test          # testes das regras de cálculo e formatação
npm run build     # gera a versão final em dist/
npm run preview   # serve o dist/ localmente
```

## Estrutura

```
index.html                    marcação da página (classes do Tailwind)
src/
├── main.js                   ponto de entrada: liga os componentes e as ações
├── styles/main.css           tokens (cores, fontes, raios) e componentes (.card, .btn, .chip…)
├── config/constants.js       valores padrão, margens com chip próprio, itens de custo e cores
├── core/pricing.js           fórmula do custo e do preço (pura, sem DOM)
├── utils/number.js           ler e formatar números, horas e moeda (pt-BR)
├── utils/date.js             datas por extenso e ISO com fuso local
├── utils/download.js         baixar um objeto como arquivo .json
├── utils/file.js             ler arquivo como base64
├── services/settingsStorage.js  salvar/ler os valores fixos no localStorage
├── services/quoteExport.js   monta o JSON exportado do orçamento
├── services/printReader.js   leitura do print do Maker World via API
└── ui/                       componentes da tela
    ├── dom.js                helpers de DOM
    ├── jobForm.js            campos da impressão atual
    ├── presetPicker.js       grupo de chips com opção de valor livre
    ├── settingsForm.js       campos de "Meus valores fixos"
    ├── resultView.js         preço final, barra, tabela e cabeçalho do PDF
    └── status.js             mensagens curtas de status/erro
tests/                        testes (Vitest)
```

## Onde mexer

| Quero mudar…                         | Arquivo                                  |
| ------------------------------------ | ---------------------------------------- |
| Valores padrão (rolo, kWh, imposto…) | `src/config/constants.js`                |
| Cores, fontes e arredondamentos      | `src/styles/main.css` (bloco `@theme`)   |
| Aparência de botões, campos, cartões | `src/styles/main.css` (`@layer components`) |
| Fórmula do preço                     | `src/core/pricing.js` (+ `tests/pricing.test.js`) |
| Textos e layout                      | `index.html` e `src/ui/resultView.js`    |

## Deploy

**GitHub Pages (atual):** cada push na `main` roda o workflow `.github/workflows/deploy.yml`, que instala as dependências, roda os testes, gera o `dist/` e publica. Se algum teste falhar, o site não é atualizado. O andamento fica na aba *Actions* do repositório.

O `vite.config.js` usa `base: "./"` (caminhos relativos), então o mesmo build funciona em `usuario.github.io/repositorio/` e na raiz de qualquer domínio.

**Netlify (alternativa):** o `netlify.toml` já está configurado; basta apontar para o repositório (build `npm run build`, pasta `dist`).

## Observação: "Ler print do Maker World"

Igual ao site original, o botão chama a API da Anthropic **sem chave de API**. Isso só funciona dentro dos artifacts do Claude; em qualquer outro lugar a chamada é recusada e aparece "a leitura da foto precisa de internet, digite os dados na mão". Para fazer funcionar de verdade, o caminho seguro é uma função no servidor (ex.: Netlify Function) que guarda a chave e repassa a imagem. Nunca coloque a chave direto no front-end.
