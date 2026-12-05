const API = '/api';
const $ = id => document.getElementById(id);

function esc(t) {
  return String(t ?? '-').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function classeStatus(s) {
  if (s === 'Manutenção') return 'tag manut';
  if (s === 'Inativo') return 'tag inativo';
  return 'tag';
}

async function checarSaude() {
  try {
    const r = await fetch(`${API}/health`);
    const d = await r.json();
    $('status').textContent = `API: ${d.api} | Banco: ${d.db}`;
    $('status').className = 'badge ok';
  } catch {
    $('status').textContent = 'Sem conexão';
    $('status').className = 'badge erro';
  }
}

let cache = [];

async function carregar() {
  const r = await fetch(`${API}/equipamentos`);
  cache = await r.json();
  $('lista').innerHTML = cache.map(e => `
    <tr>
      <td>${esc(e.nome)}</td>
      <td>${esc(e.unidade)}</td>
      <td>${esc(e.setor)}</td>
      <td>${esc(e.patrimonio)}</td>
      <td><span class="${classeStatus(e.status)}">${esc(e.status)}</span></td>
      <td class="acoes">
        <button class="sec" data-acao="editar" data-id="${e.id}">Editar</button>
        <button data-acao="excluir" data-id="${e.id}">Excluir</button>
      </td>
    </tr>`).join('');
}

function limparForm() {
  $('form').reset();
  $('id').value = '';
  $('formTitulo').textContent = 'Novo equipamento';
  $('cancelar').hidden = true;
}

$('form').addEventListener('submit', async ev => {
  ev.preventDefault();
  const body = {
    nome: $('nome').value,
    unidade: $('unidade').value,
    setor: $('setor').value,
    patrimonio: $('patrimonio').value,
    status: $('statusEq').value
  };
  const id = $('id').value;
  const r = await fetch(id ? `${API}/equipamentos/${id}` : `${API}/equipamentos`, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!r.ok) return alert('Erro: patrimônio duplicado ou dados inválidos');
  limparForm();
  carregar();
});

$('cancelar').addEventListener('click', limparForm);

$('lista').addEventListener('click', async ev => {
  const btn = ev.target.closest('button');
  if (!btn) return;
  const id = Number(btn.dataset.id);

  if (btn.dataset.acao === 'editar') {
    const e = cache.find(x => x.id === id);
    $('id').value = e.id;
    $('nome').value = e.nome;
    $('unidade').value = e.unidade ?? '';
    $('setor').value = e.setor;
    $('patrimonio').value = e.patrimonio;
    $('statusEq').value = e.status;
    $('formTitulo').textContent = 'Editando equipamento';
    $('cancelar').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (btn.dataset.acao === 'excluir') {
    if (!confirm('Excluir equipamento?')) return;
    await fetch(`${API}/equipamentos/${id}`, { method: 'DELETE' });
    carregar();
  }
});

checarSaude();
carregar();