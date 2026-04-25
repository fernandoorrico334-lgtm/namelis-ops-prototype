# Seguranca e Compliance

## RGPD

- Dados de paciente devem ser minimizados.
- O pedido usa `patient_reference` em vez de nome completo em listagens e documentos externos.
- Dados sensiveis nao devem aparecer em URLs, logs ou mensagens de erro.
- Acesso condicionado por roles e policies.
- Anexos clinicos com acesso apenas a utilizadores autorizados.

## Autorizacao

Roles:

- Admin: controlo total.
- Laboratorio: producao, documentos e estados internos.
- Dentista: apenas pedidos da sua clinica.
- Estafeta: apenas ordens de transporte atribuidas ou acessadas por link/PIN.

## Audit log

Cada acao relevante cria evento:

- criacao de pedido;
- alteracao de estado;
- upload de ficheiro;
- scan do estafeta;
- atribuicao de tecnico;
- geracao de documento;
- associacao de lote;
- emissao de fatura/certificado.

O audit log deve ser append-only.

## PDFs e documentos

- PDFs gerados no servidor.
- Documentos arquivados por pedido.
- Certificados CE com materiais e lotes.
- Faturacao via software certificado ou integracao certificada.

## Infraestrutura

- HTTPS obrigatorio com Let's Encrypt.
- Backups diarios automaticos.
- `.env` sem credenciais no repositorio.
- Storage privado para anexos clinicos.
- Rate limiting para login e endpoints sensiveis.
- CSRF/XSS/SQL Injection cobertos pelos mecanismos do Laravel.

## Testes minimos

- Criacao de pedido.
- Geracao de PDF de transporte.
- Mudanca de estado por scan.
- Permissoes por role.
- Upload de anexos.
