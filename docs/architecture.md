# Arquitetura

## Objetivo

Construir uma plataforma SaaS modular para digitalizar o ciclo operacional de um laboratorio de protese dentaria:

1. Dentista cria pedido.
2. Sistema valida odontograma, anexos e tipo de impressao.
3. Se a impressao for fisica, cria ordem de recolha para estafeta.
4. Laboratorio recebe, produz, controla qualidade e agenda entrega.
5. Sistema gera documentos, faturacao e rastreabilidade.

## Decisao de stack

### Backend

Laravel 13 com PHP 8.3+.

Motivos:

- Framework maduro e amplamente adotado.
- MVC claro para manutencao por outros developers.
- Ecossistema forte para autenticacao, filas, storage, notificacoes e PDFs.
- Boa adequacao a sistemas de gestao, nao apenas sites.

### Frontend MVP

Blade + Livewire + Alpine.js.

Motivos:

- Entrega rapida para paineis administrativos e formularios complexos.
- Menor superficie de manutencao que SPA completa.
- Bom equilibrio entre interatividade e simplicidade.
- Sem lock-in e sem builders proprietarios.

### Banco

PostgreSQL como recomendacao principal. MySQL tambem e compativel.

Motivos:

- Relacionamentos fortes.
- Bom suporte a auditoria, integridade e consultas analiticas.
- Escala suficiente para MVP e fases futuras.

## Modulos

### Identity

- Users
- Roles
- Permissions
- Clinic ownership
- Manual approval of clinics

### Orders

- Odontogram
- Tooth selection
- Dynamic category tree
- Shade selection
- Attachments
- Required delivery date
- State machine

### Transport

- Pickup/delivery jobs
- Route ordering
- Barcode/QR scan
- Courier PWA
- Secure PIN or signed link

### Production

- Production queue
- Technician assignment
- Internal notes
- File preview
- Quality control

### Communication

- Messages per case
- Attachments
- Notifications on relevant state changes

### Documents

- Transport PDF
- Invoice PDF
- CE certificate PDF
- Barcode/QR generation
- Document archive

### Compliance

- Audit log
- Material lots
- RGPD-friendly patient references
- SAF-T/invoice integration

## State machine

```mermaid
stateDiagram-v2
  [*] --> Rascunho
  Rascunho --> AguardaRecolha: impressao fisica
  Rascunho --> AguardaProducao: impressao digital
  AguardaRecolha --> EmTransporte: scan recolhido
  EmTransporte --> NoLaboratorio: scan entregue no lab
  NoLaboratorio --> EmProducao
  AguardaProducao --> EmProducao
  EmProducao --> ControloQualidade
  ControloQualidade --> AguardaEntrega
  AguardaEntrega --> Entregue
```

## Principios tecnicos

- API-first para integracoes futuras.
- Policies por role para autorizacao.
- Eventos e filas para emails, PDFs e notificacoes.
- Audit log append-only para rastreabilidade.
- PDFs sempre server-side.
- Dados sensiveis fora de URLs e logs.
- `.env` para segredos e configuracao.

## Evolucao futura

- Afiliados.
- Transportadoras externas via adapter pattern.
- Portal de fornecedores e stock.
- Analytics de margem, volume e produtividade.
- API publica documentada.
