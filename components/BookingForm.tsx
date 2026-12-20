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
  PartyPopper,
  Coffee,
  School,
  Briefcase,
  ArrowLeft,
  Clock,
  Users,
} from 'lucide-react';
import {
  AdminSettings,
  AgencyAccess,
  AvailabilityCategory,
  AvailabilityDay,
  BookingCategory,
  BookingData,
  DateOccupancy,
  PackageOption,
} from '../types';
import {
  MAX_PEDAGOGICO_DAILY_CAPACITY,
  buildWhatsAppUrl,
  fetchAgencyPackagesAfterUnlock,
  formatDateBR,
  getDateOccupancy,
  getDayAvailability,
  isAllowedWeekday,
  loadAdminSettings,
  loadAvailability,
  loadOccupancyMap,
  loadPackages,
  loadPublicSchoolPackages,
  parseDateBR,
  saveNewBookingAsync,
  submitAgencyFirstAccessAsync,
  subscribeStorageUpdates,
  verifyAgencyCredentials,
} from '../utils/storage';
import {
  formatCurrencyDisplay,
  formatPhoneBR,
  formatSmartContactInput,
} from '../utils/formatters';
import SignaturePad from './SignaturePad';
import { KeyRound, Lock, ShieldCheck, MessageCircle, Sparkles } from 'lucide-react';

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
  category: AvailabilityCategory;
  occupancyMap: Record<string, DateOccupancy>;
  helperText?: string;
}> = ({ value, onChange, availability, category, occupancyMap, helperText }) => {
  const [open, setOpen] = useState(false);
  const todayStart = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const firstAvailableDate = useMemo(() => {
    const cursor = new Date(todayStart);
    for (let i = 0; i < 120; i++) {
      const formatted = formatDateBR(cursor);
      if (getDayAvailability(formatted, availability, category, occupancyMap)) {
        return new Date(cursor);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return null;
  }, [availability, todayStart, category, occupancyMap]);

  const [viewYear, setViewYear] = useState(() =>
    firstAvailableDate ? firstAvailableDate.getFullYear() : todayStart.getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(() =>
    firstAvailableDate ? firstAvailableDate.getMonth() : todayStart.getMonth()
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (firstAvailableDate) {
      setViewYear(firstAvailableDate.getFullYear());
      setViewMonth(firstAvailableDate.getMonth());
    }
  }, [category]);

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
    return Boolean(getDayAvailability(formatted, availability, category, occupancyMap));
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
          <AlertCircle size={13} />{' '}
          {category === 'eventos'
            ? 'Data indisponível. Eventos são realizados somente aos sábados livres.'
            : category === 'cafe_colonial'
              ? 'Data indisponível. Café Colonial funciona somente aos domingos livres.'
              : 'Data indisponível. Turismo Pedagógico funciona de segunda a sexta (máx. 140 pessoas/dia).'}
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
              const parsedDay = new Date(viewYear, viewMonth, day);
              parsedDay.setHours(0, 0, 0, 0);
              const available = isDateAvailable(formatted);
              const occ = getDateOccupancy(formatted, occupancyMap);
              const isFullPed =
                category === 'pedagogico' &&
                parsedDay >= todayStart &&
                isAllowedWeekday(parsedDay, category) &&
                Boolean(occ && occ.pedagogicoCount >= MAX_PEDAGOGICO_DAILY_CAPACITY);
              const isBookedEvent =
                category === 'eventos' &&
                parsedDay >= todayStart &&
                isAllowedWeekday(parsedDay, category) &&
                Boolean(occ && occ.eventosBooked && !available);
              const isSelected = value === formatted && available;
              const remaining =
                category === 'pedagogico'
                  ? Math.max(0, MAX_PEDAGOGICO_DAILY_CAPACITY - (occ?.pedagogicoCount || 0))
                  : null;
              return (
                <button
                  key={day}
                  type="button"
                  disabled={!available}
                  onClick={() => selectDay(day)}
                  title={
                    available
                      ? remaining !== null
                        ? `${remaining} vaga(s) disponíveis de ${MAX_PEDAGOGICO_DAILY_CAPACITY}`
                        : 'Data disponível'
                      : isFullPed
                        ? 'Lotado (140/140 pessoas)'
                        : isBookedEvent
                          ? 'Sábado já reservado'
                          : 'Data indisponível'
                  }
                  className={`py-1.5 rounded-lg font-medium transition-colors ${
                    isSelected
                      ? 'bg-terra-green text-white font-bold shadow-sm'
                      : available
                        ? 'bg-emerald-50 text-terra-green font-bold border border-emerald-200 hover:bg-terra-lime hover:text-white'
                        : isFullPed || isBookedEvent
                          ? 'bg-amber-50 text-amber-600 cursor-not-allowed border border-amber-200'
                          : 'text-gray-300 cursor-not-allowed bg-gray-50/60'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-2.5 border-t border-gray-100 text-[11px] text-gray-500">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-emerald-200 border border-emerald-400 inline-block" />
                Datas disponíveis
              </span>
              <span className="text-gray-400">Demais bloqueadas</span>
            </div>
            {helperText && <p className="text-terra-green font-semibold mt-1">{helperText}</p>}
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
  tipoEvento: '',
  duracaoEvento: '',
  convidadosCriancas: 0,
  convidadosAdultos: 0,
  numPrevistos: { alunos: 0, professores: 0, monitores: 0, motoristas: 0 },
  cortesias: '',
  valoresCombinados: { alunos: 0, professores: 0, monitores: 0, motoristas: 0 },
  observacoes: '',
  bandejaLegumes: 'NÃO',
  restricoesAlimentares: '',
  assinaturaConfirmacao: '',
};

interface BookingFormProps {
  initialCategory?: BookingCategory | null;
  initialFocus?: 'all' | 'pedagogico';
}

const AGENCY_SESSION_KEY = 'terra_unlocked_agency_v1';

const BookingForm: React.FC<BookingFormProps> = ({
  initialCategory = null,
  initialFocus = 'all',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<BookingCategory | null>(
    initialCategory
  );
  const [hubMode, setHubMode] = useState<'all' | 'pedagogico'>(initialFocus);

  const availabilityCategory: AvailabilityCategory = useMemo(() => {
    if (selectedCategory === 'eventos') return 'eventos';
    if (selectedCategory === 'cafe_colonial') return 'cafe_colonial';
    return 'pedagogico';
  }, [selectedCategory]);

  const [availability, setAvailability] = useState<AvailabilityDay[]>(() =>
    loadAvailability(availabilityCategory)
  );
  const [occupancyMap, setOccupancyMap] = useState<Record<string, DateOccupancy>>(() =>
    loadOccupancyMap()
  );
  const [schoolPackages, setSchoolPackages] = useState<PackageOption[]>(() =>
    loadPublicSchoolPackages()
  );
  const [agencyPackages, setAgencyPackages] = useState<PackageOption[]>([]);
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => loadAdminSettings());

  // Agency Gate state
  const [unlockedAgency, setUnlockedAgency] = useState<AgencyAccess | null>(() => {
    try {
      const raw = sessionStorage.getItem(AGENCY_SESSION_KEY);
      return raw ? (JSON.parse(raw) as AgencyAccess) : null;
    } catch {
      return null;
    }
  });
  const [agencyGateMode, setAgencyGateMode] = useState<'login' | 'first_access'>('login');
  const [agencyCodeInput, setAgencyCodeInput] = useState('');
  const [agencyContactInput, setAgencyContactInput] = useState('');
  const [agencyAuthError, setAgencyAuthError] = useState('');
  const [agencyAuthLoading, setAgencyAuthLoading] = useState(false);

  // First access request state
  const [firstAccessForm, setFirstAccessForm] = useState({
    nomeAgencia: '',
    responsavel: '',
    telefone: '',
    email: '',
  });
  const [firstAccessSent, setFirstAccessSent] = useState<{
    id: string;
    nomeAgencia: string;
    responsavel: string;
    telefone: string;
    email: string;
  } | null>(null);
  const [firstAccessSubmitting, setFirstAccessSubmitting] = useState(false);
  const [firstAccessError, setFirstAccessError] = useState('');

  const [formData, setFormData] = useState<Partial<BookingData>>(() => ({
    ...INITIAL_FORM_STATE,
    agenciaOuDireto: initialCategory === 'pedagogico_escola' ? 'Direto' : 'Agência',
  }));
  const [submittedProtocol, setSubmittedProtocol] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Load agency packages whenever unlockedAgency is present
  useEffect(() => {
    if (!unlockedAgency) {
      setAgencyPackages([]);
      return;
    }
    void fetchAgencyPackagesAfterUnlock().then((pkgs) => {
      setAgencyPackages(pkgs);
    });
  }, [unlockedAgency]);

  useEffect(() => {
    setSelectedCategory(initialCategory ?? null);
    setHubMode(initialFocus);
    setSubmittedProtocol(null);
    setSubmitError('');
    setFormData({
      ...INITIAL_FORM_STATE,
      agenciaOuDireto: initialCategory === 'pedagogico_escola' ? 'Direto' : 'Agência',
    });
  }, [initialCategory, initialFocus]);

  useEffect(() => {
    setAvailability(loadAvailability(availabilityCategory));
  }, [availabilityCategory]);

  useEffect(() => {
    return subscribeStorageUpdates(() => {
      setAvailability(loadAvailability(availabilityCategory));
      setOccupancyMap(loadOccupancyMap());
      setSchoolPackages(loadPublicSchoolPackages());
      setAdminSettings(loadAdminSettings());
      if (unlockedAgency) {
        setAgencyPackages(
          loadPackages().filter(
            (p) => p.ativo && (p.publicoAlvo === 'agencia' || p.publicoAlvo === 'ambos')
          )
        );
      }
    });
  }, [availabilityCategory, unlockedAgency]);

  const activePackages = useMemo(() => {
    if (selectedCategory === 'pedagogico_agencia') {
      return agencyPackages;
    }
    return schoolPackages;
  }, [selectedCategory, schoolPackages, agencyPackages]);

  const todayStart = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const selectedDayAvailability = useMemo(() => {
    const dateStr = formData.dataAgendamento || '';
    const parsed = parseDateBR(dateStr);
    if (!parsed || parsed < todayStart) return undefined;
    return getDayAvailability(dateStr, availability, availabilityCategory, occupancyMap);
  }, [formData.dataAgendamento, availability, todayStart, availabilityCategory, occupancyMap]);

  const isPedagogicoCategory =
    selectedCategory === 'pedagogico_escola' ||
    selectedCategory === 'pedagogico_agencia';

  const availableHorarios = useMemo(
    () => selectedDayAvailability?.horarios || [],
    [selectedDayAvailability]
  );

  const filteredHorarios = useMemo(() => {
    if (!isPedagogicoCategory) return availableHorarios;
    const pkgName = (formData.pacoteEscolhido || '').trim();
    if (!pkgName) return [];
    const normalizeText = (value: string) =>
      value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
    const normalizedPkg = normalizeText(pkgName);
    const isMeio = normalizedPkg.includes('meio');
    const isIntegral = normalizedPkg.includes('integral') && !isMeio;

    if (isIntegral) {
      return availableHorarios.filter((h) => {
        const nh = normalizeText(h);
        return nh.includes('integral') && !nh.includes('meio');
      });
    }
    if (isMeio) {
      return availableHorarios.filter((h) => {
        const nh = normalizeText(h);
        return nh.includes('meio') && !nh.includes('integral');
      });
    }
    return availableHorarios;
  }, [availableHorarios, formData.pacoteEscolhido, isPedagogicoCategory]);

  const selectedDateOccupancy = useMemo(() => {
    if (!formData.dataAgendamento || formData.dataAgendamento.length !== 10) return undefined;
    return getDateOccupancy(formData.dataAgendamento, occupancyMap);
  }, [formData.dataAgendamento, occupancyMap]);

  const pedagogicoBookedOnDate = selectedDateOccupancy?.pedagogicoCount || 0;
  const pedagogicoRemainingSpots = Math.max(
    0,
    MAX_PEDAGOGICO_DAILY_CAPACITY - pedagogicoBookedOnDate
  );
  const pedagogicoRequestedCount =
    (Number(formData.numPrevistos?.alunos) || 0) +
    (Number(formData.numPrevistos?.professores) || 0) +
    (Number(formData.numPrevistos?.monitores) || 0);
  const pedagogicoExceedsCapacity =
    Boolean(selectedDayAvailability) &&
    (selectedCategory === 'pedagogico_escola' || selectedCategory === 'pedagogico_agencia') &&
    pedagogicoRequestedCount > pedagogicoRemainingSpots;

  const hasAnyAvailableDates = useMemo(() => {
    const cursor = new Date(todayStart);
    for (let i = 0; i < 60; i++) {
      if (getDayAvailability(formatDateBR(cursor), availability, availabilityCategory, occupancyMap)) {
        return true;
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return false;
  }, [availability, todayStart, availabilityCategory, occupancyMap]);

  // Keep horario aligned with selected date and selected roteiro (Integral vs Meio Período)
  useEffect(() => {
    if (!selectedDayAvailability || (isPedagogicoCategory && !formData.pacoteEscolhido)) {
      if (formData.horario) {
        setFormData((prev) => ({ ...prev, horario: '' }));
      }
      return;
    }
    if (filteredHorarios.length === 1 && formData.horario !== filteredHorarios[0]) {
      setFormData((prev) => ({ ...prev, horario: filteredHorarios[0] }));
    } else if (formData.horario && !filteredHorarios.includes(formData.horario)) {
      setFormData((prev) => ({ ...prev, horario: '' }));
    }
  }, [
    selectedDayAvailability,
    isPedagogicoCategory,
    formData.pacoteEscolhido,
    filteredHorarios,
    formData.horario,
  ]);

  const handleSelectCategory = (cat: BookingCategory) => {
    setSelectedCategory(cat);
    setSubmittedProtocol(null);
    setSubmitError('');
    setAgencyAuthError('');
    setFormData({
      ...INITIAL_FORM_STATE,
      agenciaOuDireto: cat === 'pedagogico_escola' ? 'Direto' : 'Agência',
      responsavel:
        cat === 'pedagogico_agencia' && unlockedAgency ? unlockedAgency.responsavel : '',
      telefone:
        cat === 'pedagogico_agencia' && unlockedAgency
          ? formatPhoneBR(unlockedAgency.telefone)
          : '',
      email: cat === 'pedagogico_agencia' && unlockedAgency ? unlockedAgency.email : '',
      tipoEvento: cat === 'cafe_colonial' ? 'Café Colonial' : '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAgencyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAgencyAuthError('');
    setAgencyAuthLoading(true);
    const result = await verifyAgencyCredentials(agencyCodeInput, agencyContactInput);
    setAgencyAuthLoading(false);

    if ('message' in result) {
      setAgencyAuthError(result.message);
      return;
    }

    if (!('agency' in result)) {
      setAgencyAuthError('Não foi possível validar o acesso. Tente novamente.');
      return;
    }

    const verifiedAgency = result.agency;

    try {
      sessionStorage.setItem(AGENCY_SESSION_KEY, JSON.stringify(verifiedAgency));
    } catch {
      // ignore
    }
    setUnlockedAgency(verifiedAgency);
    const pkgs = await fetchAgencyPackagesAfterUnlock();
    setAgencyPackages(pkgs);
    setFormData((prev) => ({
      ...prev,
      agenciaOuDireto: 'Agência',
      responsavel: prev.responsavel || verifiedAgency.responsavel,
      telefone: prev.telefone || formatPhoneBR(verifiedAgency.telefone),
      email: prev.email || verifiedAgency.email,
      pacoteEscolhido: '',
    }));
  };

  const handleAgencyLogout = () => {
    try {
      sessionStorage.removeItem(AGENCY_SESSION_KEY);
    } catch {
      // ignore
    }
    setUnlockedAgency(null);
    setAgencyPackages([]);
    setAgencyCodeInput('');
    setAgencyContactInput('');
    setFormData((prev) => ({ ...prev, pacoteEscolhido: '' }));
  };

  const handleFirstAccessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFirstAccessError('');
    setFirstAccessSubmitting(true);
    const result = await submitAgencyFirstAccessAsync(firstAccessForm);
    setFirstAccessSubmitting(false);

    if (!result.ok || !result.request) {
      setFirstAccessError(
        `Não foi possível salvar sua solicitação: ${result.error || 'verifique sua conexão e tente novamente.'}`
      );
      return;
    }

    const created = result.request;
    setFirstAccessSent({
      id: created.id,
      nomeAgencia: created.nomeAgencia,
      responsavel: created.responsavel,
      telefone: created.telefone,
      email: created.email,
    });
    setFirstAccessForm({ nomeAgencia: '', responsavel: '', telefone: '', email: '' });
  };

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
    if (name === 'telefone') {
      setFormData((prev) => ({ ...prev, telefone: formatPhoneBR(value) }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNestedChange = (category: 'numPrevistos', field: string, value: string) => {
    const digits = value.replace(/\D/g, '');
    setSubmitError('');
    setFormData((prev) => ({
      ...prev,
      [category]: {
        ...(prev[category] || { alunos: 0, professores: 0, monitores: 0, motoristas: 0 }),
        [field]: digits === '' ? 0 : Number(digits),
      },
    }));
  };

  const handleGuestDigitsChange = (
    field: 'convidadosCriancas' | 'convidadosAdultos',
    rawValue: string
  ) => {
    const digits = rawValue.replace(/\D/g, '');
    setSubmitError('');
    setFormData((prev) => ({
      ...prev,
      [field]: digits === '' ? 0 : Number(digits),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError('');

    if (!selectedCategory) return;

    if (!selectedDayAvailability) {
      setSubmitError(
        selectedCategory === 'eventos'
          ? 'Selecione um sábado disponível no calendário antes de enviar.'
          : selectedCategory === 'cafe_colonial'
            ? 'Selecione um domingo disponível no calendário antes de enviar.'
            : 'Por favor, selecione uma data disponível (segunda a sexta) no calendário antes de enviar.'
      );
      return;
    }

    const isPedagogico =
      selectedCategory === 'pedagogico_escola' ||
      selectedCategory === 'pedagogico_agencia';

    if (isPedagogico && !formData.pacoteEscolhido) {
      setSubmitError('Por favor, clique em um dos roteiros disponíveis para selecioná-lo antes de enviar.');
      return;
    }

    if (isPedagogico && (!formData.horario || !filteredHorarios.includes(formData.horario))) {
      setSubmitError('Por favor, selecione um dos horários disponíveis compatíveis com o roteiro escolhido.');
      return;
    }

    if (isPedagogico && pedagogicoRequestedCount > pedagogicoRemainingSpots) {
      setSubmitError(
        `Limite diário de ${MAX_PEDAGOGICO_DAILY_CAPACITY} pessoas (alunos + professores + monitores) ultrapassado! Restam apenas ${pedagogicoRemainingSpots} vaga(s) em ${formData.dataAgendamento}. Escolha outra data ou reduza a quantidade.`
      );
      return;
    }

    if (!isPedagogico && (Number(formData.convidadosAdultos) || 0) < 1) {
      setSubmitError('Informe ao menos 1 adulto na quantidade de convidados.');
      return;
    }

    const resolvedHorario =
      formData.horario ||
      filteredHorarios[0] ||
      (selectedCategory === 'cafe_colonial' ? '08:30 às 12:30 (Domingo)' : 'Sábado');

    const completePayload: BookingData = {
      bookingCategory: selectedCategory,
      ...(selectedCategory === 'pedagogico_agencia' && unlockedAgency
        ? {
            agencyName: unlockedAgency.nomeAgencia,
            agencyCode: unlockedAgency.codigo,
          }
        : {}),
      dataAgendamento: formData.dataAgendamento || '',
      agenciaOuDireto: formData.agenciaOuDireto || 'Direto',
      responsavel: formData.responsavel || '',
      telefone: formData.telefone || '',
      email: formData.email || '',
      nomeEscola: isPedagogico
        ? formData.nomeEscola || ''
        : selectedCategory === 'eventos'
          ? `Evento: ${formData.tipoEvento || 'Particular'}`
          : 'Reserva Café Colonial',
      pacoteEscolhido: isPedagogico
        ? formData.pacoteEscolhido || ''
        : selectedCategory === 'eventos'
          ? formData.tipoEvento || 'Evento Particular'
          : formData.tipoEvento || 'Café Colonial',
      horario: resolvedHorario,
      faixaEtaria: formData.faixaEtaria || '',
      tipoEvento:
        selectedCategory === 'cafe_colonial' ? 'Café Colonial' : formData.tipoEvento || '',
      duracaoEvento: formData.duracaoEvento || '',
      convidadosCriancas: Number(formData.convidadosCriancas) || 0,
      convidadosAdultos: Number(formData.convidadosAdultos) || 0,
      numPrevistos: isPedagogico
        ? formData.numPrevistos || { alunos: 0, professores: 0, monitores: 0, motoristas: 0 }
        : {
            alunos: Number(formData.convidadosCriancas) || 0,
            professores: Number(formData.convidadosAdultos) || 0,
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

    setSubmitting(true);
    const result = await saveNewBookingAsync(completePayload);
    setSubmitting(false);

    if (!result.ok || !result.record) {
      setSubmitError(
        `Não foi possível registrar seu pré-agendamento: ${result.error || 'tente novamente em instantes.'}`
      );
      return;
    }

    setSubmittedProtocol(result.record.id || 'CONFIRMADO');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetForm = () => {
    setFormData({
      ...INITIAL_FORM_STATE,
      agenciaOuDireto: selectedCategory === 'pedagogico_escola' ? 'Direto' : 'Agência',
    });
    setSubmittedProtocol(null);
    setSubmitError('');
  };

  const logoUrl =
    'https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/logo%20terra%20de%20gigantes.png';

  // 4-Card Selection Hub when no category is chosen yet
  if (!selectedCategory) {
    const cards: {
      id: BookingCategory;
      title: string;
      subtitle: string;
      badge: string;
      icon: React.ReactNode;
      accent: string;
    }[] = [
      {
        id: 'eventos',
        title: 'Eventos',
        subtitle: 'Aniversário, casamento, confraternização e encontros particulares.',
        badge: 'Somente aos Sábados',
        icon: <PartyPopper size={30} />,
        accent: 'border-t-8 border-terra-green',
      },
      {
        id: 'cafe_colonial',
        title: 'Café Colonial',
        subtitle: 'Buffet à vontade, música ao vivo e lazer em família (08h30 às 12h30).',
        badge: 'Somente aos Domingos',
        icon: <Coffee size={30} />,
        accent: 'border-t-8 border-amber-500',
      },
      {
        id: 'pedagogico_escola',
        title: 'Turismo Pedagógico – Escola',
        subtitle: 'Agendamento direto para escolas de Educação Infantil e Fundamental.',
        badge: 'Atendimento Escolar Direto',
        icon: <School size={30} />,
        accent: 'border-t-8 border-terra-lime',
      },
      {
        id: 'pedagogico_agencia',
        title: 'Turismo Pedagógico – Agência',
        subtitle: 'Acesso exclusivo com código único e tabela diferenciada para agências.',
        badge: 'Acesso com Código',
        icon: <Briefcase size={30} />,
        accent: 'border-t-8 border-emerald-700',
      },
    ];

    const visibleCards =
      hubMode === 'pedagogico'
        ? cards.filter(
            (c) => c.id === 'pedagogico_escola' || c.id === 'pedagogico_agencia'
          )
        : cards;

    return (
      <div className="animate-fadeIn">
        <div className="bg-gradient-to-b from-lime-50/70 to-white border-b border-gray-200 py-14 md:py-16 text-center px-4">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-terra-lime mb-2">
            {hubMode === 'pedagogico' ? 'Turismo Pedagógico' : 'Escolha a Modalidade'}
          </span>
          <h1 className="text-terra-green text-4xl md:text-5xl font-bold mb-3">
            {hubMode === 'pedagogico'
              ? 'Você é Escola ou Agência?'
              : 'Pré-Agendamento Online'}
          </h1>
          <p className="text-gray-600 text-lg font-accent max-w-2xl mx-auto">
            {hubMode === 'pedagogico'
              ? 'Informe abaixo se o agendamento será feito diretamente pela escola ou por uma agência de turismo'
              : 'Selecione abaixo qual experiência deseja reservar na Fazenda Ituaú – Terra de Gigantes'}
          </p>
        </div>

        <div
          className={`${hubMode === 'pedagogico' ? 'max-w-4xl' : 'max-w-6xl'} mx-auto px-4 py-14`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {visibleCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => handleSelectCategory(card.id)}
                className={`text-left bg-white rounded-3xl shadow-xl hover:shadow-2xl border border-gray-100 p-8 transition-all transform hover:-translate-y-1 flex flex-col justify-between gap-6 ${card.accent}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-terra-green flex items-center justify-center">
                      {card.icon}
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100 text-terra-green">
                      {card.badge}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-terra-green">{card.title}</h2>
                  <p className="text-gray-600 text-sm leading-relaxed">{card.subtitle}</p>
                </div>

                <div className="flex items-center gap-2 text-sm font-bold text-terra-lime">
                  <span>
                    {card.id === 'pedagogico_escola'
                      ? 'Sou Escola – Iniciar Pré-Agendamento'
                      : card.id === 'pedagogico_agencia'
                        ? 'Sou Agência – Acessar Portal'
                        : 'Iniciar Pré-Agendamento'}
                  </span>
                  <ChevronRight size={18} />
                </div>
              </button>
            ))}
          </div>

          {hubMode === 'pedagogico' && (
            <div className="text-center mt-10">
              <button
                type="button"
                onClick={() => setHubMode('all')}
                className="inline-flex items-center gap-2 text-sm font-bold text-terra-green hover:text-terra-lime transition-colors"
              >
                <ArrowLeft size={16} /> Ver todas as modalidades (Eventos e Café Colonial)
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Submitted Confirmation View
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
          <strong>{formData.dataAgendamento}</strong>. Entraremos em contato em breve para
          confirmar todos os detalhes.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={handleResetForm}
            className="bg-terra-green text-white px-8 py-3 rounded-full font-bold hover:bg-terra-lime transition-colors"
          >
            Enviar Outra Solicitação
          </button>
          <button
            onClick={() => {
              setSubmittedProtocol(null);
              setSelectedCategory(null);
            }}
            className="bg-gray-100 text-gray-700 px-6 py-3 rounded-full font-bold hover:bg-gray-200 transition-colors"
          >
            Voltar às Modalidades
          </button>
        </div>
      </div>
    );
  }

  // ==============================================================
  // EVENTOS (SÁBADOS) & CAFÉ COLONIAL (DOMINGOS) FORMS
  // ==============================================================
  if (selectedCategory === 'eventos' || selectedCategory === 'cafe_colonial') {
    const isEventos = selectedCategory === 'eventos';
    return (
      <div className="max-w-4xl mx-auto py-10 px-4 animate-fadeIn">
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          className="inline-flex items-center gap-2 text-sm font-bold text-terra-green hover:text-terra-lime mb-6 transition-colors"
        >
          <ArrowLeft size={17} /> Voltar para escolher modalidade
        </button>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
          <div className="bg-terra-green p-8 text-white text-center">
            <div className="h-20 overflow-hidden flex items-center justify-center mb-4">
              <img
                src={logoUrl}
                alt="Terra de Gigantes"
                referrerPolicy="no-referrer"
                className="h-44 w-auto max-w-none brightness-0 invert -mt-1"
              />
            </div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest bg-terra-lime text-white px-3 py-1 rounded-full mb-3">
              {isEventos ? 'Somente aos Sábados' : 'Somente aos Domingos | 08h30 às 12h30'}
            </span>
            <h1 className="text-xl sm:text-3xl font-bold uppercase tracking-wide">
              {isEventos ? 'Pré-Agendamento de Eventos' : 'Reserva – Café Colonial'}
            </h1>
            <p className="text-terra-lime font-accent mt-1">
              Fazenda Ituaú - Terra de Gigantes
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {!hasAnyAvailableDates && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800 flex items-start gap-3">
                <AlertCircle size={20} className="flex-shrink-0 mt-0.5 text-amber-600" />
                <span>
                  No momento não há {isEventos ? 'sábados' : 'domingos'} liberados no calendário.
                  Entre em contato pelo WhatsApp (11) 99360-8808.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col md:col-span-2">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Nome</label>
                <input
                  required
                  type="text"
                  name="responsavel"
                  value={formData.responsavel || ''}
                  onChange={handleInputChange}
                  placeholder="Seu nome completo"
                  className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">
                  Data ({isEventos ? 'Somente Sábados' : 'Somente Domingos'})
                </label>
                <BrazilianDateInput
                  value={formData.dataAgendamento || ''}
                  onChange={(val) => {
                    setSubmitError('');
                    setFormData((prev) => ({ ...prev, dataAgendamento: val }));
                  }}
                  availability={availability}
                  category={availabilityCategory}
                  occupancyMap={occupancyMap}
                  helperText={
                    isEventos
                      ? 'Eventos disponíveis somente aos sábados livres.'
                      : 'Café Colonial disponível somente aos domingos livres.'
                  }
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

              {isEventos ? (
                <>
                  <div className="flex flex-col">
                    <label className="text-xs font-bold text-gray-500 uppercase mb-1">
                      Tipo de Evento
                    </label>
                    <select
                      required
                      name="tipoEvento"
                      value={formData.tipoEvento || ''}
                      onChange={handleInputChange}
                      className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors bg-white text-gray-800"
                    >
                      <option value="">Selecione...</option>
                      <option value="Confraternização">Confraternização</option>
                      <option value="Aniversário">Aniversário</option>
                      <option value="Casamento">Casamento</option>
                      <option value="Outro">Outro</option>
                    </select>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-xs font-bold text-gray-500 uppercase mb-1 flex items-center gap-1">
                      <Clock size={13} className="text-terra-lime" /> Duração do Evento
                    </label>
                    <input
                      required
                      type="text"
                      name="duracaoEvento"
                      value={formData.duracaoEvento || ''}
                      onChange={handleInputChange}
                      placeholder="Ex: 4 horas, 6 horas ou dia todo"
                      className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors"
                    />
                  </div>
                </>
              ) : (
                <div className="flex flex-col md:col-span-2">
                  <label className="text-xs font-bold text-gray-500 uppercase mb-1">Horário</label>
                  <select
                    name="horario"
                    value={formData.horario || availableHorarios[0] || ''}
                    onChange={handleInputChange}
                    disabled={!selectedDayAvailability}
                    className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors bg-white text-gray-800 disabled:text-gray-400"
                  >
                    {!selectedDayAvailability ? (
                      <option value="">Selecione um domingo disponível</option>
                    ) : (
                      availableHorarios.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}

              {isEventos && selectedDayAvailability && availableHorarios.length > 0 && (
                <div className="flex flex-col md:col-span-2">
                  <label className="text-xs font-bold text-gray-500 uppercase mb-1">
                    Horário de Início Disponível
                  </label>
                  <select
                    name="horario"
                    value={formData.horario || availableHorarios[0] || ''}
                    onChange={handleInputChange}
                    className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors bg-transparent"
                  >
                    {availableHorarios.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Quantos Convidados (Crianças e Adultos) */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-gray-200 space-y-4">
              <h3 className="text-sm font-bold text-terra-green uppercase flex items-center gap-2">
                <Users size={18} className="text-terra-lime" /> Quantidade de Convidados
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Crianças
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={
                      formData.convidadosCriancas ? String(formData.convidadosCriancas) : ''
                    }
                    onChange={(e) => handleGuestDigitsChange('convidadosCriancas', e.target.value)}
                    placeholder="0"
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-center text-lg font-bold text-terra-green outline-none focus:border-terra-lime placeholder:text-gray-300"
                  />
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Adultos
                  </label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]+"
                    value={formData.convidadosAdultos ? String(formData.convidadosAdultos) : ''}
                    onChange={(e) => handleGuestDigitsChange('convidadosAdultos', e.target.value)}
                    placeholder="0"
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-center text-lg font-bold text-terra-green outline-none focus:border-terra-lime placeholder:text-gray-300"
                  />
                </div>
              </div>
              {!isEventos && (
                <p className="text-xs text-gray-500 italic">
                  Valores de referência Café Colonial: Adultos e acima de 10 anos R$ 64,90 •
                  Crianças de 5 a 9 anos R$ 54,90 • Até 4 anos cortesia (informe idades nas
                  observações abaixo se desejar).
                </p>
              )}
            </div>

            <div className="flex flex-col">
              <label className="text-xs font-bold text-gray-500 uppercase mb-2">
                Observações / Detalhes Adicionais
              </label>
              <textarea
                name="observacoes"
                value={formData.observacoes || ''}
                onChange={handleInputChange}
                rows={3}
                placeholder={
                  isEventos
                    ? 'Conte mais sobre o evento, horário desejado ou necessidades especiais...'
                    : 'Ex: idades das crianças, restrições alimentares ou comemoração especial...'
                }
                className="bg-gray-50 border border-gray-200 rounded-xl p-4 focus:border-terra-lime outline-none resize-none"
              />
            </div>

            <div className="pt-4 border-t border-gray-100">
              <SignaturePad
                label="ASSINATURA (Confirmação da data e aceite dos termos)"
                onSave={(data) =>
                  setFormData((prev) => ({ ...prev, assinaturaConfirmacao: data }))
                }
              />
            </div>

            {submitError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2">
                <AlertCircle size={18} /> {submitError}
              </div>
            )}

            <div className="text-center pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="bg-terra-green hover:bg-terra-lime disabled:opacity-60 disabled:cursor-wait text-white px-8 py-3.5 rounded-full font-bold text-sm sm:text-base shadow-xl transition-all inline-flex items-center justify-center gap-2 transform hover:scale-105"
              >
                <span>{submitting ? 'ENVIANDO...' : 'ENVIAR PRÉ-AGENDAMENTO'}</span>
                <Send size={17} />
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ==============================================================
  // PORTAL DE ACESSO EXCLUSIVO PARA AGÊNCIAS
  // ==============================================================
  if (selectedCategory === 'pedagogico_agencia' && !unlockedAgency) {
    const whatsappNotifyText = firstAccessSent
      ? `Olá Fazenda Ituaú! Sou ${firstAccessSent.responsavel} da agência *${firstAccessSent.nomeAgencia}* e acabei de solicitar o *Primeiro Acesso* no site (Protocolo ${firstAccessSent.id}).\nWhatsApp: ${firstAccessSent.telefone}\nE-mail: ${firstAccessSent.email}\nPoderiam liberar meu código de acesso, por favor?`
      : '';

    return (
      <div className="max-w-2xl mx-auto py-12 px-4 animate-fadeIn">
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          className="inline-flex items-center gap-2 text-sm font-bold text-terra-green hover:text-terra-lime mb-6 transition-colors"
        >
          <ArrowLeft size={17} /> Voltar para escolher modalidade
        </button>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
          <div className="bg-terra-green p-8 text-white text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center mx-auto mb-4">
              <Lock size={30} className="text-terra-lime" />
            </div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest bg-terra-lime text-white px-3 py-1 rounded-full mb-3">
              Área Exclusiva de Agências
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Turismo Pedagógico – Agência
            </h1>
            <p className="text-sm text-white/80 mt-2 max-w-md mx-auto">
              Para visualizar os pacotes e valores exclusivos de agência, informe seu código de
              acesso ou solicite seu primeiro acesso.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Switch between Already have code / First access */}
            <div className="grid grid-cols-2 gap-3 bg-slate-100 p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setAgencyGateMode('login');
                  setFirstAccessSent(null);
                  setAgencyAuthError('');
                }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  agencyGateMode === 'login'
                    ? 'bg-white text-terra-green shadow-sm'
                    : 'text-gray-600 hover:text-terra-green'
                }`}
              >
                <KeyRound size={16} /> Já tenho código
              </button>
              <button
                type="button"
                onClick={() => {
                  setAgencyGateMode('first_access');
                  setAgencyAuthError('');
                }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  agencyGateMode === 'first_access'
                    ? 'bg-white text-terra-green shadow-sm'
                    : 'text-gray-600 hover:text-terra-green'
                }`}
              >
                <Sparkles size={16} /> Primeiro Acesso
              </button>
            </div>

            {agencyGateMode === 'login' ? (
              <form onSubmit={handleAgencyLogin} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Código Único da Agência
                  </label>
                  <input
                    required
                    type="text"
                    value={agencyCodeInput}
                    onChange={(e) => {
                      setAgencyCodeInput(e.target.value.toUpperCase());
                      setAgencyAuthError('');
                    }}
                    placeholder="Ex: AG-TUR9A-4829"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-terra-lime focus:ring-2 focus:ring-terra-lime/20 outline-none text-base font-mono font-bold uppercase text-terra-green"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Telefone ou E-mail Cadastrado
                  </label>
                  <input
                    required
                    type="text"
                    value={agencyContactInput}
                    onChange={(e) => {
                      setAgencyContactInput(formatSmartContactInput(e.target.value));
                      setAgencyAuthError('');
                    }}
                    placeholder="(11) 99999-9999 ou contato@agencia.com.br"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-terra-lime focus:ring-2 focus:ring-terra-lime/20 outline-none text-sm text-gray-800"
                  />
                </div>

                {agencyAuthError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-bold flex items-start gap-2">
                    <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                    <span>{agencyAuthError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={agencyAuthLoading}
                  className="w-full bg-terra-green hover:bg-terra-lime text-white font-bold py-3.5 rounded-xl shadow-lg transition-colors text-sm sm:text-base disabled:opacity-60"
                >
                  {agencyAuthLoading ? 'Validando acesso...' : 'Acessar Formulário de Agência'}
                </button>

                <div className="text-center pt-2 border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-2">
                    Ainda não possui um código de acesso exclusivo?
                  </p>
                  <button
                    type="button"
                    onClick={() => setAgencyGateMode('first_access')}
                    className="text-sm font-bold text-terra-lime hover:text-terra-green underline"
                  >
                    Clique aqui para solicitar seu Primeiro Acesso
                  </button>
                </div>
              </form>
            ) : firstAccessSent ? (
              <div className="text-center py-4 space-y-5">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle size={36} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-terra-green">
                    Solicitação Recebida!
                  </h2>
                  <p className="text-xs font-mono text-gray-500 mt-1">
                    Protocolo: {firstAccessSent.id}
                  </p>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed max-w-md mx-auto">
                  Seu cadastro como <strong>{firstAccessSent.nomeAgencia}</strong> está{' '}
                  <strong>Aguardando Liberação</strong>. Clique no botão abaixo para avisar nossa
                  equipe no WhatsApp e agilizar o envio do seu código!
                </p>

                <a
                  href={buildWhatsAppUrl(adminSettings.adminWhatsappAgencias, whatsappNotifyText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-7 py-3.5 rounded-full shadow-lg transition-colors text-sm"
                >
                  <MessageCircle size={18} />
                  Avisar no WhatsApp da Fazenda
                </a>

                <div className="pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => {
                      setFirstAccessSent(null);
                      setAgencyGateMode('login');
                    }}
                    className="text-xs font-bold text-terra-green hover:underline"
                  >
                    Já recebi meu código • Ir para o login
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFirstAccessSubmit} className="space-y-4">
                <div className="bg-emerald-50/70 border border-emerald-100 rounded-2xl p-4 text-xs text-terra-green leading-relaxed">
                  Preencha os dados abaixo para solicitar seu código único de agência. Após o envio,
                  você poderá nos avisar direto pelo WhatsApp para liberação imediata.
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Nome da Agência
                  </label>
                  <input
                    required
                    type="text"
                    value={firstAccessForm.nomeAgencia}
                    onChange={(e) =>
                      setFirstAccessForm({ ...firstAccessForm, nomeAgencia: e.target.value })
                    }
                    placeholder="Ex: Mundo Kids Turismo Pedagógico"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Nome do Responsável
                  </label>
                  <input
                    required
                    type="text"
                    value={firstAccessForm.responsavel}
                    onChange={(e) =>
                      setFirstAccessForm({ ...firstAccessForm, responsavel: e.target.value })
                    }
                    placeholder="Nome completo"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                      WhatsApp de Contato
                    </label>
                    <input
                      required
                      type="tel"
                      value={firstAccessForm.telefone}
                      onChange={(e) =>
                        setFirstAccessForm({
                          ...firstAccessForm,
                          telefone: formatPhoneBR(e.target.value),
                        })
                      }
                      maxLength={15}
                      placeholder="(11) 99999-9999"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                      E-mail
                    </label>
                    <input
                      required
                      type="email"
                      value={firstAccessForm.email}
                      onChange={(e) =>
                        setFirstAccessForm({ ...firstAccessForm, email: e.target.value })
                      }
                      placeholder="contato@agencia.com.br"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                    />
                  </div>
                </div>

                {firstAccessError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold flex items-start gap-2">
                    <AlertCircle size={17} className="flex-shrink-0 mt-0.5" />
                    <span>{firstAccessError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={firstAccessSubmitting}
                  className="w-full bg-terra-green hover:bg-terra-lime disabled:opacity-60 disabled:cursor-wait text-white font-bold py-3.5 rounded-xl shadow-lg transition-colors text-sm sm:text-base"
                >
                  {firstAccessSubmitting
                    ? 'Enviando solicitação...'
                    : 'Enviar Solicitação de Primeiro Acesso'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==============================================================
  // TURISMO PEDAGÓGICO (ESCOLA & AGÊNCIA) FULL VOUCHER FORM
  // ==============================================================
  return (
    <div className="max-w-5xl mx-auto py-10 px-4 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          className="inline-flex items-center gap-2 text-sm font-bold text-terra-green hover:text-terra-lime transition-colors"
        >
          <ArrowLeft size={17} /> Voltar para escolher modalidade
        </button>

        {selectedCategory === 'pedagogico_agencia' && unlockedAgency && (
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-full text-xs">
            <span className="flex items-center gap-1.5 font-bold text-terra-green">
              <ShieldCheck size={16} className="text-terra-lime" />
              {unlockedAgency.nomeAgencia} ({unlockedAgency.codigo})
            </span>
            <button
              type="button"
              onClick={handleAgencyLogout}
              className="text-red-600 font-bold hover:underline"
            >
              Sair
            </button>
          </div>
        )}
      </div>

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
          <span className="inline-block text-[11px] font-bold uppercase tracking-widest bg-terra-lime text-white px-3 py-1 rounded-full mb-3">
            {selectedCategory === 'pedagogico_escola'
              ? 'Turismo Pedagógico – Escola'
              : `Turismo Pedagógico – Agência (${unlockedAgency?.nomeAgencia || ''})`}
          </span>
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

          {/* Section 1: Basic Info (Origem removida pois já foi definida antes) */}
          <div className="space-y-6">
            <h3 className="flex items-center gap-2 text-xl font-bold text-terra-green border-b pb-2">
              <UserCircle size={24} className="text-terra-lime" /> Informações Básicas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col md:col-span-2">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">
                  Data do Agendamento (Dia/Mês/Ano) — Segunda a Sexta
                </label>
                <BrazilianDateInput
                  value={formData.dataAgendamento || ''}
                  onChange={(val) => {
                    setSubmitError('');
                    setFormData((prev) => ({ ...prev, dataAgendamento: val }));
                  }}
                  availability={availability}
                  category="pedagogico"
                  occupancyMap={occupancyMap}
                  helperText={`Somente de segunda a sexta • Capacidade máxima: ${MAX_PEDAGOGICO_DAILY_CAPACITY} pessoas/dia (alunos + prof. + monitores).`}
                />
                {selectedDayAvailability && (
                  <div
                    className={`mt-2 inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border w-fit ${
                      pedagogicoRemainingSpots <= 20
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-emerald-50 text-terra-green border-emerald-200'
                    }`}
                  >
                    <Users size={14} />
                    <span>
                      Vagas disponíveis em {formData.dataAgendamento}:{' '}
                      <strong>
                        {pedagogicoRemainingSpots} de {MAX_PEDAGOGICO_DAILY_CAPACITY}
                      </strong>
                    </span>
                    {pedagogicoBookedOnDate > 0 && (
                      <span className="font-normal opacity-80">
                        ({pedagogicoBookedOnDate} já reservada(s))
                      </span>
                    )}
                  </div>
                )}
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
                  maxLength={15}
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
                  autoComplete="off"
                  value={formData.nomeEscola || ''}
                  onChange={handleInputChange}
                  className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Escolha seu Roteiro (movido para cima de Horário, Faixa Etária e Quantidades) */}
          <div className="space-y-6">
            <div className="border-b pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-xl font-bold text-terra-green">
                <Compass size={24} className="text-terra-lime" /> Escolha seu Roteiro
              </h3>
              <span className="text-xs text-gray-500">
                Clique em um dos roteiros abaixo para selecioná-lo
              </span>
            </div>

            {formData.pacoteEscolhido ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 text-sm text-terra-green flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-bold">
                  <CheckCircle size={18} className="text-terra-lime flex-shrink-0" />
                  Roteiro selecionado: <strong>{formData.pacoteEscolhido}</strong>
                </span>
                <span className="text-xs text-emerald-700 hidden sm:inline">
                  Clique em outro card para trocar
                </span>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-xs font-bold text-amber-800 flex items-center gap-2">
                <Info size={16} className="flex-shrink-0" />
                Clique no card do roteiro desejado abaixo antes de preencher horários e quantidades.
              </div>
            )}

            {activePackages.length === 0 ? (
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 text-center text-sm text-gray-600">
                {selectedCategory === 'pedagogico_agencia'
                  ? 'Nenhum roteiro disponível para agências no momento. Entre em contato pelo WhatsApp (11) 99360-8808.'
                  : 'Nenhum roteiro disponível no momento. Entre em contato pelo WhatsApp (11) 99360-8808.'}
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
                                  {val > 0 ? formatCurrencyDisplay(val) : 'Isento'}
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

          {/* Section 3: Horário, Faixa Etária & Quantidades */}
          <div className="space-y-6">
            <h3 className="flex items-center gap-2 text-xl font-bold text-terra-green border-b pb-2">
              <BookOpen size={24} className="text-terra-lime" /> Horário, Faixa Etária e Quantidades
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">
                  Horário Disponível
                </label>
                <select
                  required
                  name="horario"
                  value={formData.horario || ''}
                  onChange={handleInputChange}
                  disabled={!selectedDayAvailability || !formData.pacoteEscolhido || filteredHorarios.length === 0}
                  className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors bg-transparent disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                  {!selectedDayAvailability ? (
                    <option value="">Selecione uma data disponível acima</option>
                  ) : !formData.pacoteEscolhido ? (
                    <option value="">Escolha um roteiro acima primeiro</option>
                  ) : filteredHorarios.length === 0 ? (
                    <option value="">Nenhum horário compatível disponível nesta data</option>
                  ) : (
                    <>
                      <option value="">Escolha o horário...</option>
                      {filteredHorarios.map((h) => (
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

            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-gray-700 uppercase">
                  Números Previstos
                </h4>
                <span className="text-xs font-bold text-gray-500">
                  Soma (alunos + prof. + monitores):{' '}
                  <strong
                    className={
                      pedagogicoExceedsCapacity ? 'text-red-600' : 'text-terra-green'
                    }
                  >
                    {pedagogicoRequestedCount}
                  </strong>
                  {selectedDayAvailability && (
                    <> / {pedagogicoRemainingSpots} vaga(s) livre(s)</>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {(['alunos', 'professores', 'monitores', 'motoristas'] as const).map((field) => (
                  <div key={field} className="flex flex-col">
                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-1">
                      {field}
                      {field === 'motoristas' ? ' (não conta no limite)' : ''}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={
                        formData.numPrevistos?.[field]
                          ? String(formData.numPrevistos[field])
                          : ''
                      }
                      onChange={(e) => handleNestedChange('numPrevistos', field, e.target.value)}
                      placeholder="0"
                      className="bg-white border border-gray-200 rounded-lg p-2 text-center focus:border-terra-lime outline-none font-bold placeholder:text-gray-300"
                    />
                  </div>
                ))}
              </div>

              {pedagogicoExceedsCapacity && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-xs font-bold flex items-start gap-2">
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  <span>
                    Limite diário de {MAX_PEDAGOGICO_DAILY_CAPACITY} pessoas ultrapassado! Em{' '}
                    {formData.dataAgendamento} já há {pedagogicoBookedOnDate} pessoa(s) agendada(s)
                    e restam apenas {pedagogicoRemainingSpots} vaga(s). Escolha outra data ou reduza
                    a quantidade de alunos/professores/monitores.
                  </span>
                </div>
              )}
            </div>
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
              disabled={submitting}
              className="bg-terra-green hover:bg-terra-lime disabled:opacity-60 disabled:cursor-wait text-white px-6 sm:px-10 py-3 sm:py-3.5 rounded-full font-bold text-xs sm:text-base max-w-[235px] sm:max-w-none leading-tight shadow-xl transition-all flex items-center justify-center gap-2 mx-auto transform hover:scale-105"
            >
              <span>{submitting ? 'ENVIANDO...' : 'ENVIAR FORMULÁRIO COMPLETO'}</span>
              <Send size={17} className="flex-shrink-0" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;
