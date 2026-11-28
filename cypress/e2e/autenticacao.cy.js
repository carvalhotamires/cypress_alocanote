describe('Suíte de Testes E2E - Autenticação e Cadastro (Alocanote)', () => {
  let usuarios;

  before(() => {
    cy.fixture('usuarios').then((dados) => {
      usuarios = dados;
    });
  });

  beforeEach(() => {
    cy.intercept('POST', '**/auth/register').as('register');
    cy.intercept('POST', '**/auth/login').as('login');
    cy.intercept('POST', '**/auth/firebase').as('loginFirebase');
    cy.intercept('GET', '**/notebooks').as('getNotebooks');
  });

  it('CT01: Cadastro de novo usuário com dados válidos', () => {
    const timestamp = Date.now();
    const emailDinamico = `qa_user_${timestamp}@alocanote.com`;

    cy.visit('/');

    // Navega para a tela de Cadastro através do link na interface
    cy.contains('Cadastre-se').click();
    cy.get('[data-cy="input-nome"]').should('be.visible').type('Usuário QA Teste');

    // Preenche o formulário de cadastro com dados válidos e e-mail dinâmico
    cy.get('[data-cy="input-email"]').last().should('be.visible').type(emailDinamico);
    cy.get('[data-cy="input-confirmar-email"]').should('be.visible').type(emailDinamico);
    cy.get('[data-cy="input-senha"]').last().should('be.visible').type('SenhaForte@2026');

    // Submete o formulário e aguarda a interceptação da API
    cy.get('[data-cy="btn-cadastrar"]').click();
    cy.wait('@register').its('response.statusCode').should('be.oneOf', [200, 201]);

    // Valida que não há mensagens de erro de validação
    cy.get('[data-cy="mensagem-erro"]').should('not.exist');
  });

  it('CT02: Impedir cadastro com e-mail já existente e validar mensagem de erro', () => {
    cy.visit('/');

    // Navega para a tela de Cadastro através da interface
    cy.contains('Cadastre-se').click();
    cy.get('[data-cy="input-nome"]').should('be.visible').type(usuarios.usuarioValido.nome);

    // Tenta cadastrar utilizando um e-mail já existente na base de dados
    cy.get('[data-cy="input-email"]').last().should('be.visible').type(usuarios.usuarioValido.email);
    cy.get('[data-cy="input-confirmar-email"]').should('be.visible').type(usuarios.usuarioValido.email);
    cy.get('[data-cy="input-senha"]').last().should('be.visible').type('SenhaDuplicada@123');

    // Submete e aguarda o status de erro retornado pela API
    cy.get('[data-cy="btn-cadastrar"]').click();
    cy.wait('@register').its('response.statusCode').should('be.oneOf', [400, 409, 422]);

    // Valida exibição do feedback visual de erro
    cy.get('[data-cy="mensagem-erro"]').should('be.visible');
  });

  it('CT03: Validar campos obrigatórios vazios no cadastro e exibir feedback de erro', () => {
    cy.visit('/');

    // Navega para a tela de Cadastro através da interface
    cy.contains('Cadastre-se').click();
    cy.get('[data-cy="input-nome"]').should('be.visible');

    // Clica diretamente no botão de cadastrar com os campos em branco
    cy.get('[data-cy="btn-cadastrar"]').click();

    // Valida que o feedback de erro é exibido impedindo o envio do formulário
    cy.get('[data-cy="mensagem-erro"]').should('be.visible').and('contain', 'preencha');
  });

  it('CT04: Login com credenciais válidas e validação do painel principal', () => {
    cy.visit('/');

    // Informa credenciais válidas existentes no sistema
    cy.get('[data-cy="input-email"]').first().should('be.visible').type(usuarios.usuarioValido.email);
    cy.get('[data-cy="input-senha"]').first().should('be.visible').type(usuarios.usuarioValido.senha);
    cy.get('[data-cy="btn-entrar"]').click();

    // Aguarda o retorno 200 da requisição de login e a renderização do painel principal
    cy.wait('@login').its('response.statusCode').should('be.oneOf', [200, 201]);
    cy.get('[data-cy="painel-principal"]').should('be.visible');
  });

  it('CT05: Login com senha inválida e exibição de mensagem de erro', () => {
    cy.visit('/');

    // Informa e-mail válido mas com senha incorreta
    cy.get('[data-cy="input-email"]').first().should('be.visible').type(usuarios.usuarioInvalido.email);
    cy.get('[data-cy="input-senha"]').first().should('be.visible').type(usuarios.usuarioInvalido.senha);
    cy.get('[data-cy="btn-entrar"]').click();

    // Aguarda o retorno de erro da API e valida o componente de feedback
    cy.wait('@login').its('response.statusCode').should('be.oneOf', [400, 401, 403, 404]);
    cy.get('[data-cy="mensagem-erro"]').should('be.visible');
  });
});
