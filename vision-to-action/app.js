const WORKSHOP_CHECKOUT = 'https://soulgrow.exlyapp.com/checkout/e951537a-16a4-4122-b72d-8298bfe16db1';
document.querySelectorAll('[data-register]').forEach(button => {
  button.addEventListener('click', () => window.location.assign(WORKSHOP_CHECKOUT));
});
