describe('Testing game starts, user answers questions correctly, game pauses after 3 questions', () => {
    beforeEach('Loads website, then navigates to Goat Island Game', () => {
        cy.viewport(1280, 720);
        cy.visit('', {
            onBeforeLoad(win) {
                win.localStorage.clear();
            },
        });
        cy.get('[data-cy="Play"]').should('be.visible').click();
        cy.get('[data-cy="select-goat-island"]').should('be.visible').click();
        cy.get('[data-cy="Start-Game"]').should('be.visible').click();
        cy.contains('button', 'No, Just Play').should('be.visible').click();
        cy.get('img[alt="Play Flag"]').should('be.visible').click();
    });

    it('should start the game when flag is clicked, and open dictionary', () => {
        cy.get('[data-cy="dictionary-button"]', { timeout: 10000 })
            .should('be.visible')
            .click();
    });

    it('should pause after 3 question answered correctly', () => {
        function answeredOneQuestionCorrectly(counter) {
            cy.get('[data-cy^="landmark-"]:not(.cursor-not-allowed):not(.pointer-events-none):visible', { timeout: 15000 })
                .first()
                .should('be.visible')
                .click();

            cy.get('[data-cy="answer-correct-option"]', { timeout: 10000 })
                .should('be.visible')
                .click();

            if (counter < 3) {
                cy.get('[data-cy="correct-continue-btn"]', { timeout: 10000 })
                    .should('be.visible')
                    .click({ force: true });

                cy.get('[data-cy^="landmark-"]:not(.cursor-not-allowed):not(.pointer-events-none):visible', { timeout: 15000 })
                    .should('have.length.at.least', 1);
               answeredOneQuestionCorrectly(counter + 1);
            }
        }

    answeredOneQuestionCorrectly(1);
  
        
        cy.get('[data-cy="animal-fact-modal"]').should('be.visible');
        cy.get('[data-cy^="animal-option-"]')
            .first()
            .click()

        cy.get('[data-cy="animal-fact-detail"]').should('be.visible');

        cy.get('[data-cy="animal-fact-detail"]').within(()=>{
            cy.contains(/fact/i).should('exist');
        });

        cy.get('[data-cy="animal-detail-continue"]').click();
    });
});