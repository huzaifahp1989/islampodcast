document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const nav = header ? header.querySelector('.nav') : null;
  const menuBtn = header ? header.querySelector('.menu-btn') : null;
  if (!nav || !menuBtn) return;

  function closeNav(){ nav.classList.remove('is-open'); document.body.classList.remove('menu-open'); }
  function toggleNav(){ nav.classList.toggle('is-open'); document.body.classList.toggle('menu-open'); }

  menuBtn.addEventListener('click', (e) => { e.preventDefault(); toggleNav(); });
  nav.addEventListener('click', (e) => {
    const t = e.target;
    if (t && t.classList.contains('nav-link')) closeNav();
  });

  // Close on escape
  document.addEventListener('keydown', (e)=>{ if (e.key === 'Escape') closeNav(); });

  // Tabbed overlay handling
  const overlay = nav.querySelector('.overlay-menu');
  if (overlay) {
    const tabButtons = overlay.querySelectorAll('.menu-tab-btn');
    const panels = overlay.querySelectorAll('.menu-panel');
    function setActiveTab(name){
      tabButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === name));
      panels.forEach(p => p.classList.toggle('active', p.dataset.tab === name));
    }
    tabButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        setActiveTab(btn.dataset.tab);
      });
    });
    // Default to first tab
    const first = tabButtons[0];
    if (first) setActiveTab(first.dataset.tab);
  }
});
