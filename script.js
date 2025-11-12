// script.js - local modern version with full list and confirmation message
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formAgendamento');
  const editId = document.getElementById('editId');
  const lista = document.getElementById('listaAgendamentos');
  const btnCancelEdit = document.getElementById('btnCancelEdit');
  const btnSubmit = document.getElementById('btnSubmit');

  async function fetchList() {
    try {
      const res = await fetch('/api/agendamentos');
      return await res.json();
    } catch (e) {
      console.error('Erro ao buscar agendamentos', e);
      return [];
    }
  }

  function render(list) {
    if (!Array.isArray(list) || list.length === 0) {
      lista.innerHTML = '<p class="empty">Nenhum agendamento encontrado.</p>';
      return;
    }
    lista.innerHTML = '';
    list.sort((a,b)=> (a.data===b.data)? a.hora.localeCompare(b.hora): a.data.localeCompare(b.data));
    list.forEach(item=>{
      const el = document.createElement('div');
      el.className = 'item';
      el.innerHTML = `<div class="info"><strong>${escapeHtml(item.nome)}</strong> — ${escapeHtml(item.servico)}<br><small>${escapeHtml(item.data)} • ${escapeHtml(item.hora)} • ${escapeHtml(item.telefone || '')}</small></div>
        <div class="acoes">
          <button class="acao edit" data-id="${item.id}">Editar</button>
          <button class="acao del" data-id="${item.id}">Excluir</button>
        </div>`;
      lista.appendChild(el);
    });
    document.querySelectorAll('.acao.edit').forEach(b=>b.addEventListener('click', onEdit));
    document.querySelectorAll('.acao.del').forEach(b=>b.addEventListener('click', onDelete));
  }

  function escapeHtml(s){ if(!s) return ''; return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  async function reload(){ const list = await fetchList(); render(list); }

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const id = editId.value ? Number(editId.value) : null;
    const payload = {
      nome: form.nome.value.trim(),
      telefone: form.telefone.value.trim(),
      servico: form.servico.value,
      data: form.data.value,
      hora: form.hora.value
    };
    if(!payload.nome || !payload.telefone || !payload.servico || !payload.data || !payload.hora){
      alert('Preencha todos os campos.');
      return;
    }

    try{
      if(!id){
        const res = await fetch('/api/agendamentos', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
        const j = await res.json();
        if(res.ok){ alert('✨ Agendamento confirmado com sucesso!'); form.reset(); }
        else alert(j.erro || j.mensagem || 'Erro ao salvar.');
      } else {
        const res = await fetch('/api/agendamentos/' + id, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
        const j = await res.json();
        if(res.ok){ alert(j.mensagem || 'Agendamento atualizado.'); form.reset(); editId.value=''; btnCancelEdit.style.display='none'; btnSubmit.textContent='✨ Agendar'; }
        else alert(j.erro || j.mensagem || 'Erro ao atualizar.');
      }
    }catch(err){
      console.error('Erro submit', err);
      alert('Erro de conexão com o servidor.');
    }
    reload();
  });

  btnCancelEdit.addEventListener('click', ()=>{ editId.value=''; form.reset(); btnCancelEdit.style.display='none'; btnSubmit.textContent='✨ Agendar'; });

  async function onEdit(e){
    const id = Number(e.currentTarget.dataset.id);
    const list = await fetchList();
    const item = list.find(x=>x.id===id);
    if(!item){ alert('Agendamento não encontrado'); reload(); return; }
    editId.value = item.id;
    form.nome.value = item.nome;
    form.telefone.value = item.telefone;
    form.servico.value = item.servico;
    form.data.value = item.data;
    form.hora.value = item.hora;
    btnCancelEdit.style.display='inline-block';
    btnSubmit.textContent='Salvar';
    window.scrollTo({top:0, behavior:'smooth'});
  }

  async function onDelete(e){
    const id = Number(e.currentTarget.dataset.id);
    if(!confirm('Deseja realmente excluir este agendamento?')) return;
    try{
      const res = await fetch('/api/agendamentos/' + id, { method:'DELETE' });
      const j = await res.json();
      if(res.ok) alert(j.mensagem || 'Excluído');
      else alert(j.erro || j.mensagem || 'Erro ao excluir');
    }catch(err){ console.error('Erro delete', err); alert('Erro ao conectar com o servidor.'); }
    reload();
  }

  // init
  reload();
});
