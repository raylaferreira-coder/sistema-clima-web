# sistema-clima-web

Interface web em React para o Sistema Clima. Consome a [sistema-clima-api](https://github.com/raylaferreira-coder/sistema-clima-api) para gerenciar regiões hierárquicas, registrar medições meteorológicas, realizar consultas por período e localidade e acompanhar a auditoria de alterações.

> **Projeto acadêmico.** Desenvolvido na disciplina de Programação em Ambiente Visual (PAV), do curso superior de Tecnologia da Informação e Comunicação da FAETERJ, campus Petrópolis (4º período, 2026.2). Tem fins educacionais e não é um sistema para uso em produção. As credenciais deste repositório são apenas de demonstração, para uso em ambiente local.

> **Em refatoração.** Este front-end foi escrito de forma rápida para cumprir o prazo de entrega e será refatorado para ficar mais reutilizável, legível e eficiente. Veja a seção [Evolução e refatoração planejada](#evolução-e-refatoração-planejada).

## Tecnologias

- React e JavaScript (JSX)
- Vite
- ESLint

## Funcionalidades

- Cadastro, edição e exclusão de regiões hierárquicas (estado, cidade e região pai), com mensagens amigáveis para os erros retornados pela API
- Registro e pesquisa de dados meteorológicos por período e localidade
- Edição e exclusão de medições dentro da janela de 24 horas, e solicitação de mudança com justificativa depois desse prazo
- Controle de acesso por perfil (administrador e operador)

As regras de negócio completas estão descritas no repositório da API.

## Evolução e refatoração planejada

Este front-end foi construído com prioridade na **entrega**: o objetivo era ter um fluxo completo funcionando de ponta a ponta com a API dentro do prazo da disciplina. Foi uma decisão consciente de priorizar o funcionamento, e o resultado é um código que ainda não aplica todas as boas práticas. Hoje, algumas páginas concentram interface, estado e chamadas à API em um único arquivo `.jsx` com cerca de 250 linhas.

Em vez de recomeçar do zero, a proposta é **evoluir o código existente de forma incremental, preservando o comportamento atual**. Na prática profissional, é comum herdar e melhorar bases de código já em uso, e esta refatoração faz parte desse aprendizado.

Os próximos passos planejados são:

- **Componentização e reuso:** dividir as páginas grandes em componentes pequenos e focados, e extrair elementos repetidos, como formulários, tabelas, botões e modais, em componentes genéricos e configuráveis.
- **Separação de responsabilidades:** manter as páginas focadas na apresentação e concentrar a lógica de estado e as chamadas à API em hooks personalizados e serviços.
- **Eficiência:** reduzir renderizações desnecessárias e carregar as telas sob demanda, para a aplicação responder mais rápido.
- **Padronização:** uniformizar nomes, estrutura de pastas e estilos.
- **Tratamento de erros centralizado:** um único ponto para interpretar e exibir as respostas de erro da API.
- **Qualidade:** aplicar as regras do ESLint em todo o projeto e incluir testes automatizados nos fluxos principais.

## Estrutura do projeto

```
sistema-clima-web/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── router/
│   ├── services/
│   ├── styles/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── eslint.config.js
├── index.html
├── nginx.conf
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

- `pages`: telas da aplicação
- `components`: elementos de interface
- `context`: estado compartilhado entre telas
- `router`: definição das rotas
- `services`: comunicação com a API
- `styles`: estilos globais e por tela

## Pré-requisitos

- [Node.js](https://nodejs.org/) v24 (desenvolvido com a v24.18.0)
- A [sistema-clima-api](https://github.com/raylaferreira-coder/sistema-clima-api) rodando em `http://localhost:5000`

## Rodando na máquina

1. Clone o repositório e entre na pasta:

```bash
git clone https://github.com/raylaferreira-coder/sistema-clima-web.git
cd sistema-clima-web
```

2. Instale as dependências:

```bash
npm install
```

3. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

O terminal mostra o endereço da aplicação, normalmente `http://localhost:5173`.

Para gerar a versão de produção, use `npm run build`.

## Acesso de demonstração

Usuário administrador criado pelo banco de exemplo da API, apenas para testes locais:

- **E-mail:** admin@clima.com
- **Senha:** [coloque aqui a senha de teste]

Ao entrar como administrador, crie o seu próprio usuário. Não reutilize essas credenciais em nenhum outro sistema.

## Autora

Rayla Martins Ferreira, [GitHub](https://github.com/raylaferreira-coder)