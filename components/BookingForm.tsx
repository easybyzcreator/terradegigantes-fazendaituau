import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Send,
  Calculator,
  BookOpen,
  UserCircle,
  CheckCircle,
  Info,
  Leaf,
  Utensils,
  Calendar,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Compass,
  UtensilsCrossed,
} from 'lucide-react';
import { AvailabilityDay, BookingData, PackageOption } from '../types';
import {
  compareDatesBR,
  getDayAvailability,
  loadAvailability,
  loadPackages,
  parseDateBR,
  saveNewBooking,
  subscribeStorageUpdates,
} from '../utils/storage';
import SignaturePad from './SignaturePad';

const MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];
const WEEKDAYS_PT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const BrazilianDateInput: React.FC<{
  value: string;
  onChange: (formattedDate: string) => void;
  availability: AvailabilityDay[];
}> = ({ value, onChange, availability }) => {
  const [open, setOpen] = useState(false);
  const todayStart = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const firstAvailableDate = useMemo(() => {
    const valid = availability
      .filter((d) => {
        const parsed = parseDateBR(d.date);
        return d.enabled && d.horarios.length > 0 && parsed && parsed >= todayStart;
      })
      .sort((a, b) => compareDatesBR(a.date, b.date));
    return valid.length > 0 ? parseDateBR(valid[0].date) : null;
  }, [availability, todayStart]);

  const [viewYear, setViewYear] = useState(() =>
    firstAvailableDate ? firstAvailableDate.getFullYear() : todayStart.getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(() =>
    firstAvailableDate ? firstAvailableDate.getMonth() : todayStart.getMonth()
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isDateAvailable = (formatted: string): boolean => {
    const parsed = parseDateBR(formatted);
    if (!parsed || parsed < todayStart) return false;
    return Boolean(getDayAvailability(formatted, availability));
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 8);
    let formatted = digits;
    if (digits.length > 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    } else if (digits.length > 2) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    onChange(formatted);

    if (digits.length === 8) {
      const day = Number(digits.slice(0, 2));
      const month = Number(digits.slice(2, 4)) - 1;
      const year = Number(digits.slice(4, 8));
      if (month >= 0 && month <= 11 && year >= 2000 && day >= 1 && day <= 31) {
        setViewMonth(month);
        setViewYear(year);
      }
    }
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();

  const selectDay = (day: number) => {
    const dd = String(day).padStart(2, '0');
    const mm = String(viewMonth + 1).padStart(2, '0');
    const formatted = `${dd}/${mm}/${viewYear}`;
    if (!isDateAvailable(formatted)) return;
    onChange(formatted);
    setOpen(false);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const showUnavailableWarning = value.length === 10 && !isDateAvailable(value);

  return (
    <div ref={containerRef} className="relative">
      <div
        className={`flex items-center border-b-2 transition-colors ${
          showUnavailableWarning
            ? 'border-red-400 focus-within:border-red-500'
            : 'border-gray-200 focus-within:border-terra-lime'
        }`}
      >
        <input
          required
          type="text"
          inputMode="numeric"
          name="dataAgendamento"
          value={value}
          onChange={handleTextChange}
          onFocus={() => setOpen(true)}
          placeholder="dd/mm/aaaa"
          pattern="\d{2}/\d{2}/\d{4}"
          title="Informe uma data disponível no formato dia/mês/ano (dd/mm/aaaa)"
          maxLength={10}
          className="w-full py-2 outline-none bg-transparent text-gray-800 placeholder:text-gray-400"
        />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Abrir calendário"
          className="p-1.5 text-gray-500 hover:text-terra-green transition-colors"
        >
          <Calendar size={18} />
        </button>
      </div>

      {showUnavailableWarning && (
        <p className="mt-1.5 text-xs font-semibold text-red-600 flex items-center gap-1">
          <AlertCircle size={13} /> Esta data não está disponível. Escolha um dia liberado no
          calendário.
        </p>
      )}

      {open && (
        <div className="absolute left-0 top-full mt-2 z-50 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={prevMonth}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600"
              aria-label="Mês anterior"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-bold text-terra-green">
              {MONTHS_PT[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600"
              aria-label="Próximo mês"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-gray-400 mb-1">
            {WEEKDAYS_PT.map((d, i) => (
              <div key={i} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const formatted = `${String(day).padStart(2, '0')}/${String(viewMonth + 1).padStart(2, '0')}/${viewYear}`;
              const available = isDateAvailable(formatted);
              const isSelected = value === formatted && available;
              return (
                <button
                  key={day}
                  type="button"
                  disabled={!available}
                  onClick={() => selectDay(day)}
                  title={available ? 'Data disponível' : 'Data indisponível'}
                  className={`py-1.5 rounded-lg font-medium transition-colors ${
                    isSelected
                      ? 'bg-terra-green text-white font-bold shadow-sm'
                      : available
                        ? 'bg-emerald-50 text-terra-green font-bold border border-emerald-200 hover:bg-terra-lime hover:text-white'
                        : 'text-gray-300 cursor-not-allowed bg-gray-50/60'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-emerald-200 border border-emerald-400 inline-block" />
              Datas disponíveis
            </span>
            <span className="text-gray-400">Demais datas bloqueadas</span>
          </div>
        </div>
      )}
    </div>
  );
};

const INITIAL_FORM_STATE: Partial<BookingData> = {
  dataAgendamento: '',
  agenciaOuDireto: 'Agência',
  responsavel: '',
  telefone: '',
  email: '',
  nomeEscola: '',
  pacoteEscolhido: '',
  horario: '',
  faixaEtaria: '',
  numPrevistos: { alunos: 0, professores: 0, monitores: 0, motoristas: 0 },
  cortesias: '',
  valoresCombinados: { alunos: 0, professores: 0, monitores: 0, motoristas: 0 },
  observacoes: '',
  bandejaLegumes: 'NÃO',
  restricoesAlimentares: '',
  assinaturaConfirmacao: '',
};

const BookingForm: React.FC = () => {
  const [availability, setAvailability] = useState<AvailabilityDay[]>(() => loadAvailability());
  const [packages, setPackages] = useState<PackageOption[]>(() => loadPackages());
  const [formData, setFormData] = useState<Partial<BookingData>>(INITIAL_FORM_STATE);
  const [submittedProtocol, setSubmittedProtocol] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    return subscribeStorageUpdates(() => {
      setAvailability(loadAvailability());
      setPackages(loadPackages());
    });
  }, []);

  const activePackages = useMemo(() => packages.filter((p) => p.ativo), [packages]);

  const todayStart = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const selectedDayAvailability = useMemo(() => {
    const dateStr = formData.dataAgendamento || '';
    const parsed = parseDateBR(dateStr);
    if (!parsed || parsed < todayStart) return undefined;
    return getDayAvailability(dateStr, availability);
  }, [formData.dataAgendamento, availability, todayStart]);

  const availableHorarios = useMemo(
    () => selectedDayAvailability?.horarios || [],
    [selectedDayAvailability]
  );

  const hasAnyAvailableDates = useMemo(() => {
    return availability.some((d) => {
      const parsed = parseDateBR(d.date);
      return d.enabled && d.horarios.length > 0 && parsed && parsed >= todayStart;
    });
  }, [availability, todayStart]);

  // Keep horario aligned with selected date's available slots
  useEffect(() => {
    if (!selectedDayAvailability) {
      if (formData.horario) {
        setFormData((prev) => ({ ...prev, horario: '' }));
      }
      return;
    }
    if (availableHorarios.length === 1 && formData.horario !== availableHorarios[0]) {
      setFormData((prev) => ({ ...prev, horario: availableHorarios[0] }));
    } else if (formData.horario && !availableHorarios.includes(formData.horario)) {
      setFormData((prev) => ({ ...prev, horario: '' }));
    }
  }, [selectedDayAvailability, availableHorarios, formData.horario]);

  const applySelectedPackage = (packageName: string) => {
    const found = activePackages.find((p) => p.nome === packageName);
    setSubmitError('');
    if (found) {
      setFormData((prev) => ({
        ...prev,
        pacoteEscolhido: found.nome,
        valoresCombinados: {
          alunos: found.valorAluno,
          professores: found.valorProfessor,
          monitores: found.valorMonitor,
          motoristas: found.valorMotorista,
        },
        cortesias: found.cortesias || '',
      }));
    } else {
      setFormData((prev) => ({ ...prev, pacoteEscolhido: packageName }));
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (name === 'pacoteEscolhido') {
      applySelectedPackage(value);
      return;
    }
    setSubmitError('');
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNestedChange = (category: 'numPrevistos', field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [category]: {
        ...(prev[category] || { alunos: 0, professores: 0, monitores: 0, motoristas: 0 }),
        [field]: Number(value) || 0,
      },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!selectedDayAvailability) {
      setSubmitError(
        'Por favor, selecione uma data disponível no calendário antes de enviar.'
      );
      return;
    }

    if (!formData.horario || !availableHorarios.includes(formData.horario)) {
      setSubmitError('Por favor, selecione um dos horários disponíveis para a data escolhida.');
      return;
    }

    const completePayload: BookingData = {
      dataAgendamento: formData.dataAgendamento || '',
      agenciaOuDireto: formData.agenciaOuDireto || 'Agência',
      responsavel: formData.responsavel || '',
      telefone: formData.telefone || '',
      email: formData.email || '',
      nomeEscola: formData.nomeEscola || '',
      pacoteEscolhido: formData.pacoteEscolhido || '',
      horario: formData.horario || '',
      faixaEtaria: formData.faixaEtaria || '',
      numPrevistos: formData.numPrevistos || {
        alunos: 0,
        professores: 0,
        monitores: 0,
        motoristas: 0,
      },
      numReais: { alunos: 0, professores: 0, monitores: 0, motoristas: 0 },
      cortesias: formData.cortesias || '',
      valoresCombinados: formData.valoresCombinados || {
        alunos: 0,
        professores: 0,
        monitores: 0,
        motoristas: 0,
      },
      valoresPagos: { alunos: 0, professores: 0, total: 0 },
      formaPagamento: 'Depósito',
      observacoes: formData.observacoes || '',
      bandejaLegumes: formData.bandejaLegumes || 'NÃO',
      restricoesAlimentares: formData.restricoesAlimentares || '',
      assinaturaConfirmacao: formData.assinaturaConfirmacao || '',
      assinaturaEvento: '',
      status: 'Pendente',
    };

    const saved = saveNewBooking(completePayload);
    setSubmittedProtocol(saved.id || 'CONFIRMADO');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetForm = () => {
    setFormData(INITIAL_FORM_STATE);
    setSubmittedProtocol(null);
    setSubmitError('');
  };

  const logoUrl =
    'https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/logo%20terra%20de%20gigantes.png';

  if (submittedProtocol) {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 text-center animate-fadeIn">
        <div className="w-24 h-24 bg-terra-lime/20 rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle className="text-terra-lime" size={60} />
        </div>
        <h2 className="text-4xl font-bold text-terra-green mb-4">Solicitação Enviada!</h2>
        <div className="inline-block bg-emerald-50 border border-emerald-200 text-terra-green px-4 py-1.5 rounded-full text-sm font-bold mb-5">
          Protocolo: {submittedProtocol}
        </div>
        <p className="text-gray-600 text-lg mb-8 max-w-lg mx-auto">
          Obrigado, {formData.responsavel}! Recebemos sua solicitação de pré-agendamento para{' '}
          <strong>{formData.dataAgendamento}</strong> ({formData.horario}). Entraremos em contato em
          breve para confirmar os detalhes.
        </p>
        <button
          onClick={handleResetForm}
          className="bg-terra-green text-white px-8 py-3 rounded-full font-bold hover:bg-terra-lime transition-colors"
        >
          Enviar Outra Solicitação
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        {/* Form Header */}
        <div className="bg-terra-green p-8 text-white text-center">
          <div className="h-20 overflow-hidden flex items-center justify-center mb-4">
            <img
              src={logoUrl}
              alt="Terra de Gigantes"
              referrerPolicy="no-referrer"
              className="h-44 w-auto max-w-none brightness-0 invert -mt-1"
            />
          </div>
          <h1 className="text-lg sm:text-2xl md:text-3xl font-bold uppercase tracking-wide leading-snug max-w-md md:max-w-2xl mx-auto">
            VOUCHER - Solicitação de <span className="whitespace-nowrap">Pré-Agendamento</span>
          </h1>
          <p className="text-terra-lime font-accent mt-2">Fazenda Ituau - Terra de Gigantes</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-12">
          {!hasAnyAvailableDates && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800 flex items-start gap-3">
              <AlertCircle size={20} className="flex-shrink-0 mt-0.5 text-amber-600" />
              <span>
                No momento não há datas liberadas no calendário. Entre em contato pelo WhatsApp
                (11) 99360-8808 para consultar disponibilidade.
              </span>
            </div>
          )}

          {/* Section 1: Basic Info */}
          <div className="space-y-6">
            <h3 className="flex items-center gap-2 text-xl font-bold text-terra-green border-b pb-2">
              <UserCircle size={24} className="text-terra-lime" /> Informações Básicas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">
                  Data do Agendamento (Dia/Mês/Ano)
                </label>
                <BrazilianDateInput
                  value={formData.dataAgendamento || ''}
                  onChange={(val) => {
                    setSubmitError('');
                    setFormData((prev) => ({ ...prev, dataAgendamento: val }));
                  }}
                  availability={availability}
                />
              </div>
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Origem</label>
                <div className="flex gap-6 py-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="agenciaOuDireto"
                      value="Agência"
                      checked={formData.agenciaOuDireto === 'Agência'}
                      onChange={handleInputChange}
                      className="text-terra-lime focus:ring-terra-lime"
                    />
                    <span className="text-sm text-gray-600">Agência</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="agenciaOuDireto"
                      value="Direto"
                      checked={formData.agenciaOuDireto === 'Direto'}
                      onChange={handleInputChange}
                      className="text-terra-lime focus:ring-terra-lime"
                    />
                    <span className="text-sm text-gray-600">Direto</span>
                  </label>
                </div>
              </div>
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">
                  Nome do Responsável
                </label>
                <input
                  required
                  type="text"
                  name="responsavel"
                  value={formData.responsavel || ''}
                  onChange={handleInputChange}
                  placeholder="Nome completo"
                  className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Telefone</label>
                <input
                  required
                  type="tel"
                  name="telefone"
                  value={formData.telefone || ''}
                  onChange={handleInputChange}
                  placeholder="(00) 00000-0000"
                  className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors"
                />
              </div>
              <div className="flex flex-col md:col-span-2">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">E-mail</label>
                <input
                  required
                  type="email"
                  name="email"
                  value={formData.email || ''}
                  onChange={handleInputChange}
                  placeholder="email@exemplo.com"
                  className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors"
                />
              </div>
              <div className="flex flex-col md:col-span-2">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">
                  Nome da Escola
                </label>
                <input
                  required
                  type="text"
                  name="nomeEscola"
                  value={formData.nomeEscola || ''}
                  onChange={handleInputChange}
                  className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Package & Numbers */}
          <div className="space-y-6">
            <h3 className="flex items-center gap-2 text-xl font-bold text-terra-green border-b pb-2">
              <BookOpen size={24} className="text-terra-lime" /> Pacote e Quantidades
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">
                  Pacote Escolhido
                </label>
                <select
                  required
                  name="pacoteEscolhido"
                  value={formData.pacoteEscolhido || ''}
                  onChange={handleInputChange}
                  className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors bg-transparent"
                >
                  <option value="">Selecione...</option>
                  {activePackages.map((pkg) => (
                    <option key={pkg.id} value={pkg.nome}>
                      {pkg.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">
                  Horário Disponível
                </label>
                <select
                  required
                  name="horario"
                  value={formData.horario || ''}
                  onChange={handleInputChange}
                  disabled={!selectedDayAvailability}
                  className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors bg-transparent disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                  {!selectedDayAvailability ? (
                    <option value="">Selecione uma data disponível acima</option>
                  ) : (
                    <>
                      <option value="">Escolha o horário...</option>
                      {availableHorarios.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </>
                  )}
                </select>
              </div>
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">
                  Faixa Etária
                </label>
                <input
                  type="text"
                  name="faixaEtaria"
                  value={formData.faixaEtaria || ''}
                  onChange={handleInputChange}
                  placeholder="ex: 4 a 6 anos"
                  className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors"
                />
              </div>
            </div>

            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
              <h4 className="text-sm font-bold text-gray-700 uppercase mb-4 text-center">
                Números Previstos
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {(['alunos', 'professores', 'monitores', 'motoristas'] as const).map((field) => (
                  <div key={field} className="flex flex-col">
                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-1">
                      {field}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.numPrevistos?.[field] || ''}
                      onChange={(e) => handleNestedChange('numPrevistos', field, e.target.value)}
                      placeholder="0"
                      className="bg-white border border-gray-200 rounded-lg p-2 text-center focus:border-terra-lime outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Available Itineraries & Packages */}
          <div className="space-y-6">
            <div className="border-b pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-xl font-bold text-terra-green">
                <Compass size={24} className="text-terra-lime" /> Roteiros Disponíveis
              </h3>
              <span className="text-xs text-gray-500">
                Clique em um roteiro abaixo para selecioná-lo no seu pré-agendamento
              </span>
            </div>

            {activePackages.length === 0 ? (
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 text-center text-sm text-gray-500">
                Nenhum roteiro disponível no momento. Entre em contato pelo WhatsApp (11) 99360-8808.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activePackages.map((pkg) => {
                  const isSelected = formData.pacoteEscolhido === pkg.nome;
                  const hasAnyPrice =
                    pkg.valorAluno > 0 ||
                    pkg.valorProfessor > 0 ||
                    pkg.valorMonitor > 0 ||
                    pkg.valorMotorista > 0;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => applySelectedPackage(pkg.nome)}
                      className={`text-left rounded-2xl p-6 border-2 transition-all flex flex-col justify-between gap-4 ${
                        isSelected
                          ? 'bg-emerald-50/70 border-terra-green shadow-md ring-2 ring-terra-green/15'
                          : 'bg-white border-gray-200 hover:border-terra-lime shadow-sm'
                      }`}
                    >
                      <div className="space-y-3 w-full">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-lg font-bold text-terra-green">{pkg.nome}</h4>
                          {isSelected && (
                            <span className="inline-flex items-center gap-1 bg-terra-green text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full flex-shrink-0">
                              <CheckCircle size={12} /> Selecionado
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-gray-600 leading-relaxed">
                          <span className="font-bold text-terra-green uppercase block mb-0.5">
                            Roteiro:
                          </span>
                          {pkg.descricaoRoteiro}
                        </div>

                        <div className="bg-amber-50/80 border border-amber-100 rounded-xl p-3 text-xs text-amber-900">
                          <span className="font-bold uppercase flex items-center gap-1.5 text-amber-800 mb-0.5">
                            <UtensilsCrossed size={13} /> Refeições Inclusas:
                          </span>
                          {pkg.refeicoes}
                        </div>
                      </div>

                      <div className="w-full pt-3 border-t border-gray-200/80 space-y-2">
                        <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                          <Calculator size={12} className="text-terra-lime" /> Valores por Pessoa
                        </span>
                        {hasAnyPrice ? (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                            {(
                              [
                                ['Alunos', pkg.valorAluno],
                                ['Prof.', pkg.valorProfessor],
                                ['Monitores', pkg.valorMonitor],
                                ['Motoristas', pkg.valorMotorista],
                              ] as const
                            ).map(([label, val]) => (
                              <div
                                key={label}
                                className="bg-gray-50 rounded-lg p-2 border border-gray-100"
                              >
                                <span className="block text-[10px] font-bold text-gray-400 uppercase">
                                  {label}
                                </span>
                                <span className="text-xs font-black text-terra-green">
                                  {val > 0 ? `R$ ${val.toFixed(2)}` : 'Isento'}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs font-semibold text-terra-green">
                            Valores sob consulta / conforme tabela vigente
                          </p>
                        )}
                        {(pkg.cortesias || pkg.observacaoValor) && (
                          <div className="text-[11px] text-gray-500 space-y-0.5 pt-1">
                            {pkg.cortesias && (
                              <p>
                                <strong>Cortesias:</strong> {pkg.cortesias}
                              </p>
                            )}
                            {pkg.observacaoValor && (
                              <p className="italic">{pkg.observacaoValor}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 4: Services Combined */}
          <div className="space-y-6">
            <h3 className="flex items-center gap-2 text-xl font-bold text-terra-green border-b pb-2">
              <Leaf size={24} className="text-terra-lime" /> Serviços Combinados
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
                <h4 className="text-sm font-bold text-amber-900 mb-2 uppercase flex items-center gap-2">
                  <Info size={16} /> Atividades
                </h4>
                <p className="text-xs text-amber-800 italic leading-relaxed">
                  As atividades variam de acordo com o pacote escolhido. <br />
                  Essas informações encontram-se nos arquivos anexos ao e-mail enviado.
                </p>
              </div>

              <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                <h4 className="text-sm font-bold text-blue-900 mb-2 uppercase flex items-center gap-2">
                  <Utensils size={16} /> Bandeja de Legumes
                </h4>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="bandejaLegumes"
                      value="SIM"
                      checked={formData.bandejaLegumes === 'SIM'}
                      onChange={handleInputChange}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-bold text-blue-800">SIM</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="bandejaLegumes"
                      value="NÃO"
                      checked={formData.bandejaLegumes === 'NÃO'}
                      onChange={handleInputChange}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-bold text-blue-800">NÃO</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex flex-col">
              <label className="text-xs font-bold text-gray-500 uppercase mb-2">Observações</label>
              <textarea
                name="observacoes"
                value={formData.observacoes || ''}
                onChange={handleInputChange}
                rows={3}
                className="bg-gray-50 border border-gray-200 rounded-xl p-4 focus:border-terra-lime outline-none resize-none"
              ></textarea>
            </div>

            <div className="flex flex-col">
              <label className="text-xs font-bold text-red-500 uppercase mb-2">
                Informações dos alunos com restrições alimentares ou alergias
              </label>
              <textarea
                name="restricoesAlimentares"
                value={formData.restricoesAlimentares || ''}
                onChange={handleInputChange}
                rows={4}
                className="bg-red-50 border border-red-100 rounded-xl p-4 focus:border-red-400 outline-none resize-none placeholder:text-red-300"
                placeholder="Descreva aqui nomes e tipos de restrições conforme destacado na planilha..."
              ></textarea>
            </div>
          </div>

          {/* Section 5: Confirmation Signature */}
          <div className="space-y-8 pt-8 border-t">
            <SignaturePad
              label="ASSINATURA (Confirmação da data e aceite dos termos)"
              onSave={(data) =>
                setFormData((prev) => ({ ...prev, assinaturaConfirmacao: data }))
              }
            />
          </div>

          <div className="text-center bg-gray-50 p-6 rounded-2xl space-y-4">
            <p className="text-sm text-gray-500 italic">
              Por gentileza, confira as informações acima antes de enviar sua solicitação de
              pré-agendamento.
            </p>
            {submitError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2">
                <AlertCircle size={18} /> {submitError}
              </div>
            )}
            <button
              type="submit"
              className="bg-terra-green hover:bg-terra-lime text-white px-6 sm:px-10 py-3 sm:py-3.5 rounded-full font-bold text-xs sm:text-base max-w-[235px] sm:max-w-none leading-tight shadow-xl transition-all flex items-center justify-center gap-2 mx-auto transform hover:scale-105"
            >
              <span>ENVIAR FORMULÁRIO COMPLETO</span>
              <Send size={17} className="flex-shrink-0" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;
