const API = '/api';
const $ = id => document.getElementById(id);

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

async function carregar() {
  const dados = await (await fetch(`${API}/equipamentos`)).json();
  $('lista').innerHTML = dados.map(e => `
    <tr>
      <td>${e.nome}</td>
      <td>${e.unidade}</td>
      <td>${e.setor}</td>
      <td>${e.patrimonio}</td>
      <td>${e.status}</td>
      <td>
        <button class="sec" onclick='editar(${JSON.stringify(e)})'>Editar</button>
        <button onclick="remover(${e.id})">Excluir</button>
      </td>
    </tr>`).join('');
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
  $('form').reset();
  $('id').value = '';
  $('formTitulo').textContent = 'Novo equipamento';
  carregar();
});

function editar(e) {
  $('id').value = e.id;
  $('nome').value = e.nome;
  $('unidade').value = e.unidade;
  $('setor').value = e.setor;
  $('patrimonio').value = e.patrimonio;
  $('statusEq').value = e.status;
  $('formTitulo').textContent = 'Editando equipamento';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function remover(id) {
  if (!confirm('Excluir equipamento?')) return;
  await fetch(`${API}/equipamentos/${id}`, { method: 'DELETE' });
  carregar();
}

checarSaude();
carregar();