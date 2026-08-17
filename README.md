# Nexo Estoque

Dashboard operacional para controle de produtos e acompanhamento da saúde do estoque. O projeto reúne indicadores, gráficos, filtros, paginação e operações de cadastro em uma interface compacta e responsiva.

> Projeto front-end desenvolvido com Angular. Os dados são mantidos em memória e restaurados sempre que a página é recarregada.

## Funcionalidades

- Visão consolidada de produtos, unidades disponíveis e valor armazenado;
- Indicador visual da saúde do inventário;
- Gráficos de unidades por categoria e distribuição por status;
- Busca de produtos por nome ou SKU;
- Filtros por categoria e situação do estoque;
- Paginação com 5, 10 ou 20 itens por página;
- Cadastro, edição e exclusão de produtos;
- Normalização e validação de SKU duplicado;
- Validação de preço e quantidade;
- Mensagens de sucesso, confirmação de exclusão e estado sem resultados;
- Layout adaptável para desktop, tablet e telas menores;
- Navegação e formulários preparados para uso por teclado.

## Tecnologias

- Angular 22 com componentes standalone;
- TypeScript em modo estrito;
- Angular Signals para gerenciamento de estado;
- Angular Reactive Forms;
- SCSS;
- Lucide Icons;
- IBM Plex Sans e IBM Plex Mono;
- Vitest, jsdom e cobertura V8.

## Pré-requisitos

Antes de começar, instale:

- Node.js 22.22.3 ou superior;
- npm 10 ou superior;
- Git.

Verifique as versões disponíveis no ambiente:

```bash
node --version
npm --version
git --version
```

## Instalação

Clone o repositório e acesse a pasta do projeto:

```bash
git clone <URL_DO_REPOSITORIO>
cd PainelControle
```

Instale as dependências:

```bash
npm install
```

## Executando localmente

Inicie o servidor de desenvolvimento:

```bash
npm start
```

Acesse [http://localhost:4200](http://localhost:4200) no navegador. Mantenha o terminal aberto durante a execução e pressione `Ctrl + C` para encerrar o servidor.

> Em pastas sincronizadas pelo OneDrive, o Angular pode demorar mais para processar os arquivos. Caso isso aconteça, mova o projeto para uma pasta local não sincronizada.

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm start` | Inicia o servidor local de desenvolvimento |
| `npm run build` | Gera o bundle otimizado de produção |
| `npm run watch` | Compila em modo de desenvolvimento e acompanha alterações |
| `npm test` | Executa os testes em modo interativo |
| `npm test -- --watch=false` | Executa todos os testes uma vez |
| `npm test -- --watch=false --coverage` | Gera o relatório de cobertura |

## Modelo de produto

Cada item do estoque utiliza a seguinte estrutura:

```ts
interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  quantity: number;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
}
```

Os status são apresentados na interface como `Em estoque`, `Estoque baixo` e `Esgotado`.

## Estrutura principal

```text
src/
├── app/
│   ├── app.ts                  # Estado da tela e regras de interação
│   ├── app.html                # Dashboard, tabela e formulários
│   ├── icon.ts                 # Integração dos ícones Lucide
│   ├── product.model.ts        # Tipos e constantes do domínio
│   ├── product.store.ts        # CRUD e estado em memória
│   ├── select.ts               # Componente de seleção customizado
│   ├── app.spec.ts             # Testes de integração da interface
│   └── product.store.spec.ts   # Testes unitários do estoque
├── styles.scss                 # Tokens e sistema visual
└── main.ts                     # Inicialização da aplicação
```

## Testes e qualidade

A suíte atual possui 11 testes automatizados para os principais comportamentos:

- criação, edição e exclusão de produtos;
- normalização e unicidade de SKU;
- busca e paginação;
- estados vazios;
- validações do formulário;
- indicadores e gráficos renderizados.

Resultados da última validação:

| Métrica | Resultado |
| --- | ---: |
| Testes | 11 aprovados |
| Statements | 85,94% |
| Branches | 79,31% |
| Functions | 70,53% |
| Lines | 85,61% |
| Auditoria npm | 0 vulnerabilidades |

## Persistência dos dados

Esta versão é um protótipo exclusivamente front-end. Os 18 produtos iniciais ficam armazenados em memória durante a sessão:

- alterações aparecem imediatamente nos indicadores, gráficos e tabela;
- filtros afetam somente a listagem;
- recarregar a página restaura os dados de demonstração;
- não há backend, autenticação ou armazenamento no navegador.

## Próximas evoluções

- API REST e banco de dados;
- autenticação e perfis de acesso;
- histórico de movimentações;
- gestão de fornecedores;
- definição automática de estoque mínimo;
- exportação de relatórios;
- testes end-to-end.

## Contribuição

Contribuições são bem-vindas. Crie uma branch para a alteração e abra um Pull Request com uma descrição objetiva do que foi implementado.

```bash
git checkout -b feature/minha-melhoria
git commit -m "feat: descreve a melhoria"
git push origin feature/minha-melhoria
```
