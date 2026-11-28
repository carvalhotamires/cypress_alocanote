describe('Suíte de Testes E2E - Gestão de Usuários e Meu Perfil (Alocanote)', () => {
  let usuarios;

  before(() => {
    cy.fixture('usuarios').then((dados) => {
      usuarios = dados;
    });
  });

  beforeEach(() => {
    cy.intercept('GET', '**/users').as('getUsers');
    cy.intercept('POST', '**/users').as('createUser');
    cy.intercept('PUT', '**/users/*').as('updateUser');
    cy.intercept('DELETE', '**/users/*').as('deleteUser');
    cy.intercept('GET', '**/users/me').as('getMyProfile');
  });

  context('Gestão de Usuários (Painel Master)', () => {
    it('CT11: Listagem e busca de colaboradores na Gestão de Usuários', () => {
      cy.login(usuarios.usuarioValido.email, usuarios.usuarioValido.senha);

      // Navega para a tela de Gestão de Usuários pelo painel principal
      cy.contains('Gestão de Usuários').click();

      // Valida o carregamento da lista via API
      cy.wait('@getUsers', { requestTimeout: 60000, responseTimeout: 60000 })
        .its('response.statusCode')
        .should('eq', 200);

      cy.contains('Painel Master de Controle de Colaboradores').should('be.visible');
      cy.contains(usuarios.usuarioValido.email).should('be.visible');

      // Filtra por um colaborador existente
      cy.get('input[placeholder="Buscar por nome ou e-mail..."]')
        .should('be.visible')
        .clear()
        .type(usuarios.usuarioValido.email);
      cy.contains(usuarios.usuarioValido.email).should('be.visible');

      // Filtra por um termo inexistente e valida o estado vazio da busca
      cy.get('input[placeholder="Buscar por nome ou e-mail..."]')
        .clear()
        .type('colaborador_inexistente_qa_99999');
      cy.contains('Nenhum colaborador encontrado.').should('be.visible');
    });

    it('CT12: Validar campos obrigatórios ao cadastrar novo colaborador', () => {
      cy.login(usuarios.usuarioValido.email, usuarios.usuarioValido.senha);

      // Acessa Gestão de Usuários e aguarda a API
      cy.contains('Gestão de Usuários').click();
      cy.wait('@getUsers', { requestTimeout: 60000, responseTimeout: 60000 })
        .its('response.statusCode')
        .should('eq', 200);

      // Abre o modal de cadastro de novo colaborador
      cy.contains('Novo').click();
      cy.contains('Novo Colaborador').should('be.visible');

      // Tenta submeter com todos os campos em branco
      cy.contains('Cadastrar Colaborador').click();

      // Valida o alerta de campos obrigatórios sem enviar requisição
      cy.get('[role="alert"]')
        .should('be.visible')
        .and('contain', 'Preencha nome, e-mail e senha do colaborador.');
    });

    it('CT13: Cadastro, alteração de cargo e exclusão de colaborador (CRUD)', () => {
      const timestamp = Date.now();
      const nomeColab = `Colaborador QA ${timestamp}`;
      const emailColab = `qa_colab_${timestamp}@alocanote.com`;

      cy.login(usuarios.usuarioValido.email, usuarios.usuarioValido.senha);

      // Acessa Gestão de Usuários
      cy.contains('Gestão de Usuários').click();
      cy.wait('@getUsers', { requestTimeout: 60000, responseTimeout: 60000 })
        .its('response.statusCode')
        .should('eq', 200);

      // 1. Cadastra novo colaborador
      cy.contains('Novo').click();
      cy.contains('Novo Colaborador').should('be.visible');

      cy.get('input[placeholder="Ex: João da Silva"]').should('be.visible').type(nomeColab);
      cy.get('input[placeholder="Ex: joao@loja.com"]').should('be.visible').type(emailColab);
      cy.get('input[placeholder="Mínimo de 6 caracteres"]').should('be.visible').type('SenhaQA@2026');
      cy.get('input[placeholder="Ex: 83999999999"]').should('be.visible').type('83999990000');

      cy.contains('Cadastrar Colaborador').click();
      cy.wait('@createUser', { requestTimeout: 60000, responseTimeout: 60000 })
        .its('response.statusCode')
        .should('be.oneOf', [200, 201]);
      cy.wait('@getUsers', { requestTimeout: 60000, responseTimeout: 60000 });

      cy.contains('Colaborador cadastrado com sucesso!').should('be.visible');

      // 2. Filtra pelo colaborador criado e altera o cargo
      cy.get('input[placeholder="Buscar por nome ou e-mail..."]')
        .should('be.visible')
        .clear()
        .type(emailColab);
      cy.contains(emailColab).should('be.visible');

      cy.contains('Cargo').first().click();
      cy.contains('Alterar Cargo').should('be.visible');
      cy.contains('Conferente').click();
      cy.contains('Salvar Cargo').click();

      cy.wait('@updateUser', { requestTimeout: 60000, responseTimeout: 60000 })
        .its('response.statusCode')
        .should('be.oneOf', [200, 204]);
      cy.wait('@getUsers', { requestTimeout: 60000, responseTimeout: 60000 });

      cy.contains('Cargo atualizado com sucesso!').should('be.visible');

      // 3. Exclui o colaborador criado para manter a base de dados limpa
      cy.contains('Excluir').first().click();
      cy.contains('Excluir Colaborador').should('be.visible');
      cy.contains('Sim, excluir').click();

      cy.wait('@deleteUser', { requestTimeout: 60000, responseTimeout: 60000 })
        .its('response.statusCode')
        .should('be.oneOf', [200, 204]);
      cy.wait('@getUsers', { requestTimeout: 60000, responseTimeout: 60000 });

      cy.contains('Colaborador removido com sucesso.').should('be.visible');
    });
  });

  context('Meu Perfil e Controle de Sessão', () => {
    it('CT14: Visualização de dados do perfil e validação de senhas divergentes', () => {
      cy.login(usuarios.usuarioValido.email, usuarios.usuarioValido.senha);

      // Acessa a tela Meu Perfil pelo painel principal
      cy.contains('Meu Perfil').click();
      cy.wait('@getMyProfile', { requestTimeout: 60000, responseTimeout: 60000 })
        .its('response.statusCode')
        .should('eq', 200);

      // Valida exibição dos dados da conta do usuário autenticado
      cy.contains('Informações da Conta').should('be.visible');
      cy.contains(usuarios.usuarioValido.email).should('be.visible');
      cy.contains(/^Administrador$/).should('be.visible');

      // Abre o formulário de alteração de senha e valida bloqueio para senhas divergentes
      cy.contains('Alterar Senha').click();
      cy.get('input[placeholder="Digite sua senha atual"]').should('be.visible').type('admin123');
      cy.get('input[placeholder="Digite a nova senha"]').should('be.visible').type('NovaSenha@123');
      cy.get('input[placeholder="Repita a nova senha"]').should('be.visible').type('SenhaDiferente@456');

      cy.contains('Atualizar Senha').click();

      cy.get('[role="alert"]')
        .should('be.visible')
        .and('contain', 'A confirmação da nova senha não confere.');
    });

    it('CT15: Encerramento de sessão (Logout) e redirecionamento para Login', () => {
      cy.login(usuarios.usuarioValido.email, usuarios.usuarioValido.senha);

      // Acessa a tela Meu Perfil
      cy.contains('Meu Perfil').click();
      cy.wait('@getMyProfile', { requestTimeout: 60000, responseTimeout: 60000 })
        .its('response.statusCode')
        .should('eq', 200);

      // Solicita encerramento de sessão e confirma no modal
      cy.contains('Sair da Conta').click();
      cy.contains('Encerrar Sessão').should('be.visible');
      cy.contains('Sim, Sair').click();

      // Garante redirecionamento para a tela de Login e remoção do painel principal
      cy.get('[data-cy="btn-entrar"]').should('be.visible');
      cy.get('[data-cy="input-email"]').first().should('be.visible');
      cy.get('[data-cy="painel-principal"]').should('not.exist');
    });
  });
});
