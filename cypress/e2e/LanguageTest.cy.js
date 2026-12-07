describe('Language Switch Tests', () => {

    beforeEach(() => {
        // Visit your homepage
        cy.visit('http://localhost:3421/mikmaw-language-suite')
    });

    it('Tests Pictionary (English)', () => {
        // Click Start Game button
        cy.contains('Play').click({ force: true })

        // Click the Pictionary button (first div)
        cy.get('div.cursor-pointer').first().click();

        // Make sure language options appear
        cy.contains('English').should('exist');

        // --- Test English version ---
        cy.contains('English').click();

        // Assert UI changed to English
        cy.contains('pictionary').should('exist');
    });

    it('Tests Goat Island app (English)', () => {
        // Click Start Game button
        cy.contains('Play').click({ force: true })

        // Click Goat Island button (second div)
        cy.get('div.cursor-pointer').eq(1).click();

        // Check that language choices appear
        cy.contains('English').should('exist');

        // --- Test English version ---
        cy.contains('English').click();

        // Assert English text appears
        cy.contains('How to Play').should('exist');
    });

});
