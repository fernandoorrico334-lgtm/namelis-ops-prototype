import "./styles.css";

type Role = "Admin" | "Dentista" | "Laboratório" | "Estafeta";
type PrintMode = "digital" | "fisica";
type WorkState =
  | "Rascunho"
  | "Aguarda Recolha"
  | "Em Transporte"
  | "No Laboratório"
  | "Aguarda Produção"
  | "Em Produção"
  | "Controlo de Qualidade"
  | "Aguarda Entrega"
  | "Entregue";

type DecisionLevel = "level1" | "level2" | "level3";

interface AppState {
  role: Role;
  selectedTeeth: number[];
  level1: string;
  level2: string;
  level3: string;
  shade: string;
  mount: string;
  finish: string;
  printMode: PrintMode;
  orderState: WorkState;
  assignedTechnician: string;
  messageDraft: string;
  messages: Message[];
  audit: AuditEvent[];
  lastAnchor: string;
}

interface Message {
  author: string;
  text: string;
  time: string;
}

interface AuditEvent {
  event: string;
  actor: string;
  time: string;
}

interface CategoryNode {
  level1: string;
  level2: string;
  level3: string[];
}

const root = document.querySelector<HTMLDivElement>("#app");

if (!root) {
  throw new Error("Elemento #app não encontrado.");
}

const appRoot = root;

const roles: Role[] = ["Admin", "Dentista", "Laboratório", "Estafeta"];
const orderNumber = "NML-2026-00142";
const patientRef = "PAC-84A2";
const deliveryDate = "30/04/2026";
const upperTeeth = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const lowerTeeth = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
const statuses: WorkState[] = [
  "Rascunho",
  "Aguarda Recolha",
  "Em Transporte",
  "No Laboratório",
  "Aguarda Produção",
  "Em Produção",
  "Controlo de Qualidade",
  "Aguarda Entrega",
  "Entregue",
];

const categoryTree: CategoryNode[] = [
  {
    level1: "Prótese Fixa",
    level2: "Coroa Total",
    level3: ["Zircónia Multilayer", "Ceramo-Metálica", "Full Zircon"],
  },
  {
    level1: "Prótese Fixa",
    level2: "Faceta",
    level3: ["Cerâmica", "Compósito"],
  },
  {
    level1: "Prótese Fixa",
    level2: "Inlay/Onlay",
    level3: ["Zircónia", "Cerâmica"],
  },
  {
    level1: "Prótese Removível",
    level2: "Esquelética",
    level3: ["Com grampos", "Com ataches"],
  },
  {
    level1: "Prótese Removível",
    level2: "Acrílica",
    level3: ["Total superior", "Total inferior"],
  },
  {
    level1: "Ortodontia",
    level2: "Contenção",
    level3: ["Fixa", "Removível"],
  },
  {
    level1: "Implantologia",
    level2: "Coroa sobre implante",
    level3: ["Zircónia", "Ceramo-Metálica"],
  },
];

const shades = ["A1", "A2", "A3", "B1", "B2", "C1", "D2", "3M2"];
const mounts = ["Unitário", "Solidário", "Ponte"];
const finishes = ["Direta", "Biscoito", "Metálico"];

let state: AppState = {
  role: "Admin",
  selectedTeeth: [21],
  level1: "Prótese Fixa",
  level2: "Coroa Total",
  level3: "Zircónia Multilayer",
  shade: "A2",
  mount: "Unitário",
  finish: "Direta",
  printMode: "fisica",
  orderState: "Aguarda Recolha",
  assignedTechnician: "Marta Silva",
  messageDraft: "",
  messages: [
    {
      author: "Dra. Sofia",
      text: "Paciente prefere finalização direta. Fotos intraorais anexadas.",
      time: "24/04 10:34",
    },
    {
      author: "Laboratório",
      text: "Recebido. Vamos validar cor A2 com VITA Classic antes da produção.",
      time: "24/04 10:51",
    },
  ],
  audit: [
    { event: "Pedido criado com odontograma e anexos", actor: "Dentista", time: "24/04 10:31" },
    { event: "Documento de transporte gerado", actor: "Sistema", time: "24/04 10:32" },
    { event: "Ordem de recolha enviada ao estafeta", actor: "Sistema", time: "24/04 10:33" },
  ],
  lastAnchor: "overview",
};

render(false);
registerServiceWorker();

function render(restoreScroll = true): void {
  const mainPanel = appRoot.querySelector<HTMLElement>(".workspace");
  const scrollTop = mainPanel?.scrollTop ?? 0;

  appRoot.innerHTML = `
    <aside class="sidebar" aria-label="Navegação principal">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">${icon("tooth")}</div>
        <div>
          <strong>Namelis Ops</strong>
          <span>SaaS laboratório dentário</span>
        </div>
      </div>

      <nav class="nav-list">
        ${navButton("overview", "Visão geral", "layout-dashboard")}
        ${navButton("request", "Novo pedido", "file-plus")}
        ${navButton("transport", "Transporte/PDF", "barcode")}
        ${navButton("courier", "PWA estafeta", "smartphone")}
        ${navButton("dentist", "Dentista", "messages")}
        ${navButton("lab", "Laboratório", "kanban")}
        ${navButton("legal", "Faturação/CE", "badge-check")}
        ${navButton("architecture", "Arquitetura", "database")}
      </nav>

      <div class="role-card">
        <span class="label">Role ativo</span>
        <div class="role-grid">
          ${roles
            .map(
              (role) => `
                <button class="role-button ${state.role === role ? "is-active" : ""}" data-role="${role}" type="button">
                  ${role}
                </button>
              `,
            )
            .join("")}
        </div>
      </div>
    </aside>

    <section class="workspace" aria-label="Área do protótipo">
      ${renderTopbar()}
      ${renderOverview()}
      ${renderRequestBuilder()}
      ${renderTransport()}
      ${renderCourierPwa()}
      ${renderDentistPanel()}
      ${renderLabPanel()}
      ${renderLegalPanel()}
      ${renderArchitecture()}
    </section>
  `;

  bindEvents();

  if (restoreScroll) {
    const nextPanel = appRoot.querySelector<HTMLElement>(".workspace");
    if (nextPanel) nextPanel.scrollTop = scrollTop;
  }
}

function renderTopbar(): string {
  return `
    <header class="topbar">
      <div>
        <p class="eyebrow">Protótipo Fase 1 + base para Fase 2</p>
        <h1>Gestão completa do ciclo Namelis</h1>
      </div>
      <div class="topbar-actions">
        <button class="ghost-button" data-anchor="architecture" type="button">${icon("database")} Stack Laravel</button>
        <button class="primary-button" data-action="confirm-order" type="button">${icon("send")} Simular pedido</button>
      </div>
    </header>
  `;
}

function renderOverview(): string {
  const physicalState = state.printMode === "fisica" ? "Ordem de recolha automática" : "Entrada direta na produção";
  return `
    <section id="overview" class="section-grid section-grid-wide">
      <article class="panel overview-panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Demonstração executável</p>
            <h2>O protótipo cobre os fluxos críticos pedidos no briefing</h2>
          </div>
          <span class="status-pill status-${slugify(state.orderState)}">${state.orderState}</span>
        </div>
        <div class="metric-grid">
          ${metricCard("Pedido ativo", orderNumber, "Criado pelo dentista com odontograma")}
          ${metricCard("Dentes", selectedTeethLabel(), `${state.mount} · ${state.finish}`)}
          ${metricCard("Produção", `${state.level2}`, `${state.level3} · cor ${state.shade}`)}
          ${metricCard("Logística", physicalState, "PWA, scan, timeline e audit log")}
        </div>
        <div class="workflow-strip" aria-label="Fluxo operacional demonstrado">
          <span>${icon("file-plus")} Dentista cria pedido</span>
          <span>${icon("barcode")} PDF e código único</span>
          <span>${icon("truck")} Estafeta faz scan</span>
          <span>${icon("kanban")} Laboratório produz</span>
          <span>${icon("badge-check")} CE e faturação</span>
        </div>
      </article>

      <article class="panel requirement-panel">
        <div class="section-heading compact-heading">
          <div>
            <p class="eyebrow">Mapa de requisitos</p>
            <h2>MVP demonstrado</h2>
          </div>
        </div>
        <div class="checklist">
          ${checkItem("Roles", "Admin, laboratório, dentista e estafeta com troca de contexto.")}
          ${checkItem("Odontograma", "SVG interativo com 32 dentes e árvore de decisão configurável.")}
          ${checkItem("Transporte", "PDF A4 dobrável com código de barras e moradas.")}
          ${checkItem("PWA", "Fluxo mobile com scan, PIN e atualização de estado.")}
          ${checkItem("Legal", "Fatura, SAF-T, certificado CE e rastreabilidade preparados.")}
        </div>
      </article>
    </section>
  `;
}

function renderRequestBuilder(): string {
  return `
    <section id="request" class="section-grid section-grid-wide">
      <article class="panel request-panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Módulo central</p>
            <h2>Criação de pedido com odontograma interativo</h2>
          </div>
          <button class="ghost-button" data-action="clear-teeth" type="button">${icon("rotate")} Limpar</button>
        </div>

        <div class="odontogram-shell">
          ${renderOdontogram()}
          <div class="legend-row">
            <span><i class="legend-box selected"></i> Selecionado</span>
            <span><i class="legend-box available"></i> Disponível</span>
            <span><i class="legend-box locked"></i> Regra por posição</span>
          </div>
        </div>
      </article>

      <article class="panel form-panel">
        <div class="section-heading compact-heading">
          <div>
            <p class="eyebrow">Árvore dinâmica</p>
            <h2>Configuração do trabalho</h2>
          </div>
        </div>

        ${renderDecisionControls()}
        ${renderSegment("Tipo de montagem", "mount", mounts, state.mount)}
        ${renderSegment("Etapa de finalização", "finish", finishes, state.finish)}
        ${renderShadePicker()}
        ${renderPrintMode()}

        <label class="field">
          <span>Notas clínicas</span>
          <textarea data-field="notes" rows="3" placeholder="Ex.: linha cervical, gengiva, prova de biscoito...">Paciente prefere finalização direta. Conferir contacto proximal.</textarea>
        </label>

        <div class="upload-grid">
          <div class="upload-tile">${icon("image")} 6 fotos JPG/PNG</div>
          <div class="upload-tile">${icon("cube")} ficheiro STL anexado</div>
          <div class="upload-tile">${icon("calendar")} entrega ${deliveryDate}</div>
        </div>
      </article>
    </section>
  `;
}

function renderDecisionControls(): string {
  const level1Options = unique(categoryTree.map((node) => node.level1));
  const level2Options = unique(categoryTree.filter((node) => node.level1 === state.level1).map((node) => node.level2));
  const level3Options =
    categoryTree.find((node) => node.level1 === state.level1 && node.level2 === state.level2)?.level3 ?? [];

  return `
    <div class="decision-grid">
      ${renderOptionGroup("Nível 1", "level1", level1Options, state.level1)}
      ${renderOptionGroup("Nível 2", "level2", level2Options, state.level2)}
      ${renderOptionGroup("Material", "level3", level3Options, state.level3)}
    </div>
  `;
}

function renderOptionGroup(label: string, level: DecisionLevel, options: string[], active: string): string {
  return `
    <div class="option-group">
      <span class="label">${label}</span>
      <div class="chip-grid">
        ${options
          .map(
            (option) => `
              <button class="chip ${active === option ? "is-active" : ""}" data-option-level="${level}" data-option-value="${escapeAttr(option)}" type="button">
                ${option}
              </button>
            `,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderSegment(label: string, key: "mount" | "finish", options: string[], active: string): string {
  return `
    <div class="option-group">
      <span class="label">${label}</span>
      <div class="segmented">
        ${options
          .map(
            (option) => `
              <button class="${active === option ? "is-active" : ""}" data-segment-key="${key}" data-segment-value="${escapeAttr(option)}" type="button">
                ${option}
              </button>
            `,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderShadePicker(): string {
  return `
    <div class="option-group">
      <span class="label">Teintier visual</span>
      <div class="shade-row">
        ${shades
          .map(
            (shade, index) => `
              <button class="shade-chip ${state.shade === shade ? "is-active" : ""}" style="--shade-index:${index}" data-shade="${shade}" type="button">
                ${shade}
              </button>
            `,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderPrintMode(): string {
  return `
    <div class="print-mode-grid">
      <button class="print-card ${state.printMode === "digital" ? "is-active" : ""}" data-print-mode="digital" type="button">
        ${icon("cloud-upload")}
        <strong>Impressão digital</strong>
        <span>STL/OBJ ou URL externa. Estado inicial: Aguarda Produção.</span>
      </button>
      <button class="print-card ${state.printMode === "fisica" ? "is-active" : ""}" data-print-mode="fisica" type="button">
        ${icon("truck")}
        <strong>Impressão física</strong>
        <span>Cria ordem de recolha para estafeta. Estado inicial: Aguarda Recolha.</span>
      </button>
    </div>
  `;
}

function renderOdontogram(): string {
  const upper = upperTeeth.map((tooth, index) => toothNode(tooth, index, "upper")).join("");
  const lower = lowerTeeth.map((tooth, index) => toothNode(tooth, index, "lower")).join("");

  return `
    <svg class="odontogram" viewBox="0 0 660 300" role="img" aria-label="Odontograma FDI interativo">
      <path class="arch-guide" d="M52 118 C154 28 506 28 608 118" />
      <path class="arch-guide" d="M52 182 C154 272 506 272 608 182" />
      ${upper}
      ${lower}
      <text class="arch-label" x="330" y="146" text-anchor="middle">maxila</text>
      <text class="arch-label" x="330" y="171" text-anchor="middle">mandíbula</text>
    </svg>
  `;
}

function toothNode(tooth: number, index: number, row: "upper" | "lower"): string {
  const x = 36 + index * 39;
  const curve = Math.abs(index - 7.5) * 3.2;
  const y = row === "upper" ? 58 + curve : 206 - curve;
  const selected = state.selectedTeeth.includes(tooth);
  const available = isToothCompatible(tooth);
  const className = ["tooth", selected ? "is-selected" : "", available ? "" : "is-locked"].join(" ");
  const crown =
    row === "upper"
      ? `M${x} ${y + 22} C${x - 3} ${y + 5} ${x + 7} ${y} ${x + 16} ${y} C${x + 25} ${y} ${x + 35} ${y + 5} ${x + 32} ${y + 22} L${x + 27} ${y + 48} C${x + 24} ${y + 59} ${x + 8} ${y + 59} ${x + 5} ${y + 48} Z`
      : `M${x} ${y + 34} C${x - 3} ${y + 51} ${x + 7} ${y + 56} ${x + 16} ${y + 56} C${x + 25} ${y + 56} ${x + 35} ${y + 51} ${x + 32} ${y + 34} L${x + 27} ${y + 8} C${x + 24} ${y - 3} ${x + 8} ${y - 3} ${x + 5} ${y + 8} Z`;

  return `
    <g class="${className}" data-tooth="${tooth}" tabindex="0" role="button" aria-label="Dente ${tooth}">
      <path d="${crown}" />
      <text x="${x + 16}" y="${row === "upper" ? y + 29 : y + 37}" text-anchor="middle">${tooth}</text>
    </g>
  `;
}

function renderTransport(): string {
  return `
    <section id="transport" class="section-grid">
      <article class="panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">PDF server-side</p>
            <h2>Documento A4 dobrável com código único</h2>
          </div>
          <button class="ghost-button" data-action="print-pdf" type="button">${icon("download")} Gerar PDF</button>
        </div>
        <div class="pdf-preview" aria-label="Prévia de documento A4 dobrável">
          <div class="fold-line vertical"></div>
          <div class="fold-line horizontal"></div>
          <section>
            <span class="label">Origem</span>
            <strong>Clínica Atlântico Dental</strong>
            <p>Rua da Junqueira 43<br />4490-519 Póvoa de Varzim</p>
          </section>
          <section>
            <span class="label">Destino</span>
            <strong>Namelis</strong>
            <p>Laboratório de Prótese Dentária<br />Póvoa de Varzim, Portugal</p>
          </section>
          <section>
            <span class="label">Resumo</span>
            <strong>${state.level2} · ${selectedTeethLabel()}</strong>
            <p>${state.level3}, cor ${state.shade}, ${state.finish}. Referência ${patientRef}.</p>
          </section>
          <section class="barcode-zone">
            <span class="label">Pedido</span>
            <strong>${orderNumber}</strong>
            ${renderBarcode(orderNumber)}
          </section>
        </div>
      </article>

      <article class="panel">
        <div class="section-heading compact-heading">
          <div>
            <p class="eyebrow">Estado em tempo real</p>
            <h2>Timeline auditável</h2>
          </div>
        </div>
        ${renderTimeline()}
        <div class="audit-list">
          ${state.audit
            .slice()
            .reverse()
            .map(
              (item) => `
                <div class="audit-item">
                  <strong>${item.event}</strong>
                  <span>${item.actor} · ${item.time}</span>
                </div>
              `,
            )
            .join("")}
        </div>
      </article>
    </section>
  `;
}

function renderCourierPwa(): string {
  return `
    <section id="courier" class="section-grid">
      <article class="panel courier-copy">
        <div class="section-heading compact-heading">
          <div>
            <p class="eyebrow">PWA mobile</p>
            <h2>Estafeta com rota, PIN e leitura de código</h2>
          </div>
        </div>
        <div class="feature-list">
          ${featureItem("Acesso simples", "Link seguro ou PIN, sem app nativa.")}
          ${featureItem("Câmara", "Preparado para ZXing/QuaggaJS no browser.")}
          ${featureItem("Sincronização", "Cada scan cria evento e atualiza dentista e laboratório.")}
          ${featureItem("Offline-first", "Service worker e cache básico para rota do dia.")}
        </div>
      </article>

      <article class="phone-frame" aria-label="Mockup mobile do estafeta">
        <div class="phone-top">
          <span>09:42</span>
          <strong>Namelis Route</strong>
          <span>PIN ok</span>
        </div>
        <div class="scan-card">
          <div class="scan-corners"></div>
          ${renderQr(orderNumber)}
          <button class="primary-button full-width" data-action="scan-next" type="button">${icon("scan")} Simular scan</button>
        </div>
        <div class="route-list">
          <div class="route-item is-active">
            <span>1</span>
            <div>
              <strong>Clínica Atlântico Dental</strong>
              <small>${state.orderState} · ${orderNumber}</small>
            </div>
          </div>
          <div class="route-item">
            <span>2</span>
            <div>
              <strong>Namelis Laboratório</strong>
              <small>Entrega prevista 11:20</small>
            </div>
          </div>
        </div>
        <div class="quick-actions">
          <button data-courier-state="Em Transporte" type="button">Recolhido</button>
          <button data-courier-state="No Laboratório" type="button">No lab</button>
          <button data-courier-state="Entregue" type="button">Entregue</button>
        </div>
      </article>
    </section>
  `;
}

function renderDentistPanel(): string {
  return `
    <section id="dentist" class="section-grid">
      <article class="panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Portal do dentista</p>
            <h2>Acompanhamento, preço estimado e mensagens</h2>
          </div>
          <span class="price-tag">€ 148,00 estimado</span>
        </div>
        <div class="order-table" role="table" aria-label="Pedidos do dentista">
          ${tableRow(orderNumber, "Clínica Atlântico Dental", state.orderState, selectedTeethLabel())}
          ${tableRow("NML-2026-00131", "Clínica Atlântico Dental", "Controlo de Qualidade", "11, 12")}
          ${tableRow("NML-2026-00122", "Clínica Atlântico Dental", "Entregue", "36")}
        </div>
      </article>

      <article class="panel">
        <div class="section-heading compact-heading">
          <div>
            <p class="eyebrow">Discussão por caso</p>
            <h2>Mensagens e anexos</h2>
          </div>
        </div>
        <div class="message-list">
          ${state.messages
            .map(
              (message) => `
                <div class="message">
                  <strong>${message.author}</strong>
                  <p>${escapeHtml(message.text)}</p>
                  <span>${message.time}</span>
                </div>
              `,
            )
            .join("")}
        </div>
        <div class="message-composer">
          <input data-field="message" value="${escapeAttr(state.messageDraft)}" placeholder="Escrever atualização clínica..." />
          <button class="primary-button" data-action="send-message" type="button">${icon("send")} Enviar</button>
        </div>
      </article>
    </section>
  `;
}

function renderLabPanel(): string {
  return `
    <section id="lab" class="section-grid section-grid-wide">
      <article class="panel kanban-panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Gestão de produção</p>
            <h2>Fila por estado, técnico e data de entrega</h2>
          </div>
          <button class="ghost-button" data-action="advance-lab" type="button">${icon("arrow-right")} Avançar produção</button>
        </div>
        <div class="filter-row">
          <span>Data: ${deliveryDate}</span>
          <span>Tipo: ${state.level1}</span>
          <span>Técnico: ${state.assignedTechnician}</span>
        </div>
        <div class="kanban-grid">
          ${kanbanColumn("No Laboratório", state.orderState === "No Laboratório" ? [orderNumber] : ["NML-2026-00139"])}
          ${kanbanColumn("Em Produção", state.orderState === "Em Produção" ? [orderNumber] : ["NML-2026-00137"])}
          ${kanbanColumn(
            "Controlo de Qualidade",
            state.orderState === "Controlo de Qualidade" ? [orderNumber] : ["NML-2026-00131"],
          )}
          ${kanbanColumn("Aguarda Entrega", state.orderState === "Aguarda Entrega" ? [orderNumber] : ["NML-2026-00128"])}
        </div>
      </article>

      <article class="panel">
        <div class="section-heading compact-heading">
          <div>
            <p class="eyebrow">Detalhe técnico</p>
            <h2>Ficheiros, notas internas e lotes</h2>
          </div>
        </div>
        <div class="technical-grid">
          ${technicalTile("STL", "scan-maxila-24-04.stl", "Visualizador 3D no MVP")}
          ${technicalTile("Fotos", "6 imagens clínicas", "Galeria por pedido")}
          ${technicalTile("Lote", "ZIR-ML-0426-17", "Rastreabilidade CE")}
          ${technicalTile("Nota interna", "Conferir oclusão antes do QC", "Não visível ao dentista")}
        </div>
      </article>
    </section>
  `;
}

function renderLegalPanel(): string {
  return `
    <section id="legal" class="section-grid">
      <article class="panel">
        <div class="section-heading compact-heading">
          <div>
            <p class="eyebrow">Fase 2 preparada</p>
            <h2>Faturação, SAF-T e CE</h2>
          </div>
        </div>
        <div class="document-grid">
          ${documentCard("Fatura PDF", "Numeração sequencial, IVA 23%, dados da clínica e Namelis.", "INV-2026-0042")}
          ${documentCard("SAF-T (PT)", "Exportação ou integração com Moloni/InvoiceExpress certificado.", "XML pronto")}
          ${documentCard("Certificado CE", "Reg. UE 2017/745, materiais, lotes e médico prescritor.", "CE-00142")}
        </div>
      </article>

      <article class="panel">
        <div class="section-heading compact-heading">
          <div>
            <p class="eyebrow">Compliance by design</p>
            <h2>RGPD, segurança e auditoria</h2>
          </div>
        </div>
        <div class="security-list">
          ${featureItem("Dados sensíveis", "Paciente referenciado por código interno; sem dados em URL ou logs.")}
          ${featureItem("Audit log", "Histórico imutável de estados, anexos, lotes e utilizadores.")}
          ${featureItem("Backups", "VPS Linux com backups diários, HTTPS Let's Encrypt e .env documentado.")}
          ${featureItem("Testes", "Fluxos críticos: pedido, PDF, barcode e mudança de estado.")}
        </div>
      </article>
    </section>
  `;
}

function renderArchitecture(): string {
  return `
    <section id="architecture" class="section-grid section-grid-wide">
      <article class="panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Stack proposta</p>
            <h2>Laravel modular, API-first e sem lock-in</h2>
          </div>
        </div>
        <div class="stack-grid">
          ${stackCard("Frontend", "Blade + Livewire/Alpine ou React API", "Interface responsiva, PWA e painéis por role.")}
          ${stackCard("Backend", "Laravel + Sanctum/Breeze", "Policies, filas, eventos, notificações e PDF server-side.")}
          ${stackCard("Dados", "PostgreSQL ou MySQL", "Pedidos, clínicas, lotes, invoices, audit log e mensagens.")}
          ${stackCard("Deploy", "VPS Linux + Forge/manual", "Git, CI básico, backups, .env.example e documentação.")}
        </div>
      </article>

      <article class="panel">
        <div class="section-heading compact-heading">
          <div>
            <p class="eyebrow">Modelo relacional</p>
            <h2>Entidades principais</h2>
          </div>
        </div>
        <div class="er-map">
          ${entityBox("clinics", "users, addresses")}
          ${entityBox("orders", "teeth, category, shade")}
          ${entityBox("transports", "barcode, route, scans")}
          ${entityBox("production_jobs", "technician, QC")}
          ${entityBox("invoices", "SAF-T, totals")}
          ${entityBox("ce_certificates", "materials, lots")}
          ${entityBox("audit_logs", "immutable events")}
        </div>
      </article>
    </section>
  `;
}

function renderTimeline(): string {
  const currentIndex = statuses.indexOf(state.orderState);
  return `
    <div class="timeline">
      ${statuses
        .filter((status) => status !== "Aguarda Produção" || state.printMode === "digital")
        .map((status) => {
          const statusIndex = statuses.indexOf(status);
          const complete = statusIndex < currentIndex;
          const active = status === state.orderState;
          return `
            <div class="timeline-step ${complete ? "is-complete" : ""} ${active ? "is-active" : ""}">
              <i></i>
              <span>${status}</span>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function navButton(anchor: string, label: string, iconName: string): string {
  return `
    <button class="nav-button ${state.lastAnchor === anchor ? "is-active" : ""}" data-anchor="${anchor}" type="button">
      ${icon(iconName)}
      <span>${label}</span>
    </button>
  `;
}

function metricCard(label: string, value: string, note: string): string {
  return `
    <div class="metric-card">
      <span>${label}</span>
      <strong>${value}</strong>
      <small>${note}</small>
    </div>
  `;
}

function checkItem(title: string, body: string): string {
  return `
    <div class="check-item">
      ${icon("check")}
      <div>
        <strong>${title}</strong>
        <span>${body}</span>
      </div>
    </div>
  `;
}

function featureItem(title: string, body: string): string {
  return `
    <div class="feature-item">
      <strong>${title}</strong>
      <span>${body}</span>
    </div>
  `;
}

function tableRow(id: string, clinic: string, status: WorkState, teeth: string): string {
  return `
    <div class="table-row" role="row">
      <strong>${id}</strong>
      <span>${clinic}</span>
      <span>${teeth}</span>
      <span class="status-pill status-${slugify(status)}">${status}</span>
    </div>
  `;
}

function kanbanColumn(title: WorkState, cards: string[]): string {
  return `
    <div class="kanban-column">
      <strong>${title}</strong>
      ${cards
        .map(
          (card) => `
            <div class="kanban-card">
              <span>${card}</span>
              <small>${state.level2} · ${selectedTeethLabel()}</small>
            </div>
          `,
        )
        .join("")}
    </div>
  `;
}

function technicalTile(label: string, title: string, body: string): string {
  return `
    <div class="technical-tile">
      <span>${label}</span>
      <strong>${title}</strong>
      <small>${body}</small>
    </div>
  `;
}

function documentCard(title: string, body: string, code: string): string {
  return `
    <div class="document-card">
      <span>${code}</span>
      <strong>${title}</strong>
      <p>${body}</p>
    </div>
  `;
}

function stackCard(label: string, title: string, body: string): string {
  return `
    <div class="stack-card">
      <span>${label}</span>
      <strong>${title}</strong>
      <small>${body}</small>
    </div>
  `;
}

function entityBox(title: string, body: string): string {
  return `
    <div class="entity-box">
      <strong>${title}</strong>
      <span>${body}</span>
    </div>
  `;
}

function renderBarcode(value: string): string {
  const bars = value
    .split("")
    .flatMap((char) => char.charCodeAt(0).toString(2).padStart(8, "0").split(""))
    .slice(0, 72);
  let x = 8;
  const rects = bars
    .map((bit, index) => {
      const width = bit === "1" ? 3 : 1;
      const rect = `<rect x="${x}" y="8" width="${width}" height="${index % 5 === 0 ? 54 : 46}" />`;
      x += width + 2;
      return rect;
    })
    .join("");

  return `
    <svg class="barcode" viewBox="0 0 230 72" role="img" aria-label="Código de barras do pedido">
      ${rects}
      <text x="115" y="68" text-anchor="middle">${value}</text>
    </svg>
  `;
}

function renderQr(value: string): string {
  const chars = value.split("").map((char) => char.charCodeAt(0));
  const cells = Array.from({ length: 49 }, (_, index) => (chars[index % chars.length] + index * 7) % 3 !== 0);

  return `
    <div class="qr-grid" aria-label="QR Code ilustrativo">
      ${cells.map((filled) => `<i class="${filled ? "is-filled" : ""}"></i>`).join("")}
    </div>
  `;
}

function bindEvents(): void {
  appRoot.querySelectorAll<HTMLButtonElement>("[data-anchor]").forEach((button) => {
    button.addEventListener("click", () => {
      const anchor = button.dataset.anchor ?? "overview";
      state = { ...state, lastAnchor: anchor };
      render(false);
      scrollToAnchor(anchor, "smooth");
    });
  });

  appRoot.querySelectorAll<HTMLButtonElement>("[data-role]").forEach((button) => {
    button.addEventListener("click", () => {
      state = { ...state, role: button.dataset.role as Role };
      pushAudit(`Contexto alterado para ${state.role}`, "Admin");
      render();
    });
  });

  appRoot.querySelectorAll<SVGGElement>("[data-tooth]").forEach((toothNodeElement) => {
    toothNodeElement.addEventListener("click", () => {
      const tooth = Number(toothNodeElement.dataset.tooth);
      toggleTooth(tooth);
    });
    toothNodeElement.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const tooth = Number(toothNodeElement.dataset.tooth);
        toggleTooth(tooth);
      }
    });
  });

  appRoot.querySelectorAll<HTMLButtonElement>("[data-option-level]").forEach((button) => {
    button.addEventListener("click", () => {
      const level = button.dataset.optionLevel as DecisionLevel;
      const value = button.dataset.optionValue ?? "";
      updateDecision(level, value);
    });
  });

  appRoot.querySelectorAll<HTMLButtonElement>("[data-segment-key]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.segmentKey as "mount" | "finish";
      const value = button.dataset.segmentValue ?? "";
      state = { ...state, [key]: value };
      render();
    });
  });

  appRoot.querySelectorAll<HTMLButtonElement>("[data-shade]").forEach((button) => {
    button.addEventListener("click", () => {
      state = { ...state, shade: button.dataset.shade ?? state.shade };
      render();
    });
  });

  appRoot.querySelectorAll<HTMLButtonElement>("[data-print-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      const printMode = button.dataset.printMode as PrintMode;
      const orderState: WorkState = printMode === "digital" ? "Aguarda Produção" : "Aguarda Recolha";
      state = { ...state, printMode, orderState };
      pushAudit(printMode === "digital" ? "Impressão digital anexada" : "Ordem de recolha criada", "Sistema");
      render();
    });
  });

  appRoot.querySelectorAll<HTMLButtonElement>("[data-courier-state]").forEach((button) => {
    button.addEventListener("click", () => {
      const orderState = button.dataset.courierState as WorkState;
      state = { ...state, orderState };
      pushAudit(`Scan confirmado: ${orderState}`, "Estafeta");
      renderAt("courier");
    });
  });

  appRoot.querySelector<HTMLInputElement>("[data-field='message']")?.addEventListener("input", (event) => {
    const target = event.target as HTMLInputElement;
    state = { ...state, messageDraft: target.value };
  });

  appRoot.querySelector<HTMLButtonElement>("[data-action='send-message']")?.addEventListener("click", () => {
    const text = state.messageDraft.trim();
    if (!text) return;
    state = {
      ...state,
      messageDraft: "",
      messages: [...state.messages, { author: state.role, text, time: currentTimeLabel() }],
    };
    pushAudit("Mensagem adicionada ao caso", state.role);
    renderAt("dentist");
  });

  appRoot.querySelectorAll<HTMLButtonElement>("[data-action]").forEach((button) => {
    button.addEventListener("click", () => handleAction(button.dataset.action ?? ""));
  });
}

function handleAction(action: string): void {
  if (action === "clear-teeth") {
    state = { ...state, selectedTeeth: [] };
    renderAt("request");
    return;
  }

  if (action === "confirm-order") {
    const orderState: WorkState = state.printMode === "digital" ? "Aguarda Produção" : "Aguarda Recolha";
    state = { ...state, orderState };
    pushAudit(`Pedido ${orderNumber} confirmado`, state.role);
    renderAt("overview");
    return;
  }

  if (action === "print-pdf") {
    pushAudit("PDF A4 dobrável enviado para fila server-side", "Sistema");
    renderAt("transport");
    return;
  }

  if (action === "scan-next") {
    state = { ...state, orderState: nextCourierState(state.orderState) };
    pushAudit(`Scan PWA atualizou para ${state.orderState}`, "Estafeta");
    renderAt("courier");
    return;
  }

  if (action === "advance-lab") {
    state = { ...state, orderState: nextLabState(state.orderState) };
    pushAudit(`Produção avançou para ${state.orderState}`, "Laboratório");
    renderAt("lab");
  }
}

function toggleTooth(tooth: number): void {
  const exists = state.selectedTeeth.includes(tooth);
  const selectedTeeth = exists
    ? state.selectedTeeth.filter((item) => item !== tooth)
    : [...state.selectedTeeth, tooth].sort((left, right) => left - right);
  state = { ...state, selectedTeeth };
  renderAt("request");
}

function updateDecision(level: DecisionLevel, value: string): void {
  if (level === "level1") {
    const firstNode = categoryTree.find((node) => node.level1 === value) ?? categoryTree[0];
    state = { ...state, level1: value, level2: firstNode.level2, level3: firstNode.level3[0] };
  } else if (level === "level2") {
    const firstNode =
      categoryTree.find((node) => node.level1 === state.level1 && node.level2 === value) ?? categoryTree[0];
    state = { ...state, level2: value, level3: firstNode.level3[0] };
  } else {
    state = { ...state, level3: value };
  }

  renderAt("request");
}

function renderAt(anchor: string): void {
  state = { ...state, lastAnchor: anchor };
  render(false);
  scrollToAnchor(anchor, "auto");
  requestAnimationFrame(() => scrollToAnchor(anchor, "auto"));
}

function scrollToAnchor(anchor: string, behavior: ScrollBehavior): void {
  const workspace = appRoot.querySelector<HTMLElement>(".workspace");
  const target = appRoot.querySelector<HTMLElement>(`#${anchor}`);
  if (workspace && target) {
    const workspaceTop = workspace.getBoundingClientRect().top;
    const targetTop = target.getBoundingClientRect().top;
    const nextTop = targetTop - workspaceTop + workspace.scrollTop - 14;
    workspace.scrollTo({ top: Math.max(nextTop, 0), behavior });
  }
}

function nextCourierState(current: WorkState): WorkState {
  if (current === "Aguarda Recolha") return "Em Transporte";
  if (current === "Em Transporte") return "No Laboratório";
  if (current === "Aguarda Entrega") return "Entregue";
  if (current === "No Laboratório") return "Em Produção";
  return "Aguarda Recolha";
}

function nextLabState(current: WorkState): WorkState {
  if (current === "No Laboratório" || current === "Aguarda Produção" || current === "Aguarda Recolha") {
    return "Em Produção";
  }
  if (current === "Em Produção") return "Controlo de Qualidade";
  if (current === "Controlo de Qualidade") return "Aguarda Entrega";
  if (current === "Aguarda Entrega") return "Entregue";
  return "No Laboratório";
}

function pushAudit(event: string, actor: string): void {
  state = {
    ...state,
    audit: [...state.audit, { event, actor, time: currentTimeLabel() }].slice(-8),
  };
}

function currentTimeLabel(): string {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

function selectedTeethLabel(): string {
  return state.selectedTeeth.length > 0 ? state.selectedTeeth.join(", ") : "sem seleção";
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function isToothCompatible(tooth: number): boolean {
  if (state.level1 === "Ortodontia") return true;
  if (state.level1 === "Implantologia") return ![18, 28, 38, 48].includes(tooth);
  if (state.level2 === "Faceta") return tooth < 34 || tooth > 44;
  return true;
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttr(value: string): string {
  return escapeHtml(value);
}

function registerServiceWorker(): void {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/namelis-sw.js").catch(() => undefined);
  }
}

function icon(name: string): string {
  const paths: Record<string, string> = {
    "arrow-right": '<path d="M5 12h14" /><path d="m13 6 6 6-6 6" />',
    barcode:
      '<path d="M4 7v10" /><path d="M7 7v10" /><path d="M11 7v10" /><path d="M17 7v10" /><path d="M20 7v10" /><path d="M14 7v10" />',
    "badge-check": '<path d="M8 12.5 10.5 15 16 9" /><path d="M12 3 4 7v6c0 4 3 7 8 8 5-1 8-4 8-8V7Z" />',
    calendar:
      '<path d="M8 2v4" /><path d="M16 2v4" /><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18" />',
    check: '<path d="m5 12 4 4L19 6" />',
    "cloud-upload":
      '<path d="M12 13v8" /><path d="m8 17 4-4 4 4" /><path d="M20 16.5A4.5 4.5 0 0 0 16 10a6 6 0 0 0-11 3 4 4 0 0 0 1 7h2" />',
    cube: '<path d="m21 8-9-5-9 5 9 5Z" /><path d="M3 8v8l9 5 9-5V8" /><path d="M12 13v8" />',
    database:
      '<ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" /><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />',
    download: '<path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />',
    "file-plus": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6" /><path d="M12 11v6" /><path d="M9 14h6" />',
    image:
      '<rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8" cy="10" r="2" /><path d="m21 15-5-5L5 19" />',
    kanban:
      '<rect x="3" y="4" width="5" height="16" rx="1" /><rect x="10" y="4" width="5" height="10" rx="1" /><rect x="17" y="4" width="4" height="13" rx="1" />',
    "layout-dashboard":
      '<rect x="3" y="3" width="8" height="8" rx="1" /><rect x="13" y="3" width="8" height="5" rx="1" /><rect x="13" y="10" width="8" height="11" rx="1" /><rect x="3" y="13" width="8" height="8" rx="1" />',
    messages:
      '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" /><path d="M8 9h8" /><path d="M8 13h5" />',
    rotate:
      '<path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 3v7h-7" />',
    scan:
      '<path d="M4 7V5a1 1 0 0 1 1-1h2" /><path d="M17 4h2a1 1 0 0 1 1 1v2" /><path d="M20 17v2a1 1 0 0 1-1 1h-2" /><path d="M7 20H5a1 1 0 0 1-1-1v-2" /><path d="M7 12h10" />',
    send: '<path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" />',
    smartphone:
      '<rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" />',
    tooth:
      '<path d="M7 3c2-1 3 1 5 1s3-2 5-1c3 1 4 5 2 9-1 2-1 8-4 8-2 0-1-5-3-5s-1 5-3 5c-3 0-3-6-4-8-2-4-1-8 2-9Z" />',
    truck:
      '<path d="M3 7h11v8H3z" /><path d="M14 10h4l3 3v2h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" />',
  };

  return `
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      ${paths[name] ?? paths.check}
    </svg>
  `;
}
