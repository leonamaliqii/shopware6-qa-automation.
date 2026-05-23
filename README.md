Test Execution Result
What works

The automated test successfully completes the following steps:

Opening Shopware 6 storefront
Navigating to product category (“Clothing”)
Opening product page (“Demo Produkt”)
Adding product to cart
Opening cart (offcanvas cart is displayed correctly)
Proceeding to checkout page
Filling all required guest checkout fields (name, email, address, country)
Selecting valid options for dropdown fields (salutation, country, etc.)
Selecting payment method (Cash on Delivery when available)

This confirms that:

Product browsing works
Cart functionality works
Checkout form accepts valid input
Field selectors are working correctly
Cypress automation is interacting with the UI successfully
What does not work

The test fails at the final checkout step:

After clicking “Weiter” (Continue) on /checkout/register
The user is not redirected to /checkout/confirm
Cypress remains on the same page and eventually times out

Error observed:

expected /checkout/register to include /checkout/confirm