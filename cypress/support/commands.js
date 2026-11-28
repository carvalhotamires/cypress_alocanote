// ***********************************************
// Comandos customizados do Cypress para o Alocanote
// ***********************************************

Cypress.Commands.add('login', (email, senha) => {
  cy.intercept('POST', '**/auth/login').as('login');
  cy.intercept('POST', '**/auth/firebase').as('loginFirebase');
  cy.intercept('GET', '**/notebooks').as('getNotebooks');

  cy.visit('/');

  // Preenche credenciais na tela de login
  cy.get('[data-cy="input-email"]').first().clear().type(email);
  cy.get('[data-cy="input-senha"]').first().clear().type(senha);
  cy.get('[data-cy="btn-entrar"]').click();

  // Aguarda interceptação da requisição de login e validação do painel principal
  cy.wait('@login').its('response.statusCode').should('be.oneOf', [200, 201]);
  cy.get('[data-cy="painel-principal"]').should('be.visible');
});
