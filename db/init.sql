CREATE TABLE IF NOT EXISTS equipamentos (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  unidade VARCHAR(100) NOT NULL DEFAULT 'Não informada',
  setor VARCHAR(60) NOT NULL,
  patrimonio VARCHAR(30) UNIQUE NOT NULL,
  status VARCHAR(20) DEFAULT 'Ativo',
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  usuario VARCHAR(50) UNIQUE NOT NULL,
  senha_hash VARCHAR(100) NOT NULL,
  criado_em TIMESTAMP DEFAULT NOW()
);

INSERT INTO equipamentos (nome, unidade, setor, patrimonio, status) VALUES
('Monitor Multiparamétrico', 'Hospital Municipal', 'UTI', 'PAT-0001', 'Ativo'),
('Bomba de Infusão', 'UPA Central', 'Enfermaria', 'PAT-0002', 'Manutenção'),
('Desfibrilador', 'Hospital Municipal', 'Pronto Socorro', 'PAT-0003', 'Ativo')
ON CONFLICT (patrimonio) DO NOTHING;