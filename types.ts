
export enum AppTab {
  HOME = 'inicio',
  FAZENDA = 'fazenda',
  TURISMO = 'turismo',
  CARDAPIO = 'cardapio',
  AGENDAMENTO = 'agendamento'
}

export interface BookingData {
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
  // Números Reais (Preenchimento no dia)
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
  // Valores Pagos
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
  assinaturaEvento: string; // Base64 image
}
