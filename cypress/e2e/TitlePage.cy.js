describe('Title Page E2E Test', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should navigate from title to game selection', () => {
    // Force click the Play button (works on both mobile and desktop)
    cy.get('button[data-cy="Play"]').click({ force: true });
    
    // Verify game selection screen appears
    cy.get('[data-cy="select-goat-island"]').should('be.visible');
  });

  it('should select Goat Island game and start', () => {
    // Navigate to game selection
    cy.get('button[data-cy="Play"]').click({ force: true });
    
    // Select Goat Island
    cy.get('[data-cy="select-goat-island"]').click();
    
    // Verify game starts
    cy.get('[data-cy="Start-Game"]').click();
    cy.contains('button', 'No, Just Play').click();
    cy.get('img[alt="Play Flag"]').should('be.visible').click();
    cy.get('[data-cy="select-goat-island"]').should('not.exist');
  });

  it('should select Translation game and start', () => {
    // Navigate to game selection
    cy.get('button[data-cy="Play"]').click({ force: true });
    
    // Select Translation/Pictionary game (first game card)
    cy.get('.rounded-3xl').first().click(); // Click first game card

  });
});