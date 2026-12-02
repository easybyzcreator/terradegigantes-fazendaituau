export enum AppTab {
  HOME = 'inicio',
  FAZENDA = 'fazenda',
  TURISMO = 'turismo',
  CARDAPIO = 'cardapio',
  AGENDAMENTO = 'agendamento'
}

export type BookingStatus = 'Pendente' | 'Confirmado' | 'Concluído' | 'Cancelado';

export interface BookingData {
  id?: string;
  createdAt?: string;
  status?: BookingStatus;
  dataAgendamento: string;
  agenciaOuDireto: 'Agência' | 'Direto';
  responsavel: string;
  telefone: string;
  email: string;
  nomeEscola: string;
  pacoteEscolhido: string;
  horario: string;
  faixaEtaria: string;
  // Números Previstos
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
  formaPagamento: 'Dinheiro' | 'Cheque' | 'Depósito';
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
  ativo: boolean;
}

