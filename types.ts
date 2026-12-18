export enum AppTab {
  FAZENDA = 'fazenda',
  TURISMO = 'turismo',
  EVENTOS = 'eventos',
  CAFE_COLONIAL = 'cafe-colonial',
  AGENDAMENTO = 'agendamento',
}

export type BookingStatus = 'Pendente' | 'Confirmado' | 'Concluído' | 'Cancelado';

export type BookingCategory =
  | 'pedagogico_escola'
  | 'pedagogico_agencia'
  | 'eventos'
  | 'cafe_colonial';

export type AvailabilityCategory = 'pedagogico' | 'eventos' | 'cafe_colonial';

export type PaymentMethod = 'Dinheiro' | 'Cheque' | 'Depósito' | 'PIX' | 'Cartão';

export type PackageAudience = 'escola' | 'agencia' | 'ambos';

export interface BookingData {
  id?: string;
  ownerUid?: string;
  createdAt?: string;
  status?: BookingStatus;
  bookingCategory?: BookingCategory;
  agencyName?: string;
  agencyCode?: string;
  dataAgendamento: string;
  agenciaOuDireto: 'Agência' | 'Direto';
  responsavel: string;
  telefone: string;
  email: string;
  nomeEscola: string;
  pacoteEscolhido: string;
  horario: string;
  faixaEtaria: string;
  // Campos específicos para Eventos & Café Colonial
  tipoEvento?: string;
  duracaoEvento?: string;
  convidadosCriancas?: number;
  convidadosAdultos?: number;
  // Números Previstos (Pedagógico)
  numPrevistos: {
    alunos: number;
    professores: number;
    monitores: number;
    motoristas: number;
  };
  // Números Reais (Preenchimento no dia - exclusivo Admin)
  numReais: {
    alunos: number;
    professores: number;
    monitores: number;
    motoristas: number;
  };
  cortesias: string;
  // Valores Combinados
  valoresCombinados: {
    alunos: number;
    professores: number;
    monitores: number;
    motoristas: number;
  };
  // Valores Pagos (No dia - exclusivo Admin)
  valoresPagos: {
    alunos: number;
    professores: number;
    total: number;
  };
  formaPagamento: PaymentMethod;
  observacoes: string;
  bandejaLegumes: 'SIM' | 'NÃO';
  restricoesAlimentares: string;
  assinaturaConfirmacao: string; // Base64 image
  assinaturaEvento: string; // Base64 image (exclusivo Admin)
}

export interface AvailabilityDay {
  date: string; // DD/MM/YYYY
  enabled: boolean;
  horarios: string[];
}

export interface DateOccupancy {
  date: string; // DD/MM/YYYY
  pedagogicoCount: number; // alunos + professores + monitores (exclui cancelados)
  eventosBooked: boolean;
  eventosHorarios: string[];
  cafeBookedCount: number;
  updatedAt: string;
}

export interface PackageOption {
  id: string;
  nome: string;
  descricaoRoteiro: string;
  refeicoes: string;
  valorAluno: number;
  valorProfessor: number;
  valorMonitor: number;
  valorMotorista: number;
  cortesias?: string;
  observacaoValor?: string;
  publicoAlvo?: PackageAudience;
  ativo: boolean;
}

export interface AgencyAccess {
  id: string;
  nomeAgencia: string;
  responsavel: string;
  telefone: string;
  email: string;
  codigo: string;
  ativo: boolean;
  observacoes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AgencyRequest {
  id: string;
  nomeAgencia: string;
  responsavel: string;
  telefone: string;
  email: string;
  status: 'Pendente' | 'Aprovado' | 'Recusado';
  createdAt: string;
}

export interface AdminSettings {
  adminWhatsappAgencias: string;
}

export interface SitePageContent {
  id: 'eventos' | 'cafe_colonial';
  titulo: string;
  subtitulo: string;
  descricao: string;
  destaques: string[];
  horariosInfo: string;
  valoresInfo: string;
  whatsappReserva: string;
  imagens: string[];
  videos: string[];
}

export interface FinanceTransaction {
  id: string;
  tipo: 'Entrada' | 'Saída';
  categoria: string;
  descricao: string;
  valor: number;
  data: string; // DD/MM/YYYY
  formaPagamento: PaymentMethod | 'Transferência';
  bookingId?: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  nome: string;
  categoria: string;
  quantidade: number;
  unidade: string;
  estoqueMinimo: number;
  custoUnitario: number;
  updatedAt: string;
}
