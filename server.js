const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

const ARQUIVO = path.join(__dirname, 'agendamentos.json');

function garantir(){ if(!fs.existsSync(ARQUIVO)) fs.writeFileSync(ARQUIVO, '[]', 'utf8'); }
function ler(){ garantir(); try{ const txt = fs.readFileSync(ARQUIVO, 'utf8'); if(!txt.trim()) return []; const j = JSON.parse(txt); return Array.isArray(j)? j: []; }catch(e){ console.error('Erro ler', e.message); return []; } }
function gravar(a){ try{ fs.writeFileSync(ARQUIVO, JSON.stringify(a, null,2),'utf8'); return true;}catch(e){ console.error('Erro gravar', e.message); return false; } }

// GET
app.get('/api/agendamentos', (req,res)=>{ const d = ler(); res.json(d); });

// POST create
app.post('/api/agendamentos', (req,res)=>{
  const { nome, telefone, servico, data, hora } = req.body;
  if(!nome || !telefone || !servico || !data || !hora) return res.status(400).json({ erro:'Campos obrigatórios faltando.' });
  const dados = ler();
  if(dados.some(a=>a.data===data && a.hora===hora)) return res.status(400).json({ erro:'Horário já ocupado.' });
  const novo = { id: Date.now(), nome, telefone, servico, data, hora };
  dados.push(novo);
  if(!gravar(dados)) return res.status(500).json({ erro:'Erro ao salvar.' });
  res.json({ mensagem:'Agendamento salvo com sucesso!', agendamento: novo });
});

// PUT update
app.put('/api/agendamentos/:id', (req,res)=>{
  const id = Number(req.params.id);
  const { nome, telefone, servico, data, hora } = req.body;
  if(!nome || !telefone || !servico || !data || !hora) return res.status(400).json({ erro:'Campos obrigatórios faltando.' });
  const dados = ler();
  const idx = dados.findIndex(x=>x.id===id);
  if(idx===-1) return res.status(404).json({ erro:'Agendamento não encontrado.' });
  if(dados.some((a,i)=>i!==idx && a.data===data && a.hora===hora)) return res.status(400).json({ erro:'Horário já ocupado por outro.' });
  dados[idx] = { id, nome, telefone, servico, data, hora };
  if(!gravar(dados)) return res.status(500).json({ erro:'Erro ao salvar.' });
  res.json({ mensagem:'Agendamento atualizado com sucesso!', agendamento: dados[idx] });
});

// DELETE
app.delete('/api/agendamentos/:id', (req,res)=>{
  const id = Number(req.params.id);
  const dados = ler();
  const novo = dados.filter(x=>x.id!==id);
  if(novo.length===dados.length) return res.status(404).json({ erro:'Agendamento não encontrado.' });
  if(!gravar(novo)) return res.status(500).json({ erro:'Erro ao salvar.' });
  res.json({ mensagem:'Agendamento removido com sucesso.' });
});

app.listen(PORT, ()=> console.log(`Servidor rodando em http://localhost:${PORT}`));
