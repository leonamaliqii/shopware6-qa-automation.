describe('Guest Checkout Flow - Shopware 6', () => {

  const baseUrl = 'https://www.shopware6-demo.development-s25.com';

  const customer = {
    firstName: 'John',
    lastName: 'Doe',
    email: `john.doe.${Date.now()}@test.com`,
    street: 'Test Street 123',
    zipcode: '10115',
    city: 'Berlin',
  };

  function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function getFieldByLabel(labelText) {
    const labelRegex = new RegExp(escapeRegex(labelText), 'i');

    return cy.contains('label', labelRegex, { timeout: 10000 }).then(($label) => {
      const fieldId = $label.attr('for');

      if (fieldId) {
        return cy.get(`#${fieldId}`);
      }

      return cy.wrap($label).parent().find('input, select').first();
    });
  }

  function fillFieldByLabel(labelText, value) {
    getFieldByLabel(labelText)
      .should('exist')
      .scrollIntoView()
      .clear({ force: true })
      .type(value, { force: true });
  }

  function selectValidOptionByLabel(labelText, preferredText) {
    getFieldByLabel(labelText).then(($field) => {
      if (!$field.is('select')) return;

      const options = [...$field[0].options];

      const preferredOption = options.find(option =>
        preferredText &&
        option.text.toLowerCase().includes(preferredText.toLowerCase()) &&
        option.value &&
        !option.disabled
      );

      const fallbackOption = options.find(option =>
        option.value &&
        !option.disabled &&
        !/select|auswählen|not specified/i.test(option.text)
      );

      const optionToSelect = preferredOption || fallbackOption;

      if (optionToSelect) {
        cy.wrap($field)
          .scrollIntoView()
          .select(optionToSelect.value, { force: true });
      }
    });
  }

  function submitRegistrationForm() {
    // ✅ FIXED: NO within(), NO wrong form scope
    cy.contains('button, a', /weiter|continue|next/i, { timeout: 15000 })
      .should('be.visible')
      .scrollIntoView()
      .click({ force: true });
  }

  function selectCashOnDeliveryIfPresent() {
    cy.get('body').then(($body) => {
      if ($body.text().match(/cash on delivery|nachnahme/i)) {
        cy.contains(/cash on delivery|nachnahme/i).click({ force: true });
      }
    });
  }

  function acceptTermsIfPresent() {
    cy.get('body').then(($body) => {
      const checkbox = $body.find('input[type="checkbox"]').filter(':visible');
      if (checkbox.length > 0) {
        cy.wrap(checkbox.first()).check({ force: true });
      }
    });
  }

  it('should complete guest checkout successfully', () => {

    // 1. Open store
    cy.visit(baseUrl);

    // 2. Category
    cy.contains('a', 'Clothing', { timeout: 10000 })
      .click({ force: true });

    // 3. Product
    cy.contains('Demo Produkt', { timeout: 10000 })
      .click({ force: true });

    cy.get('button.btn-buy', { timeout: 10000 })
      .click({ force: true });

    // 4. Cart
    cy.get('.offcanvas-cart', { timeout: 10000 })
      .should('be.visible');

    cy.get('.offcanvas-cart a.begin-checkout-btn')
      .should('have.attr', 'href')
      .then((href) => {
        cy.visit(`${baseUrl}${href}`);
      });

    // 5. Register page
    cy.url().should('include', '/checkout/register');

    selectValidOptionByLabel('Anrede');

    fillFieldByLabel('Vorname', customer.firstName);
    fillFieldByLabel('Nachname', customer.lastName);
    fillFieldByLabel('E-Mail-Adresse', customer.email);

    fillFieldByLabel('Straße und Hausnummer', customer.street);
    fillFieldByLabel('PLZ', customer.zipcode);
    fillFieldByLabel('Ort', customer.city);

    selectValidOptionByLabel('Land', 'Germany');

    cy.get('body').then(($body) => {
      if ($body.text().includes('Bundesland')) {
        selectValidOptionByLabel('Bundesland');
      }
    });

    // 6. Continue to confirm
    submitRegistrationForm();

    cy.url({ timeout: 15000 }).should('include', '/checkout/confirm');

    cy.contains(/Demo Produkt/i).should('exist');

    // 7. Payment + terms
    selectCashOnDeliveryIfPresent();
    acceptTermsIfPresent();

    // 8. FINAL ORDER (IMPORTANT FIX)
    cy.contains('button, a', /bestellen|zahlungspflichtig|order|place/i, { timeout: 15000 })
      .should('be.visible')
      .scrollIntoView()
      .click({ force: true });

    // 9. Success page
    cy.url({ timeout: 20000 }).should('match', /checkout\/finish|finish/);

    cy.contains(/danke|thank you|bestellnummer|order number/i, { timeout: 20000 })
      .should('exist');

  });

});