# Modelo de Dados

## Entidades principais

```mermaid
erDiagram
  clinics ||--o{ users : has
  clinics ||--o{ orders : creates
  users ||--o{ orders : requested_by
  users ||--o{ production_jobs : assigned_to
  orders ||--o{ order_teeth : contains
  orders ||--o{ order_files : has
  orders ||--o{ messages : has
  orders ||--o{ transport_jobs : has
  orders ||--o{ production_jobs : has
  orders ||--o{ invoices : may_have
  orders ||--o{ ce_certificates : may_have
  orders ||--o{ audit_logs : tracked_by
  orders ||--o{ material_lot_usages : uses
  material_lots ||--o{ material_lot_usages : linked
  categories ||--o{ categories : parent_child
  categories ||--o{ orders : selected

  clinics {
    uuid id PK
    string name
    string nif
    string address
    string responsible_dentist
    string professional_license
    string phone
    string email
    boolean approved
  }

  users {
    uuid id PK
    uuid clinic_id FK
    string name
    string email
    string role
    boolean active
  }

  orders {
    uuid id PK
    uuid clinic_id FK
    uuid requested_by FK
    uuid category_id FK
    string public_number
    string patient_reference
    string status
    string print_mode
    string shade
    string mounting_type
    string finishing_step
    date requested_delivery_date
    decimal estimated_price
  }

  order_teeth {
    uuid id PK
    uuid order_id FK
    int tooth_number
    string role
  }

  transport_jobs {
    uuid id PK
    uuid order_id FK
    string type
    string status
    string barcode_value
    datetime scheduled_at
    datetime completed_at
  }

  production_jobs {
    uuid id PK
    uuid order_id FK
    uuid technician_id FK
    string status
    text internal_notes
  }

  material_lots {
    uuid id PK
    string code
    string material_name
    string ce_reference
    date expires_at
  }

  invoices {
    uuid id PK
    uuid order_id FK
    string number
    decimal total
    decimal vat_total
    string external_provider
    string external_id
  }

  ce_certificates {
    uuid id PK
    uuid order_id FK
    string number
    string pdf_path
    datetime signed_at
  }
```

## Decisoes

- IDs em UUID para evitar sequencias expostas.
- Numero publico legivel por humanos, exemplo `NML-2026-00142`.
- Paciente identificado por referencia interna, evitando dados sensiveis em listagens e URLs.
- `audit_logs` append-only para preservar rastreabilidade.
- Categorias em arvore editavel pelo Admin.
- Lotes de materiais ligados ao pedido para conformidade CE.

## Estados do pedido

- draft
- awaiting_pickup
- in_transport
- in_lab
- awaiting_production
- in_production
- quality_control
- awaiting_delivery
- delivered
- cancelled

## Tipos de impressao

- digital
- physical
