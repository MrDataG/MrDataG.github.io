(function () {
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  var btn = document.querySelector('.nav-toggle');
  var list = document.getElementById('nav-links');
  if (!btn || !list) return;
  function set(open) {
    list.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  }
  btn.addEventListener('click', function () { set(!list.classList.contains('open')); });
  list.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && list.classList.contains('open')) { set(false); btn.focus(); }
  });
})();
