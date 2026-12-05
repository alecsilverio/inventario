CREATE TABLE IF NOT EXISTS equipamentos (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  setor VARCHAR(60) NOT NULL,
  patrimonio VARCHAR(30) UNIQUE NOT NULL,
  status VARCHAR(20) DEFAULT 'Ativo',
  criado_em TIMESTAMP DEFAULT NOW()
);

INSERT INTO equipamentos (nome, setor, patrimonio, status) VALUES
('Monitor Multiparamétrico', 'UTI', 'PAT-0001', 'Ativo'),
('Bomba de Infusão', 'Enfermaria', 'PAT-0002', 'Manutenção'),
('Desfibrilador', 'Pronto Socorro', 'PAT-0003', 'Ativo');