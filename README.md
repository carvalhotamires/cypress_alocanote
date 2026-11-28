# 🚀 Alocanote - Automação de Testes E2E com Cypress

Projeto de automação de testes End-to-End (E2E) desenvolvido com **Cypress** para validação dos fluxos críticos de negócio do sistema **Alocanote**, uma aplicação web moderna construída com Expo Web e React Navigation integrada a backend RESTful.

- **Sistema Alvo:** [Alocanote Web](https://alocanote.vercel.app/)
- **Backend API:** [Alocanote Render API](https://alocanote-backend-1.onrender.com)
- **Framework de Testes:** Cypress 13 (Sintaxe nativa Mocha/Chai: `describe`, `context` e `it`)
- **Total de Testes Automatizados:** **15 casos de teste** (`CT01` a `CT15`)

---

## 🎯 Desafio e Requisitos do Projeto

Como um(a) QA autônomo, o sistema alvo escolhido e mapeado para este desafio foi a aplicação **[Alocanote](https://alocanote.vercel.app/)**, com automação das suas principais funcionalidades de ponta a ponta seguindo rigorosamente os critérios abaixo:

- **O Framework:** O projeto foi construído puramente com **Cypress**, utilizando nativamente **Mocha** (`describe`, `context` e `it`) e asserções Chai. Não é utilizado Cucumber/Gherkin.
- **Resiliência:** É estritamente proibido o uso de esperas fixas como `cy.wait(3000)`. Todos os testes utilizam mecanismos de retry nativos do Cypress, interceptação de rede (`cy.intercept()` + `cy.wait('@alias')`), asserções robustas e mapeamento inteligente de elementos (priorizando `data-cy`, placeholders, roles e seletores semânticos).
- **Escopo de Cobertura:** A automação cobre **4 funcionalidades distintas** do sistema (superando o mínimo exigido de 2):
  1. Autenticação e Cadastro de Usuários
  2. Gestão de Reservas e Notebooks (Agendamento, Check-in e Devolução)
  3. Gestão de Usuários / Colaboradores (Painel Master - Busca, Validação e CRUD)
  4. Meu Perfil e Controle de Sessão (Dados da Conta, Validação de Senha e Logout)
- **Volume Mínimo:** São exigidos **5 testes (blocos `it`) por integrante**, totalizando o **desafio de 15 testes** automatizados na aplicação [https://alocanote.vercel.app/](https://alocanote.vercel.app/).

---

## 📋 1. Regras de Negócio Mapeadas

| Identificador | Regra de Negócio | Descrição Detalhada |
| :--- | :--- | :--- |
| **RN01** | **Cadastro e Unicidade de Usuário** | Novos usuários devem fornecer nome, e-mail único, confirmação de e-mail idêntica e senha válida. E-mails já existentes ou campos obrigatórios em branco são sumariamente rejeitados pelo sistema com mensagens de feedback contextual. |
| **RN02** | **Autenticação e Proteção de Rotas** | O acesso ao painel administrativo e de reservas requer autenticação válida (JWT). Rotas restritas não podem ser acessadas por usuários anônimos; caso uma sessão não autenticada tente acessar a aplicação, ela deve ser redirecionada para a tela de Login. |
| **RN03** | **Disponibilidade e Seleção de Notebooks** | Apenas equipamentos com status `DISPONIVEL` podem receber agendamento. A listagem deve refletir em tempo real os notebooks cadastrados na organização para seleção do colaborador. |
| **RN04** | **Ciclo de Vida de Reserva e Check-in** | A criação de uma reserva transiciona o equipamento para o estado `AGENDADO`. Para retirar o notebook e usá-lo efetivamente, o usuário deve realizar o procedimento de **Check-in**, confirmando a retirada na loja ou em outro local (`CHECKED_IN` / `EM_USO`). |
| **RN05** | **Devolução com Evidência e Localização** | A finalização da locação exige comprovação do estado físico do notebook através de captura fotográfica e confirmação do local/endereço de entrega. Ao concluir, o status da reserva torna-se `FINALIZADO` e o notebook retorna ao estado `DISPONIVEL`. |
| **RN06** | **Gestão de Colaboradores (Painel Master)** | Usuários com perfil `ADMINISTRADOR` têm acesso ao Painel Master de colaboradores, podendo listar, filtrar por nome/e-mail, cadastrar novos colaboradores (com validação de campos obrigatórios), alterar cargos/permissões e remover colaboradores da equipe. |
| **RN07** | **Perfil do Usuário, Segurança e Sessão** | O usuário autenticado pode consultar os dados da própria conta em **Meu Perfil**, alterar a senha com validação de confirmação obrigatória e encerrar sua sessão com segurança (**Logout**), sendo redirecionado imediatamente para a tela de Login. |

---

## 🧪 2. Mapeamento dos Casos de Teste (CT01 a CT15)

O projeto contém exatamente **15 casos de testes automatizados**, distribuídos estrategicamente em **3 arquivos de especificação** (`5 testes` por arquivo / integrante):

### Arquivo: `cypress/e2e/autenticacao.cy.js`
| ID | Caso de Teste | Pré-condições / Ações | Resultado Esperado |
| :--- | :--- | :--- | :--- |
| **CT01** | Cadastro de novo usuário com dados válidos | Visita `/`, navega para *Cadastre-se*, preenche formulário com e-mail dinâmico (`Date.now()`) e confirma. | Intercepta `POST **/auth/register` com sucesso (201/200) e não exibe erros. |
| **CT02** | Impedir cadastro com e-mail já existente | Visita `/`, navega para *Cadastre-se*, submete dados usando o e-mail do usuário administrador já cadastrado. | Intercepta `POST **/auth/register` com erro (400/409/422) e exibe `[data-cy="mensagem-erro"]`. |
| **CT03** | Validação de campos obrigatórios vazios no cadastro | Visita `/`, acessa tela de cadastro e clica em cadastrar sem preencher os campos. | Formulário bloqueia envio e exibe alerta visual `[data-cy="mensagem-erro"]` orientando o preenchimento. |
| **CT04** | Login com credenciais válidas | Preenche credenciais válidas (`admin@alocanote.com`) na tela de login e submete. | Intercepta `POST **/auth/login` (200) e renderiza com sucesso o `[data-cy="painel-principal"]`. |
| **CT05** | Login com senha inválida | Preenche e-mail cadastrado e senha incorreta (`SenhaErrada@999`) e clica em Entrar. | Intercepta `POST **/auth/login` com falha de credenciais (400/401/403) e exibe `[data-cy="mensagem-erro"]`. |

### Arquivo: `cypress/e2e/reservas.cy.js`
| ID | Caso de Teste | Pré-condições / Ações | Resultado Esperado |
| :--- | :--- | :--- | :--- |
| **CT06** | Bloqueio de acesso sem autenticação à área restrita | Limpa `localStorage` e cookies da sessão, visita `/` diretamente. | Garante que o usuário permanece na tela de login (`[data-cy="btn-entrar"]`) e `[data-cy="painel-principal"]` não existe no DOM. |
| **CT07** | Listagem de notebooks disponíveis para locação | Realiza login via `cy.login()`, clica na opção *Notebooks* no menu do painel. | Intercepta `GET **/notebooks` com status 200 e valida presença de ao menos um elemento `[data-cy="card-notebook"]`. |
| **CT08** | Realizar a reserva de um notebook disponível | Acessa catálogo de notebooks, clica em `[data-cy="btn-reservar"]` no card disponível, informa justificativa e confirma na tela `NovaReserva`. | Intercepta `POST **/reservations` com status de criação (200/201). |
| **CT09** | Realizar check-in de reserva em Minhas Reservas | Realiza login, acessa aba *Minhas Reservas*, clica em `[data-cy="btn-checkin"]` e confirma a retirada no modal. | Intercepta `PATCH **/reservations/*/check-in` (200/204) e valida exibição atualizada de `[data-cy="status-reserva"]`. |
| **CT10** | Realizar devolução de notebook em Minhas Reservas | Acessa *Minhas Reservas*, clica em `[data-cy="btn-devolver"]`, valida captura de evidência fotográfica, confirma local e conclui a devolução. | Intercepta `PATCH **/reservations/*/finish` (200/204) e valida alteração do status para finalizado em `[data-cy="status-reserva"]`. |

### Arquivo: `cypress/e2e/perfil_usuarios.cy.js`
| ID | Caso de Teste | Pré-condições / Ações | Resultado Esperado |
| :--- | :--- | :--- | :--- |
| **CT11** | Listagem e busca de colaboradores na Gestão de Usuários | Realiza login via `cy.login()`, acessa *Gestão de Usuários*, pesquisa por um e-mail existente e depois por um termo inexistente. | Intercepta `GET **/users` (200), exibe o colaborador encontrado e mostra `"Nenhum colaborador encontrado."` na busca sem correspondência. |
| **CT12** | Validar campos obrigatórios ao cadastrar novo colaborador | Acessa *Gestão de Usuários*, abre o modal *Novo Colaborador* e clica em *Cadastrar Colaborador* sem preencher os campos. | Bloqueia envio e exibe o alerta `[role="alert"]` orientando o preenchimento de nome, e-mail e senha. |
| **CT13** | Cadastro, alteração de cargo e exclusão de colaborador (CRUD) | Cria um colaborador com e-mail dinâmico (`Date.now()`), filtra na lista, altera o cargo para *Conferente* e remove o colaborador ao final. | Intercepta `POST **/users` (200/201), `PUT **/users/*` (200/204) e `DELETE **/users/*` (200/204), validando os banners de sucesso e mantendo a base limpa. |
| **CT14** | Visualização de dados do perfil e validação de senhas divergentes | Acessa *Meu Perfil*, valida exibição dos dados da conta, abre *Alterar Senha* e submete nova senha divergente da confirmação. | Intercepta `GET **/users/me` (200), confirma e-mail e cargo exibidos e valida o alerta `[role="alert"]` informando que a confirmação da senha não confere. |
| **CT15** | Encerramento de sessão (Logout) e redirecionamento para Login | Acessa *Meu Perfil*, clica em *Sair da Conta* e confirma no modal *Encerrar Sessão* (`Sim, Sair`). | Encerra a sessão, exibe a tela de Login (`[data-cy="btn-entrar"]`) e garante que `[data-cy="painel-principal"]` não existe mais no DOM. |

---

## 🛡️ 3. Boas Práticas e Padrões de Resiliência

1. **Mapeamento Inteligente de Elementos (`data-cy` e Semântica):**
   - Os elementos críticos utilizam seletores dedicados `data-cy` (`input-nome`, `input-email`, `input-senha`, `btn-entrar`, `btn-cadastrar`, `painel-principal`, `card-notebook`, `btn-reservar`, `minhas-reservas`, `btn-checkin`, `btn-devolver`, `status-reserva`, `mensagem-erro`), complementados por atributos semânticos (`[role="alert"]` e placeholders específicos), isolando os testes de alterações de CSS/layout.
2. **Zero Esperas Fixas (`cy.wait(ms)` Proibido):**
   - Nenhuma espera estática por milissegundos foi utilizada no código.
   - Todo o sincronismo é governado por `cy.intercept()` atrelado a aliases (`cy.wait('@alias')`) com validação explícita de `response.statusCode`, garantindo sincronização precisa com a latência de rede real.
3. **Resiliência a React Navigation e Expo Web:**
   - Em aplicações React Navigation Web, telas anteriores permanecem montadas em pilha no DOM. Os testes utilizam seletores contextuais (`.first()`, `.last()` e regex exata) para garantir interação exclusiva com a tela visível no topo da pilha.
   - Mock transparente de captura de imagem (`Blob`/`File` real) para permitir que fluxos que utilizam a câmera nativa/input de arquivos do Expo funcionem perfeitamente em navegadores headless sem depender de webcam física.
4. **Comandos Customizados, Massa Isolada e Idempotência:**
   - Comando `cy.login(email, senha)` centralizado em `cypress/support/commands.js`.
   - Massa de dados isolada em fixtures (`cypress/fixtures/usuarios.json`), com e-mails dinâmicos e limpeza automática no CRUD (`CT13`), garantindo execução repetível e sem efeitos colaterais.

---

## 📁 4. Estrutura do Projeto

```text
cypress_alocanote/
├── cypress/
│   ├── e2e/
│   │   ├── autenticacao.cy.js    # 5 testes de autenticação e cadastro (CT01 a CT05)
│   │   ├── reservas.cy.js        # 5 testes de notebooks, reservas e ciclo de vida (CT06 a CT10)
│   │   └── perfil_usuarios.cy.js # 5 testes de gestão de usuários, perfil e logout (CT11 a CT15)
│   ├── fixtures/
│   │   └── usuarios.json         # Massa de dados de usuários (válido, inválido, não cadastrado)
│   ├── support/
│   │   ├── commands.js           # Comando customizado cy.login()
│   │   └── e2e.js                # Handlers de exceção e mocks web headless
│   ├── screenshots/              # Evidências geradas em caso de falhas
│   └── videos/                   # Gravações em vídeo das execuções headless
├── cypress.config.js             # Configurações do Cypress (baseUrl, timeouts, viewports, video)
├── package.json                  # Dependências e scripts de execução
└── README.md                     # Documentação técnica completa
```

---

## 🛠️ 5. Instruções de Instalação e Execução

### Pré-requisitos
- **Node.js** (versão 18.x ou superior recomendada)
- **NPM** instalado

### Instalação das Dependências
No diretório raiz do projeto, execute:
```bash
npm install
```

### Execução via Interface Gráfica (Modo Interativo)
Para abrir o Cypress Test Runner e acompanhar os testes visualmente em tempo real:
```bash
npm run cy:open
```
*Na tela do Cypress, selecione **E2E Testing**, escolha o navegador desejado (ex: Chrome ou Electron) e clique na spec que deseja executar.*

### Execução em Modo Headless (Linha de Comando / CI)
Para rodar toda a suíte de **15 testes** diretamente no terminal:
```bash
npm run cy:run
```

Para rodar apenas uma spec específica:
```bash
npx cypress run --spec "cypress/e2e/autenticacao.cy.js"
npx cypress run --spec "cypress/e2e/reservas.cy.js"
npx cypress run --spec "cypress/e2e/perfil_usuarios.cy.js"
```

---

## 📊 6. Resultado da Execução Headless

```text
       Spec                                              Tests  Passing  Failing  Pending  Skipped  
  ┌────────────────────────────────────────────────────────────────────────────────────────────────┐
  │ √  autenticacao.cy.js                       00:21        5        5        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ √  perfil_usuarios.cy.js                    01:25        5        5        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ √  reservas.cy.js                           00:57        5        5        -        -        - │
  └────────────────────────────────────────────────────────────────────────────────────────────────┘
    √  All specs passed!                        02:43       15       15        -        -        -  
```
*15 testes executados com 100% de sucesso (15 passing, 0 failing) em modo headless.*
