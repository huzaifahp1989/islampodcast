document.addEventListener('DOMContentLoaded', () => {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const displayName = document.getElementById('displayName').value.trim();
      const email = document.getElementById('email').value.trim();
      if (!displayName || !email) return;
      Store.setUser({ displayName, email, signupAt: Store.getUser()?.signupAt || Date.now() });
      window.location.href = './record.html';
    });
  }

  const signupForm = document.getElementById('signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const displayName = document.getElementById('su-displayName').value.trim();
      const email = document.getElementById('su-email').value.trim();
      if (!displayName || !email) return;
      Store.setUser({ displayName, email, signupAt: Date.now() });
      window.location.href = './record.html';
    });
  }
});

function requireAuthBanner() {
  const user = Store.getUser();
  const banner = document.getElementById('auth-warning');
  if (banner) {
    if (!user) banner.classList.remove('hidden');
    else banner.classList.add('hidden');
  }
  return !!user;
}
