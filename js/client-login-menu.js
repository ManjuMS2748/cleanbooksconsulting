const clientLoginMenu = document.querySelector('.cb-login-menu');

if (clientLoginMenu) {
  document.addEventListener('click', event => {
    if (!clientLoginMenu.contains(event.target)) clientLoginMenu.open = false;
  });

  clientLoginMenu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !clientLoginMenu.open) return;
    clientLoginMenu.open = false;
    clientLoginMenu.querySelector('summary').focus();
  });
}
