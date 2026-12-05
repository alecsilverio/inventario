const $ = id => document.getElementById(id);

if (localStorage.getItem('token')) location.href = 'index.html';

$('loginForm').addEventListener('submit', async ev => {
  ev.preventDefault();
  $('erro').hidden = true;
  try {
    const r = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: $('usuario').value, senha: $('senha').value })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Falha no login');
    localStorage.setItem('token', d.token);
    localStorage.setItem('usuario', d.usuario);
    location.href = 'index.html';
  } catch (e) {
    $('erro').textContent = e.message;
    $('erro').hidden = false;
  }
});