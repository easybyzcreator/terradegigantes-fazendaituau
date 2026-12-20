import React, { useState, useEffect, useMemo } from 'react';
import {
  Lock,
  LogOut,
  ArrowLeft,
  Calendar,
  Clock,
  ClipboardList,
  CheckCircle,
  Search,
  Trash2,
  Printer,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Save,
  Users,
  DollarSign,
  CreditCard,
  AlertTriangle,
  Eye,
  EyeOff,
  Phone,
  Mail,
  School,
  Ban,
  Check,
  Compass,
  Edit3,
  Utensils,
  FileText,
  Wallet,
  Package,
  TrendingUp,
  TrendingDown,
  Image as ImageIcon,
  Video,
  PartyPopper,
  Coffee,
  ArrowUpCircle,
  ArrowDownCircle,
  Briefcase,
  KeyRound,
  MessageCircle,
  RefreshCw,
} from 'lucide-react';
import {
  AdminSettings,
  AgencyAccess,
  AgencyRequest,
  AvailabilityCategory,
  AvailabilityDay,
  BookingCategory,
  BookingData,
  BookingStatus,
  DateOccupancy,
  FinanceTransaction,
  InventoryItem,
  PackageAudience,
  PackageOption,
  PaymentMethod,
  SitePageContent,
} from '../types';
import {
  DEFAULT_CAFE_HORARIOS,
  DEFAULT_EVENTOS_HORARIOS,
  DEFAULT_HORARIOS,
  MAX_PEDAGOGICO_DAILY_CAPACITY,
  buildWhatsAppUrl,
  compareDatesBR,
  deleteAgencyAccess,
  deleteAgencyRequest,
  deleteBookingRecord,
  deleteFinanceTransaction,
  deleteInventoryItem,
  formatDateBR,
  generateUniqueAgencyCode,
  getDateOccupancy,
  getDefaultHorariosForCategory,
  initCloudSync,
  isAllowedWeekday,
  loadAdminSettings,
  loadAgencies,
  loadAgencyRequests,
  loadAvailability,
  loadBookings,
  loadFinanceTransactions,
  loadInventoryItems,
  loadOccupancyMap,
  loadPackages,
  loadSitePageContent,
  parseDateBR,
  recomputeAndSyncAllOccupancy,
  saveAdminSettings,
  saveAgencyAccess,
  saveAvailability,
  saveFinanceTransaction,
  saveInventoryItem,
  savePackages,
  saveSitePageContent,
  subscribeStorageUpdates,
  updateAgencyRequestStatus,
  updateBookingRecord,
} from '../utils/storage';
import {
  formatCurrencyDisplay,
  formatCurrencyValueBR,
  formatPhoneBR,
  maskCurrencyInputBR,
  parseCurrencyInputBR,
} from '../utils/formatters';
import { registerAdminAccessWithStatus } from '../firebase';
import SignaturePad from './SignaturePad';

const ADMIN_PASSWORD = 'admin123';
const AUTH_SESSION_KEY = 'terra_admin_auth';
const LOGO_URL =
  'https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/logo%20terra%20de%20gigantes.png';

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
const WEEKDAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const STATUS_BADGE_MAP: Record<BookingStatus, string> = {
  Pendente: 'bg-amber-100 text-amber-800 border-amber-200',
  Confirmado: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Concluído: 'bg-sky-100 text-sky-800 border-sky-200',
  Cancelado: 'bg-red-100 text-red-800 border-red-200',
};

const CATEGORY_LABELS: Record<BookingCategory, string> = {
  pedagogico_escola: 'Pedagógico • Escola',
  pedagogico_agencia: 'Pedagógico • Agência',
  eventos: 'Eventos (Sábado)',
  cafe_colonial: 'Café Colonial (Domingo)',
};

const CATEGORY_BADGES: Record<BookingCategory, string> = {
  pedagogico_escola: 'bg-emerald-50 text-terra-green border-emerald-200',
  pedagogico_agencia: 'bg-sky-50 text-sky-800 border-sky-200',
  eventos: 'bg-purple-50 text-purple-800 border-purple-200',
  cafe_colonial: 'bg-amber-50 text-amber-800 border-amber-200',
};

const CATEGORY_CALENDAR_STYLES: Record<
  BookingCategory,
  { card: string; dot: string; label: string }
> = {
  pedagogico_escola: {
    card: 'border-emerald-400 bg-emerald-50/75 hover:bg-emerald-50 text-emerald-950',
    dot: 'bg-emerald-500',
    label: 'Escola',
  },
  pedagogico_agencia: {
    card: 'border-sky-400 bg-sky-50/75 hover:bg-sky-50 text-sky-950',
    dot: 'bg-sky-500',
    label: 'Agência',
  },
  eventos: {
    card: 'border-purple-400 bg-purple-50/75 hover:bg-purple-50 text-purple-950',
    dot: 'bg-purple-500',
    label: 'Eventos',
  },
  cafe_colonial: {
    card: 'border-amber-400 bg-amber-50/75 hover:bg-amber-50 text-amber-950',
    dot: 'bg-amber-500',
    label: 'Café Colonial',
  },
};

const PAYMENT_METHODS: PaymentMethod[] = ['Dinheiro', 'PIX', 'Cartão', 'Depósito', 'Cheque'];

type AdminTab = 'bookings' | 'availability' | 'packages' | 'agencies' | 'pages' | 'finance';

function getBookingCategory(b: BookingData): BookingCategory {
  if (b.bookingCategory) return b.bookingCategory;
  return b.agenciaOuDireto === 'Agência' ? 'pedagogico_agencia' : 'pedagogico_escola';
}

interface AdminPanelProps {
  onExitAdmin: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ onExitAdmin }) => {
  const [authenticated, setAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const [syncRetryKey, setSyncRetryKey] = useState(0);

  const [activeAdminTab, setActiveAdminTab] = useState<AdminTab>('bookings');

  // Bookings state
  const [bookings, setBookings] = useState<BookingData[]>(() => loadBookings());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'TODOS' | BookingStatus>('TODOS');
  const [categoryFilter, setCategoryFilter] = useState<
    'TODOS' | 'PEDAGOGICO' | 'EVENTOS' | 'CAFE_COLONIAL'
  >('TODOS');
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(() => {
    const initial = loadBookings();
    return initial[0]?.id || null;
  });
  const [editingBooking, setEditingBooking] = useState<BookingData | null>(null);
  const [saveFeedback, setSaveFeedback] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [bookingsViewMode, setBookingsViewMode] = useState<'list' | 'week' | 'month'>('week');
  const [bookingCalAnchor, setBookingCalAnchor] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [calendarModalBookingId, setCalendarModalBookingId] = useState<string | null>(null);
  const [editingClientInfo, setEditingClientInfo] = useState(false);

  // Availability state
  const [availCategory, setAvailCategory] = useState<AvailabilityCategory>('pedagogico');
  const [availability, setAvailability] = useState<AvailabilityDay[]>(() =>
    loadAvailability('pedagogico')
  );
  const [occupancyMap, setOccupancyMap] = useState<Record<string, DateOccupancy>>(() =>
    loadOccupancyMap()
  );
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => formatDateBR(today));
  const [customHorarioInput, setCustomHorarioInput] = useState('');
  const [availabilityFeedback, setAvailabilityFeedback] = useState('');
  const [confirmClearMonth, setConfirmClearMonth] = useState(false);

  // Packages state
  const [packages, setPackages] = useState<PackageOption[]>(() => loadPackages());
  const [packageAudienceFilter, setPackageAudienceFilter] = useState<'TODOS' | PackageAudience>(
    'TODOS'
  );
  const emptyPackageForm: Omit<PackageOption, 'id'> = {
    nome: '',
    descricaoRoteiro: '',
    refeicoes: '',
    valorAluno: 0,
    valorProfessor: 0,
    valorMonitor: 0,
    valorMotorista: 0,
    cortesias: '',
    observacaoValor: '',
    publicoAlvo: 'escola',
    ativo: true,
  };
  const [packageForm, setPackageForm] = useState<Omit<PackageOption, 'id'>>(emptyPackageForm);
  const [useForSchool, setUseForSchool] = useState(true);
  const [useForAgency, setUseForAgency] = useState(true);
  const [samePricesForBoth, setSamePricesForBoth] = useState(false);
  const emptyAgencyPriceForm = {
    valorAluno: 0,
    valorProfessor: 0,
    valorMonitor: 0,
    valorMotorista: 0,
    cortesias: '',
    observacaoValor: '',
  };
  const [agencyPriceForm, setAgencyPriceForm] = useState(emptyAgencyPriceForm);
  const [editingGroupKey, setEditingGroupKey] = useState<string | null>(null);
  const [packageFeedback, setPackageFeedback] = useState('');
  const [confirmDeletePkgId, setConfirmDeletePkgId] = useState<string | null>(null);

  // Agencies & Access state
  const [agencies, setAgencies] = useState<AgencyAccess[]>(() => loadAgencies());
  const [agencyRequests, setAgencyRequests] = useState<AgencyRequest[]>(() => loadAgencyRequests());
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => loadAdminSettings());
  const [settingsFeedback, setSettingsFeedback] = useState('');
  const [agencySearch, setAgencySearch] = useState('');
  const emptyAgencyForm = {
    nomeAgencia: '',
    responsavel: '',
    telefone: '',
    email: '',
    codigo: '',
    observacoes: '',
    ativo: true,
  };
  const [agencyForm, setAgencyForm] = useState(emptyAgencyForm);
  const [editingAgencyId, setEditingAgencyId] = useState<string | null>(null);
  const [agencyFeedback, setAgencyFeedback] = useState('');
  const [confirmDeleteAgencyId, setConfirmDeleteAgencyId] = useState<string | null>(null);

  // Editable site pages (Eventos & Café Colonial)
  const [editingPageId, setEditingPageId] = useState<'eventos' | 'cafe_colonial'>('eventos');
  const [pageForm, setPageForm] = useState<SitePageContent>(() =>
    loadSitePageContent('eventos')
  );
  const [newHighlightInput, setNewHighlightInput] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [pageFeedback, setPageFeedback] = useState('');

  // Finance & Inventory state
  const [financeSubTab, setFinanceSubTab] = useState<'finance' | 'inventory'>('finance');
  const [transactions, setTransactions] = useState<FinanceTransaction[]>(() =>
    loadFinanceTransactions()
  );
  const [txTypeFilter, setTxTypeFilter] = useState<'TODOS' | 'Entrada' | 'Saída'>('TODOS');
  const [txMonthFilter, setTxMonthFilter] = useState<string>('TODOS');
  const [txSearch, setTxSearch] = useState('');
  const [txForm, setTxForm] = useState<{
    tipo: 'Entrada' | 'Saída';
    categoria: string;
    descricao: string;
    valor: string;
    data: string;
    formaPagamento: PaymentMethod | 'Transferência';
  }>({
    tipo: 'Entrada',
    categoria: 'Turismo Pedagógico',
    descricao: '',
    valor: '',
    data: formatDateBR(new Date()),
    formaPagamento: 'PIX',
  });
  const [txFeedback, setTxFeedback] = useState('');
  const [confirmDeleteTxId, setConfirmDeleteTxId] = useState<string | null>(null);

  // Inventory state
  const [inventory, setInventory] = useState<InventoryItem[]>(() => loadInventoryItems());
  const emptyInvForm = {
    nome: '',
    categoria: 'Alimentos & Café',
    quantidade: 0,
    unidade: 'un',
    estoqueMinimo: 5,
    custoUnitario: 0,
  };
  const [invForm, setInvForm] = useState(emptyInvForm);
  const [editingInvId, setEditingInvId] = useState<string | null>(null);
  const [invFeedback, setInvFeedback] = useState('');
  const [confirmDeleteInvId, setConfirmDeleteInvId] = useState<string | null>(null);
  const [adjustingItem, setAdjustingItem] = useState<{
    item: InventoryItem;
    mode: 'add' | 'remove';
  } | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<string>('1');
  const [adjustRecordFinance, setAdjustRecordFinance] = useState(true);

  // Connect Firebase anonymous session + Firestore real-time sync when authenticated
  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;
    let unsubCloud: (() => void) | undefined;
    setCloudError('');

    void registerAdminAccessWithStatus(ADMIN_PASSWORD).then((res) => {
      if (cancelled) return;
      if (!res.ok) {
        setCloudError(
          `Não foi possível conectar ao Firebase: ${res.error || 'verifique as regras e autenticação.'}`
        );
        return;
      }
      unsubCloud = initCloudSync({
        adminMode: true,
        onError: (context, message) => {
          if (cancelled) return;
          const entry = `${context}: ${message}`;
          setCloudError((prev) => {
            if (!prev) return `Erro ao sincronizar — ${entry}`;
            if (prev.includes(`${context}:`)) return prev;
            return `${prev} | ${entry}`;
          });
        },
      });
      const existingBookings = loadBookings();
      if (existingBookings.length > 0) {
        recomputeAndSyncAllOccupancy(existingBookings);
      }
    });

    return () => {
      cancelled = true;
      unsubCloud?.();
    };
  }, [authenticated, syncRetryKey]);

  // Reload availability when switching category
  useEffect(() => {
    setAvailability(loadAvailability(availCategory));
    setConfirmClearMonth(false);
    setAvailabilityFeedback('');
  }, [availCategory]);

  // Reload page content form when switching page
  useEffect(() => {
    setPageForm(loadSitePageContent(editingPageId));
    setPageFeedback('');
  }, [editingPageId]);

  // Sync live updates across tabs & Firestore listeners
  useEffect(() => {
    const refresh = () => {
      const latestBookings = loadBookings();
      setBookings(latestBookings);
      setAvailability(loadAvailability(availCategory));
      setOccupancyMap(loadOccupancyMap());
      setPackages(loadPackages());
      setAgencies(loadAgencies());
      setAgencyRequests(loadAgencyRequests());
      setAdminSettings(loadAdminSettings());
      setTransactions(loadFinanceTransactions());
      setInventory(loadInventoryItems());
    };
    return subscribeStorageUpdates(refresh);
  }, [availCategory]);

  // Keep selected booking synced into editable form
  useEffect(() => {
    const found = bookings.find((b) => b.id === selectedBookingId) || null;
    if (found) {
      setEditingBooking({
        ...found,
        status: found.status || 'Pendente',
        numReais: {
          alunos: found.numReais?.alunos ?? 0,
          professores: found.numReais?.professores ?? 0,
          monitores: found.numReais?.monitores ?? 0,
          motoristas: found.numReais?.motoristas ?? 0,
        },
        valoresPagos: {
          alunos: found.valoresPagos?.alunos ?? 0,
          professores: found.valoresPagos?.professores ?? 0,
          total:
            (found.valoresPagos?.alunos ?? 0) + (found.valoresPagos?.professores ?? 0),
        },
        formaPagamento: found.formaPagamento || 'Depósito',
        assinaturaEvento: found.assinaturaEvento || '',
      });
    } else {
      setEditingBooking(null);
    }
    setConfirmDeleteId(null);
    setSaveFeedback('');
  }, [selectedBookingId, bookings]);

  // Only exit client-info editing mode when switching to a different booking
  useEffect(() => {
    setEditingClientInfo(false);
  }, [selectedBookingId]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput !== ADMIN_PASSWORD) {
      setAuthError('Senha incorreta. Tente novamente.');
      return;
    }
    setAuthLoading(true);
    try {
      sessionStorage.setItem(AUTH_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    const res = await registerAdminAccessWithStatus(ADMIN_PASSWORD);
    if (!res.ok) {
      setCloudError(
        `Não foi possível conectar ao Firebase: ${res.error || 'verifique as regras e autenticação.'}`
      );
    } else {
      setCloudError('');
    }
    setAuthenticated(true);
    setAuthError('');
    setPasswordInput('');
    setAuthLoading(false);
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // ignore
    }
    setAuthenticated(false);
  };

  // Booking stats & filtering
  const stats = useMemo(() => {
    return {
      total: bookings.length,
      pendentes: bookings.filter((b) => (b.status || 'Pendente') === 'Pendente').length,
      confirmados: bookings.filter((b) => b.status === 'Confirmado').length,
      concluidos: bookings.filter((b) => b.status === 'Concluído').length,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return bookings.filter((b) => {
      const currentStatus = b.status || 'Pendente';
      const cat = getBookingCategory(b);
      if (statusFilter !== 'TODOS' && currentStatus !== statusFilter) return false;
      if (categoryFilter === 'PEDAGOGICO' && cat !== 'pedagogico_escola' && cat !== 'pedagogico_agencia') {
        return false;
      }
      if (categoryFilter === 'EVENTOS' && cat !== 'eventos') return false;
      if (categoryFilter === 'CAFE_COLONIAL' && cat !== 'cafe_colonial') return false;
      if (!q) return true;
      return (
        (b.nomeEscola || '').toLowerCase().includes(q) ||
        (b.responsavel || '').toLowerCase().includes(q) ||
        (b.tipoEvento || '').toLowerCase().includes(q) ||
        (b.dataAgendamento || '').toLowerCase().includes(q) ||
        (b.id || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, searchTerm, statusFilter, categoryFilter]);

  const bookingsByDate = useMemo(() => {
    const map = new Map<string, BookingData[]>();
    filteredBookings.forEach((b) => {
      const key = (b.dataAgendamento || '').trim();
      if (!key) return;
      const list = map.get(key) || [];
      list.push(b);
      map.set(key, list);
    });
    map.forEach((list) => {
      list.sort((a, b) => (a.horario || '').localeCompare(b.horario || ''));
    });
    return map;
  }, [filteredBookings]);

  const calendarWeekDays = useMemo(() => {
    const start = new Date(bookingCalAnchor);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [bookingCalAnchor]);

  const calendarMonthCells = useMemo(() => {
    const year = bookingCalAnchor.getFullYear();
    const month = bookingCalAnchor.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const start = new Date(firstOfMonth);
    start.setDate(1 - firstOfMonth.getDay());

    const lastOfMonth = new Date(year, month + 1, 0);
    const end = new Date(lastOfMonth);
    end.setDate(lastOfMonth.getDate() + (6 - lastOfMonth.getDay()));

    const cells: { date: Date; inCurrentMonth: boolean }[] = [];
    const cursor = new Date(start);
    while (cursor <= end) {
      cells.push({
        date: new Date(cursor),
        inCurrentMonth: cursor.getMonth() === month,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    return cells;
  }, [bookingCalAnchor]);

  const todayDateBR = useMemo(() => {
    const d = new Date();
    return formatDateBR(d);
  }, []);

  const shiftBookingCalendar = (direction: -1 | 1) => {
    setBookingCalAnchor((prev) => {
      const next = new Date(prev);
      if (bookingsViewMode === 'week') {
        next.setDate(next.getDate() + direction * 7);
      } else {
        next.setDate(1);
        next.setMonth(next.getMonth() + direction);
      }
      return next;
    });
  };

  const openBookingInCalendarModal = (item: BookingData) => {
    setSelectedBookingId(item.id || null);
    setCalendarModalBookingId(item.id || null);
  };

  const bookingPeriodLabel =
    bookingsViewMode === 'week'
      ? `${formatDateBR(calendarWeekDays[0])} a ${formatDateBR(calendarWeekDays[6])}`
      : `${MONTHS_PT[bookingCalAnchor.getMonth()]} ${bookingCalAnchor.getFullYear()}`;

  const updateNumReais = (field: keyof BookingData['numReais'], val: string) => {
    if (!editingBooking) return;
    setEditingBooking({
      ...editingBooking,
      numReais: {
        ...editingBooking.numReais,
        [field]: Number(val) || 0,
      },
    });
  };

  const updateValoresPagos = (field: 'alunos' | 'professores', val: string) => {
    if (!editingBooking) return;
    const numericVal = parseCurrencyInputBR(val);
    const nextAlunos = field === 'alunos' ? numericVal : editingBooking.valoresPagos.alunos;
    const nextProf =
      field === 'professores' ? numericVal : editingBooking.valoresPagos.professores;
    setEditingBooking({
      ...editingBooking,
      valoresPagos: {
        alunos: nextAlunos,
        professores: nextProf,
        total: nextAlunos + nextProf,
      },
    });
  };

  const handleSaveBooking = () => {
    if (!editingBooking) return;
    updateBookingRecord(editingBooking);
    setBookings(loadBookings());
    setEditingClientInfo(false);
    setSaveFeedback('Dados do agendamento salvos com sucesso!');
    setTimeout(() => setSaveFeedback(''), 3500);
  };

  const maskDateBRInput = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  };

  const handleDeleteBooking = (id: string) => {
    deleteBookingRecord(id);
    const updated = loadBookings();
    setBookings(updated);
    setConfirmDeleteId(null);
    if (selectedBookingId === id) {
      setSelectedBookingId(updated[0]?.id || null);
    }
  };

  const bookingAlreadyInFinance = useMemo(() => {
    if (!editingBooking?.id) return false;
    return transactions.some((t) => t.bookingId === editingBooking.id);
  }, [transactions, editingBooking]);

  const handleLaunchBookingToFinance = () => {
    if (!editingBooking || !editingBooking.id) return;
    const valor = editingBooking.valoresPagos?.total ?? 0;
    if (valor <= 0) {
      setSaveFeedback('Informe os Valores Pagos (Total > R$ 0,00) antes de lançar no Financeiro.');
      setTimeout(() => setSaveFeedback(''), 4000);
      return;
    }
    const cat = getBookingCategory(editingBooking);
    const categoriaFin =
      cat === 'eventos'
        ? 'Eventos'
        : cat === 'cafe_colonial'
          ? 'Café Colonial'
          : 'Turismo Pedagógico';

    const tx: FinanceTransaction = {
      id: `FIN-${editingBooking.id}`,
      tipo: 'Entrada',
      categoria: categoriaFin,
      descricao: `${editingBooking.nomeEscola || editingBooking.responsavel} (${editingBooking.dataAgendamento})`,
      valor,
      data: editingBooking.dataAgendamento || formatDateBR(new Date()),
      formaPagamento: editingBooking.formaPagamento || 'PIX',
      bookingId: editingBooking.id,
      createdAt: new Date().toISOString(),
    };
    saveFinanceTransaction(tx);
    setTransactions(loadFinanceTransactions());
    setSaveFeedback(`Receita de ${formatCurrencyDisplay(valor)} lançada no Financeiro!`);
    setTimeout(() => setSaveFeedback(''), 4000);
  };

  // Availability helpers
  const availabilityMap = useMemo(() => {
    const map = new Map<string, AvailabilityDay>();
    availability.forEach((d) => map.set(d.date, d));
    return map;
  }, [availability]);

  const selectedDateInvalidForCategory = useMemo(() => {
    const parsed = parseDateBR(selectedDateStr);
    if (!parsed) return false;
    return !isAllowedWeekday(parsed, availCategory);
  }, [selectedDateStr, availCategory]);

  const selectedDayRecord: AvailabilityDay = useMemo(() => {
    const existing = availabilityMap.get(selectedDateStr);
    if (existing) return existing;
    return {
      date: selectedDateStr,
      enabled: !selectedDateInvalidForCategory,
      horarios: [...getDefaultHorariosForCategory(availCategory)],
    };
  }, [availabilityMap, selectedDateStr, availCategory, selectedDateInvalidForCategory]);

  const selectedDayOccupancy = useMemo(
    () => getDateOccupancy(selectedDateStr, occupancyMap),
    [selectedDateStr, occupancyMap]
  );

  const persistDayConfig = (nextDay: AvailabilityDay, message = 'Disponibilidade atualizada!') => {
    const others = availability.filter((d) => d.date !== nextDay.date);
    const nextList = [...others, nextDay];
    saveAvailability(nextList, availCategory);
    setAvailability(loadAvailability(availCategory));
    setAvailabilityFeedback(message);
    setTimeout(() => setAvailabilityFeedback(''), 3000);
  };

  const toggleDayEnabled = () => {
    if (selectedDateInvalidForCategory) {
      setAvailabilityFeedback(
        availCategory === 'eventos'
          ? 'Eventos acontecem somente aos sábados.'
          : availCategory === 'cafe_colonial'
            ? 'Café Colonial acontece somente aos domingos.'
            : 'Turismo Pedagógico acontece somente de segunda a sexta.'
      );
      setTimeout(() => setAvailabilityFeedback(''), 3500);
      return;
    }
    const nextEnabled = !(selectedDayRecord.enabled && selectedDayRecord.horarios.length > 0);
    const defaults = getDefaultHorariosForCategory(availCategory);
    const nextHorarios =
      nextEnabled && selectedDayRecord.horarios.length === 0
        ? [...defaults]
        : selectedDayRecord.horarios;
    persistDayConfig(
      {
        ...selectedDayRecord,
        enabled: nextEnabled,
        horarios: nextEnabled ? nextHorarios : selectedDayRecord.horarios,
      },
      nextEnabled
        ? `Data ${selectedDayRecord.date} liberada!`
        : `Data ${selectedDayRecord.date} bloqueada.`
    );
  };

  const toggleHorarioForSelectedDay = (horario: string) => {
    const exists = selectedDayRecord.horarios.includes(horario);
    const nextHorarios = exists
      ? selectedDayRecord.horarios.filter((h) => h !== horario)
      : [...selectedDayRecord.horarios, horario];
    persistDayConfig({
      ...selectedDayRecord,
      enabled: nextHorarios.length > 0 ? selectedDayRecord.enabled : false,
      horarios: nextHorarios,
    });
  };

  const handleAddCustomHorario = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customHorarioInput.trim();
    if (!trimmed) return;
    if (selectedDateInvalidForCategory) return;
    if (selectedDayRecord.horarios.includes(trimmed)) {
      setCustomHorarioInput('');
      return;
    }
    persistDayConfig(
      {
        ...selectedDayRecord,
        enabled: true,
        horarios: [...selectedDayRecord.horarios, trimmed],
      },
      `Horário "${trimmed}" adicionado em ${selectedDayRecord.date}.`
    );
    setCustomHorarioInput('');
  };

  const handleRemoveDayEntry = (dateStr: string) => {
    const next = availability.filter((d) => d.date !== dateStr);
    saveAvailability(next, availCategory);
    setAvailability(loadAvailability(availCategory));
    setAvailabilityFeedback(`Configuração da data ${dateStr} removida.`);
    setTimeout(() => setAvailabilityFeedback(''), 3000);
  };

  const handleBatchOpenMonth = () => {
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const map = new Map<string, AvailabilityDay>();
    availability.forEach((d) => map.set(d.date, d));
    const defaults = getDefaultHorariosForCategory(availCategory);

    let added = 0;
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(calYear, calMonth, day);
      dateObj.setHours(0, 0, 0, 0);
      if (dateObj < today) continue;
      if (isAllowedWeekday(dateObj, availCategory)) {
        const key = formatDateBR(dateObj);
        const existing = map.get(key);
        if (existing && !existing.enabled) {
          map.set(key, {
            date: key,
            enabled: true,
            horarios:
              existing.horarios.length > 0 ? existing.horarios : [...defaults],
          });
          added++;
        }
      }
    }
    saveAvailability(Array.from(map.values()), availCategory);
    setAvailability(loadAvailability(availCategory));
    const labelTarget =
      availCategory === 'eventos'
        ? 'sábados'
        : availCategory === 'cafe_colonial'
          ? 'domingos'
          : 'dias úteis (Seg a Sex)';
    setAvailabilityFeedback(
      added > 0
        ? `${added} ${labelTarget} desbloqueado(s) em ${MONTHS_PT[calMonth]}.`
        : `Todos os ${labelTarget} de ${MONTHS_PT[calMonth]} já estão liberados por padrão.`
    );
    setTimeout(() => setAvailabilityFeedback(''), 3500);
  };

  const handleBlockViewedMonth = () => {
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const map = new Map<string, AvailabilityDay>();
    availability.forEach((d) => map.set(d.date, d));
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(calYear, calMonth, day);
      dateObj.setHours(0, 0, 0, 0);
      if (dateObj < today) continue;
      if (isAllowedWeekday(dateObj, availCategory)) {
        const key = formatDateBR(dateObj);
        const existing = map.get(key);
        map.set(key, {
          date: key,
          enabled: false,
          horarios: existing?.horarios || [],
        });
      }
    }
    saveAvailability(Array.from(map.values()), availCategory);
    setAvailability(loadAvailability(availCategory));
    setConfirmClearMonth(false);
    setAvailabilityFeedback(`Datas de ${MONTHS_PT[calMonth]}/${calYear} bloqueadas.`);
    setTimeout(() => setAvailabilityFeedback(''), 3500);
  };

  const prevCalMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const nextCalMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const daysInCalMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstWeekdayCal = new Date(calYear, calMonth, 1).getDay();

  const sortedConfiguredDays = useMemo(() => {
    return [...availability].sort((a, b) => compareDatesBR(a.date, b.date));
  }, [availability]);

  const activeOpenDaysCount = useMemo(() => {
    return availability.filter((d) => {
      const parsed = parseDateBR(d.date);
      return d.enabled && d.horarios.length > 0 && parsed && parsed >= today;
    }).length;
  }, [availability, today]);

  const groupedPackages = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        nome: string;
        descricaoRoteiro: string;
        refeicoes: string;
        ativo: boolean;
        schoolPkg?: PackageOption;
        agencyPkg?: PackageOption;
      }
    >();

    packages.forEach((pkg) => {
      const key = pkg.nome.trim().toLowerCase();
      const existing = map.get(key) || {
        key,
        nome: pkg.nome.trim(),
        descricaoRoteiro: pkg.descricaoRoteiro,
        refeicoes: pkg.refeicoes,
        ativo: pkg.ativo,
      };
      const aud = pkg.publicoAlvo || 'escola';
      if (aud === 'escola') {
        existing.schoolPkg = pkg;
        existing.nome = pkg.nome.trim();
        existing.descricaoRoteiro = pkg.descricaoRoteiro;
        existing.refeicoes = pkg.refeicoes;
        existing.ativo = pkg.ativo;
      } else if (aud === 'agencia') {
        existing.agencyPkg = pkg;
        if (!existing.schoolPkg) {
          existing.nome = pkg.nome.trim();
          existing.descricaoRoteiro = pkg.descricaoRoteiro;
          existing.refeicoes = pkg.refeicoes;
          existing.ativo = pkg.ativo;
        }
      } else {
        // Legacy 'ambos'
        existing.schoolPkg = existing.schoolPkg || pkg;
        existing.agencyPkg = existing.agencyPkg || pkg;
      }
      map.set(key, existing);
    });

    return Array.from(map.values());
  }, [packages]);

  const activePackagesCount = useMemo(() => {
    return groupedPackages.filter((g) => g.ativo).length;
  }, [groupedPackages]);

  const resetPackageEditor = () => {
    setEditingGroupKey(null);
    setPackageForm(emptyPackageForm);
    setAgencyPriceForm(emptyAgencyPriceForm);
    setUseForSchool(true);
    setUseForAgency(true);
    setSamePricesForBoth(false);
  };

  // Packages handlers
  const handleSavePackage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = packageForm.nome.trim();
    if (!trimmedName) return;

    if (!useForSchool && !useForAgency) {
      setPackageFeedback('Selecione pelo menos uma opção: Escolas ou Agências.');
      setTimeout(() => setPackageFeedback(''), 3500);
      return;
    }

    const oldGroup = editingGroupKey
      ? groupedPackages.find((g) => g.key === editingGroupKey)
      : undefined;
    const matchKey = trimmedName.toLowerCase();
    const targetGroup = groupedPackages.find((g) => g.key === matchKey);

    const existingSchoolId =
      oldGroup?.schoolPkg && oldGroup.schoolPkg.publicoAlvo !== 'ambos'
        ? oldGroup.schoolPkg.id
        : targetGroup?.schoolPkg && targetGroup.schoolPkg.publicoAlvo !== 'ambos'
          ? targetGroup.schoolPkg.id
          : undefined;
    const existingAgencyId =
      oldGroup?.agencyPkg && oldGroup.agencyPkg.publicoAlvo !== 'ambos'
        ? oldGroup.agencyPkg.id
        : targetGroup?.agencyPkg && targetGroup.agencyPkg.publicoAlvo !== 'ambos'
          ? targetGroup.agencyPkg.id
          : undefined;

    const idsToRemove = new Set<string>();
    if (oldGroup?.schoolPkg) idsToRemove.add(oldGroup.schoolPkg.id);
    if (oldGroup?.agencyPkg) idsToRemove.add(oldGroup.agencyPkg.id);
    if (targetGroup?.schoolPkg) idsToRemove.add(targetGroup.schoolPkg.id);
    if (targetGroup?.agencyPkg) idsToRemove.add(targetGroup.agencyPkg.id);

    const baseFields = {
      nome: trimmedName,
      descricaoRoteiro: packageForm.descricaoRoteiro,
      refeicoes: packageForm.refeicoes,
      ativo: packageForm.ativo,
    };

    const next = packages.filter((p) => !idsToRemove.has(p.id));
    const ts = Date.now().toString(36);

    if (useForSchool) {
      next.push({
        ...baseFields,
        id: existingSchoolId || `pkg-${ts}`,
        valorAluno: packageForm.valorAluno,
        valorProfessor: packageForm.valorProfessor,
        valorMonitor: packageForm.valorMonitor,
        valorMotorista: packageForm.valorMotorista,
        cortesias: packageForm.cortesias || '',
        observacaoValor: packageForm.observacaoValor || '',
        publicoAlvo: 'escola',
      });
    }

    if (useForAgency) {
      const agSource = useForSchool && samePricesForBoth ? packageForm : agencyPriceForm;
      next.push({
        ...baseFields,
        id: existingAgencyId || `pkg-ag-${ts}`,
        valorAluno: agSource.valorAluno,
        valorProfessor: agSource.valorProfessor,
        valorMonitor: agSource.valorMonitor,
        valorMotorista: agSource.valorMotorista,
        cortesias: agSource.cortesias || '',
        observacaoValor: agSource.observacaoValor || '',
        publicoAlvo: 'agencia',
      });
    }

    savePackages(next);
    setPackages(next);
    const destLabel =
      useForSchool && useForAgency
        ? 'Escolas e Agências'
        : useForSchool
          ? 'Escolas'
          : 'Agências';
    setPackageFeedback(
      editingGroupKey
        ? `Roteiro "${trimmedName}" atualizado para ${destLabel}!`
        : `Roteiro "${trimmedName}" salvo para ${destLabel}!`
    );
    resetPackageEditor();
    setTimeout(() => setPackageFeedback(''), 4000);
  };

  const handleStartEditPackageGroup = (group: (typeof groupedPackages)[number]) => {
    const hasSchool = Boolean(group.schoolPkg);
    const hasAgency = Boolean(group.agencyPkg);
    const srcPkg = group.schoolPkg || group.agencyPkg;
    if (!srcPkg) return;

    setEditingGroupKey(group.key);
    setUseForSchool(hasSchool);
    setUseForAgency(hasAgency);
    setSamePricesForBoth(false);

    setPackageForm({
      nome: group.nome,
      descricaoRoteiro: group.descricaoRoteiro,
      refeicoes: group.refeicoes,
      valorAluno: group.schoolPkg ? group.schoolPkg.valorAluno : 0,
      valorProfessor: group.schoolPkg ? group.schoolPkg.valorProfessor : 0,
      valorMonitor: group.schoolPkg ? group.schoolPkg.valorMonitor : 0,
      valorMotorista: group.schoolPkg ? group.schoolPkg.valorMotorista : 0,
      cortesias: group.schoolPkg?.cortesias || '',
      observacaoValor: group.schoolPkg?.observacaoValor || '',
      publicoAlvo: 'escola',
      ativo: group.ativo,
    });

    if (group.agencyPkg) {
      setAgencyPriceForm({
        valorAluno: group.agencyPkg.valorAluno,
        valorProfessor: group.agencyPkg.valorProfessor,
        valorMonitor: group.agencyPkg.valorMonitor,
        valorMotorista: group.agencyPkg.valorMotorista,
        cortesias: group.agencyPkg.cortesias || '',
        observacaoValor: group.agencyPkg.observacaoValor || '',
      });
    } else {
      setAgencyPriceForm({
        valorAluno: 0,
        valorProfessor: 0,
        valorMonitor: 0,
        valorMotorista: 0,
        cortesias: group.schoolPkg?.cortesias || '',
        observacaoValor: group.schoolPkg?.observacaoValor || '',
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePackageGroupActive = (group: (typeof groupedPackages)[number]) => {
    const targetIds = new Set<string>();
    if (group.schoolPkg) targetIds.add(group.schoolPkg.id);
    if (group.agencyPkg) targetIds.add(group.agencyPkg.id);
    const nextActive = !group.ativo;
    const next = packages.map((p) => (targetIds.has(p.id) ? { ...p, ativo: nextActive } : p));
    savePackages(next);
    setPackages(next);
  };

  const handleDeletePackageGroup = (group: (typeof groupedPackages)[number]) => {
    const targetIds = new Set<string>();
    if (group.schoolPkg) targetIds.add(group.schoolPkg.id);
    if (group.agencyPkg) targetIds.add(group.agencyPkg.id);
    const next = packages.filter((p) => !targetIds.has(p.id));
    savePackages(next);
    setPackages(next);
    setConfirmDeletePkgId(null);
    if (editingGroupKey === group.key) {
      resetPackageEditor();
    }
    setPackageFeedback('Roteiro removido.');
    setTimeout(() => setPackageFeedback(''), 3000);
  };

  // Agencies & Access handlers
  const pendingRequestsCount = useMemo(
    () => agencyRequests.filter((r) => r.status === 'Pendente').length,
    [agencyRequests]
  );

  const filteredAgencies = useMemo(() => {
    const q = agencySearch.trim().toLowerCase();
    if (!q) return agencies;
    return agencies.filter(
      (a) =>
        a.nomeAgencia.toLowerCase().includes(q) ||
        a.responsavel.toLowerCase().includes(q) ||
        a.codigo.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.telefone.toLowerCase().includes(q)
    );
  }, [agencies, agencySearch]);

  const handleSaveAdminSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveAdminSettings(adminSettings);
    setSettingsFeedback('WhatsApp para notificações salvo!');
    setTimeout(() => setSettingsFeedback(''), 3500);
  };

  const handleSaveAgency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agencyForm.nomeAgencia.trim()) return;
    const generatedCode =
      agencyForm.codigo.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '') ||
      generateUniqueAgencyCode(agencyForm.nomeAgencia, agencyForm.telefone);

    const existing = editingAgencyId ? agencies.find((a) => a.id === editingAgencyId) : null;
    const record: AgencyAccess = {
      id: editingAgencyId || `AG-${Date.now().toString(36).toUpperCase()}`,
      nomeAgencia: agencyForm.nomeAgencia.trim(),
      responsavel: agencyForm.responsavel.trim(),
      telefone: agencyForm.telefone.trim(),
      email: agencyForm.email.trim(),
      codigo: generatedCode,
      observacoes: agencyForm.observacoes.trim(),
      ativo: agencyForm.ativo,
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveAgencyAccess(record);
    setAgencies(loadAgencies());
    setAgencyFeedback(
      editingAgencyId
        ? `Agência "${record.nomeAgencia}" atualizada! Código: ${record.codigo}`
        : `Agência "${record.nomeAgencia}" cadastrada com o código: ${record.codigo}`
    );
    setAgencyForm(emptyAgencyForm);
    setEditingAgencyId(null);
    setTimeout(() => setAgencyFeedback(''), 4000);
  };

  const handleApproveRequest = (req: AgencyRequest) => {
    const codigo = generateUniqueAgencyCode(req.nomeAgencia, req.telefone);
    const created: AgencyAccess = {
      id: `AG-${Date.now().toString(36).toUpperCase()}`,
      nomeAgencia: req.nomeAgencia,
      responsavel: req.responsavel,
      telefone: req.telefone,
      email: req.email,
      codigo,
      ativo: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveAgencyAccess(created);
    updateAgencyRequestStatus(req.id, 'Aprovado');
    setAgencies(loadAgencies());
    setAgencyRequests(loadAgencyRequests());
    setAgencyFeedback(
      `Acesso liberado para "${req.nomeAgencia}"! Código gerado: ${codigo}. Clique em "Enviar no WhatsApp" abaixo.`
    );
    setTimeout(() => setAgencyFeedback(''), 5000);
  };

  const handleRegenerateAgencyCode = (ag: AgencyAccess) => {
    const nextCode = generateUniqueAgencyCode(ag.nomeAgencia, ag.telefone);
    saveAgencyAccess({ ...ag, codigo: nextCode });
    setAgencies(loadAgencies());
    setAgencyFeedback(`Novo código gerado para "${ag.nomeAgencia}": ${nextCode}`);
    setTimeout(() => setAgencyFeedback(''), 4000);
  };

  const handleToggleAgencyActive = (ag: AgencyAccess) => {
    saveAgencyAccess({ ...ag, ativo: !ag.ativo });
    setAgencies(loadAgencies());
  };

  const getAgencyInviteWhatsAppUrl = (ag: AgencyAccess) => {
    const siteUrl = window.location.origin;
    const msg = `Olá *${ag.responsavel || ag.nomeAgencia}*! 🌿\nSeu acesso exclusivo de agência na *Fazenda Ituaú – Terra de Gigantes* foi liberado.\n\n🔑 *Código de Acesso:* ${ag.codigo}\n📱 *Contato cadastrado:* ${ag.telefone || ag.email}\n🌐 *Acesse:* ${siteUrl}\n\nNa aba *Pré-Agendamento*, clique em *Turismo Pedagógico – Agência* e informe seu código e telefone/e-mail para consultar os pacotes e realizar reservas.`;
    return buildWhatsAppUrl(ag.telefone, msg);
  };

  // Site Pages handlers (Eventos & Café Colonial)
  const handleSavePageContent = (e: React.FormEvent) => {
    e.preventDefault();
    saveSitePageContent(pageForm);
    setPageFeedback(
      `Página "${editingPageId === 'eventos' ? 'Eventos' : 'Café Colonial'}" salva e publicada no site!`
    );
    setTimeout(() => setPageFeedback(''), 3500);
  };

  const handleAddHighlight = () => {
    const val = newHighlightInput.trim();
    if (!val) return;
    setPageForm({ ...pageForm, destaques: [...pageForm.destaques, val] });
    setNewHighlightInput('');
  };

  const handleAddPageImage = () => {
    const val = newImageUrl.trim();
    if (!val) return;
    setPageForm({ ...pageForm, imagens: [...pageForm.imagens, val] });
    setNewImageUrl('');
  };

  const handleAddPageVideo = () => {
    const val = newVideoUrl.trim();
    if (!val) return;
    setPageForm({ ...pageForm, videos: [...pageForm.videos, val] });
    setNewVideoUrl('');
  };

  // Finance computed & handlers
  const availableTxMonths = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => {
      if (t.data && t.data.length === 10) {
        set.add(t.data.slice(3)); // MM/YYYY
      }
    });
    return Array.from(set).sort((a, b) => {
      const [ma, ya] = a.split('/').map(Number);
      const [mb, yb] = b.split('/').map(Number);
      return yb !== ya ? yb - ya : mb - ma;
    });
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return transactions.filter((t) => {
      if (txTypeFilter !== 'TODOS' && t.tipo !== txTypeFilter) return false;
      if (txMonthFilter !== 'TODOS' && !t.data.endsWith(txMonthFilter)) return false;
      if (!q) return true;
      return (
        t.descricao.toLowerCase().includes(q) ||
        t.categoria.toLowerCase().includes(q) ||
        t.data.includes(q)
      );
    });
  }, [transactions, txTypeFilter, txMonthFilter, txSearch]);

  const financeSummary = useMemo(() => {
    const entradas = filteredTransactions
      .filter((t) => t.tipo === 'Entrada')
      .reduce((acc, t) => acc + (Number(t.valor) || 0), 0);
    const saidas = filteredTransactions
      .filter((t) => t.tipo === 'Saída')
      .reduce((acc, t) => acc + (Number(t.valor) || 0), 0);
    return { entradas, saidas, saldo: entradas - saidas };
  }, [filteredTransactions]);

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const numericVal = parseCurrencyInputBR(txForm.valor);
    if (!txForm.descricao.trim() || numericVal <= 0) return;

    const tx: FinanceTransaction = {
      id: `FIN-${Date.now().toString(36).toUpperCase()}`,
      tipo: txForm.tipo,
      categoria: txForm.categoria.trim() || 'Geral',
      descricao: txForm.descricao.trim(),
      valor: numericVal,
      data: txForm.data.trim() || formatDateBR(new Date()),
      formaPagamento: txForm.formaPagamento,
      createdAt: new Date().toISOString(),
    };
    saveFinanceTransaction(tx);
    setTransactions(loadFinanceTransactions());
    setTxForm((prev) => ({ ...prev, descricao: '', valor: '' }));
    setTxFeedback('Lançamento registrado no Financeiro!');
    setTimeout(() => setTxFeedback(''), 3000);
  };

  const handleDeleteTransaction = (id: string) => {
    deleteFinanceTransaction(id);
    setTransactions(loadFinanceTransactions());
    setConfirmDeleteTxId(null);
  };

  // Inventory computed & handlers
  const inventoryStats = useMemo(() => {
    const lowStock = inventory.filter((i) => i.quantidade <= i.estoqueMinimo).length;
    const totalValue = inventory.reduce(
      (acc, i) => acc + (Number(i.quantidade) || 0) * (Number(i.custoUnitario) || 0),
      0
    );
    return { total: inventory.length, lowStock, totalValue };
  }, [inventory]);

  const handleSaveInventoryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invForm.nome.trim()) return;
    const item: InventoryItem = {
      id: editingInvId || `INV-${Date.now().toString(36).toUpperCase()}`,
      nome: invForm.nome.trim(),
      categoria: invForm.categoria.trim() || 'Geral',
      quantidade: Number(invForm.quantidade) || 0,
      unidade: invForm.unidade.trim() || 'un',
      estoqueMinimo: Number(invForm.estoqueMinimo) || 0,
      custoUnitario: Number(invForm.custoUnitario) || 0,
      updatedAt: new Date().toISOString(),
    };
    saveInventoryItem(item);
    setInventory(loadInventoryItems());
    setInvForm(emptyInvForm);
    setEditingInvId(null);
    setInvFeedback(
      editingInvId ? 'Item de estoque atualizado!' : 'Item cadastrado no estoque!'
    );
    setTimeout(() => setInvFeedback(''), 3000);
  };

  const handleConfirmStockAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingItem) return;
    const qty = Number(adjustAmount) || 0;
    if (qty <= 0) return;

    const { item, mode } = adjustingItem;
    const nextQty =
      mode === 'add' ? item.quantidade + qty : Math.max(0, item.quantidade - qty);
    const updated: InventoryItem = {
      ...item,
      quantidade: nextQty,
      updatedAt: new Date().toISOString(),
    };
    saveInventoryItem(updated);
    setInventory(loadInventoryItems());

    if (mode === 'add' && adjustRecordFinance && item.custoUnitario > 0) {
      const totalCost = qty * item.custoUnitario;
      const tx: FinanceTransaction = {
        id: `FIN-EST-${Date.now().toString(36).toUpperCase()}`,
        tipo: 'Saída',
        categoria: 'Compra de Estoque',
        descricao: `Reposição: ${qty} ${item.unidade} de ${item.nome}`,
        valor: totalCost,
        data: formatDateBR(new Date()),
        formaPagamento: 'PIX',
        createdAt: new Date().toISOString(),
      };
      saveFinanceTransaction(tx);
      setTransactions(loadFinanceTransactions());
    }

    setInvFeedback(
      mode === 'add'
        ? `+${qty} ${item.unidade} adicionado(s) em "${item.nome}".`
        : `-${qty} ${item.unidade} baixado(s) em "${item.nome}".`
    );
    setAdjustingItem(null);
    setAdjustAmount('1');
    setTimeout(() => setInvFeedback(''), 3500);
  };

  // Login screen
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
          <div className="bg-terra-green px-8 py-8 text-center text-white">
            <div className="h-16 overflow-hidden flex items-center justify-center mb-3">
              <img
                src={LOGO_URL}
                alt="Terra de Gigantes"
                referrerPolicy="no-referrer"
                className="h-36 w-auto max-w-none brightness-0 invert -mt-1"
              />
            </div>
            <div className="inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
              <Lock size={13} /> Área Restrita
            </div>
            <h1 className="text-2xl font-bold">Painel Administrativo</h1>
            <p className="text-sm text-white/80 mt-1">
              Fazenda Ituaú — Gestão Completa & Firebase
            </p>
          </div>

          <form onSubmit={handleLogin} className="p-8 space-y-6">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">
                Senha de Acesso
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setAuthError('');
                  }}
                  placeholder="Digite a senha administrativa"
                  className="w-full px-4 py-3 pr-11 rounded-xl border border-gray-200 focus:border-terra-lime focus:ring-2 focus:ring-terra-lime/20 outline-none text-gray-800"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {authError && (
                <p className="mt-2 text-xs font-semibold text-red-600 flex items-center gap-1">
                  <AlertTriangle size={14} /> {authError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-terra-green hover:bg-terra-lime text-white font-bold py-3.5 rounded-xl shadow-lg transition-colors disabled:opacity-60"
            >
              {authLoading ? 'Conectando...' : 'Entrar no Painel'}
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-gray-500 hover:text-terra-green transition-colors pt-2"
            >
              <ArrowLeft size={16} /> Voltar ao site público
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Admin Header */}
      <header className="bg-terra-green text-white shadow-md sticky top-0 z-40 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="h-14 overflow-hidden flex items-center flex-shrink-0">
              <img
                src={LOGO_URL}
                alt="Terra de Gigantes"
                referrerPolicy="no-referrer"
                className="h-32 w-auto max-w-none brightness-0 invert -mt-1"
              />
            </div>
            <div className="hidden sm:block border-l border-white/20 pl-4">
              <p className="text-xs uppercase tracking-widest text-terra-lime font-bold">
                Painel Administrativo
              </p>
              <p className="text-sm font-semibold text-white/90 truncate">
                Agendamentos, Conteúdo, Financeiro & Estoque
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onExitAdmin}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold transition-colors"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Ver Site</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <LogOut size={16} />
              <span>Sair</span>
            </button>
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <div className="bg-black/15 border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-2 sm:gap-5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveAdminTab('bookings')}
              className={`flex items-center gap-2 py-3.5 px-2.5 border-b-2 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                activeAdminTab === 'bookings'
                  ? 'border-terra-lime text-white'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              <ClipboardList size={17} />
              <span>Agendamentos</span>
              <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                {bookings.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveAdminTab('availability')}
              className={`flex items-center gap-2 py-3.5 px-2.5 border-b-2 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                activeAdminTab === 'availability'
                  ? 'border-terra-lime text-white'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              <Calendar size={17} />
              <span>Agenda (Datas)</span>
              <span className="bg-terra-lime text-white text-xs px-2 py-0.5 rounded-full">
                {activeOpenDaysCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveAdminTab('packages')}
              className={`flex items-center gap-2 py-3.5 px-2.5 border-b-2 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                activeAdminTab === 'packages'
                  ? 'border-terra-lime text-white'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              <Compass size={17} />
              <span>Roteiros (Pedagógico)</span>
              <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                {activePackagesCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveAdminTab('agencies')}
              className={`flex items-center gap-2 py-3.5 px-2.5 border-b-2 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                activeAdminTab === 'agencies'
                  ? 'border-terra-lime text-white'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              <Briefcase size={17} />
              <span>Agências & Acessos</span>
              {pendingRequestsCount > 0 ? (
                <span className="bg-amber-400 text-amber-950 text-[10px] font-black px-2 py-0.5 rounded-full">
                  {pendingRequestsCount} novo(s)
                </span>
              ) : (
                <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                  {agencies.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveAdminTab('pages')}
              className={`flex items-center gap-2 py-3.5 px-2.5 border-b-2 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                activeAdminTab === 'pages'
                  ? 'border-terra-lime text-white'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              <FileText size={17} />
              <span>Páginas (Eventos & Café)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveAdminTab('finance')}
              className={`flex items-center gap-2 py-3.5 px-2.5 border-b-2 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                activeAdminTab === 'finance'
                  ? 'border-terra-lime text-white'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              <Wallet size={17} />
              <span>Financeiro & Estoque</span>
              {inventoryStats.lowStock > 0 && (
                <span className="bg-amber-400 text-amber-950 text-[10px] font-black px-1.5 py-0.5 rounded-full">
                  {inventoryStats.lowStock}!
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {cloudError && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
            <div className="flex items-start gap-2.5 text-sm text-red-800">
              <AlertTriangle size={18} className="text-red-600 flex-shrink-0 mt-0.5" />
              <span className="font-semibold">{cloudError}</span>
            </div>
            <button
              type="button"
              onClick={() => setSyncRetryKey((k) => k + 1)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex-shrink-0 transition-colors"
            >
              <RefreshCw size={14} /> Tentar reconectar
            </button>
          </div>
        )}
        {/* ======================== TAB 1: BOOKINGS ======================== */}
        {activeAdminTab === 'bookings' ? (
          <div className="space-y-6">
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 print:hidden">
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
                <p className="text-xs font-bold text-gray-400 uppercase">Total Recebidos</p>
                <p className="text-2xl font-black text-terra-green mt-1">{stats.total}</p>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-amber-200 shadow-sm">
                <p className="text-xs font-bold text-amber-600 uppercase">Pendentes</p>
                <p className="text-2xl font-black text-amber-700 mt-1">{stats.pendentes}</p>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-sm">
                <p className="text-xs font-bold text-emerald-600 uppercase">Confirmados</p>
                <p className="text-2xl font-black text-emerald-700 mt-1">{stats.confirmados}</p>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-sky-200 shadow-sm">
                <p className="text-xs font-bold text-sky-600 uppercase">Concluídos</p>
                <p className="text-2xl font-black text-sky-700 mt-1">{stats.concluidos}</p>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm space-y-3 print:hidden">
              <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
                <div className="relative flex-grow max-w-md">
                  <Search
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar por nome, escola, evento, data ou protocolo..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                  />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {(['TODOS', 'Pendente', 'Confirmado', 'Concluído', 'Cancelado'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                          statusFilter === st
                            ? 'bg-terra-green text-white border-terra-green'
                            : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        {st === 'TODOS' ? 'Todos Status' : st}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Category Filter + View Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-gray-100">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold uppercase text-gray-400 mr-1">
                    Categoria:
                  </span>
                  {(
                    [
                      ['TODOS', 'Todas'],
                      ['PEDAGOGICO', 'Turismo Pedagógico'],
                      ['EVENTOS', 'Eventos (Sábados)'],
                      ['CAFE_COLONIAL', 'Café Colonial (Domingos)'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCategoryFilter(key)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
                        categoryFilter === key
                          ? 'bg-terra-lime text-white border-terra-lime'
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl self-start sm:self-auto flex-shrink-0">
                  {(
                    [
                      ['list', 'Lista', <ClipboardList key="i-list" size={14} />],
                      ['week', 'Semanal', <Calendar key="i-week" size={14} />],
                      ['month', 'Mensal', <Calendar key="i-month" size={14} />],
                    ] as const
                  ).map(([mode, label, icon]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setBookingsViewMode(mode);
                        if (mode === 'list') setCalendarModalBookingId(null);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        bookingsViewMode === mode
                          ? 'bg-terra-green text-white shadow-sm'
                          : 'text-gray-600 hover:text-terra-green hover:bg-white/60'
                      }`}
                    >
                      {icon}
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {bookings.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 shadow-sm">
                <ClipboardList className="mx-auto text-gray-300 mb-4" size={52} />
                <h2 className="text-xl font-bold text-gray-700">
                  Nenhum pré-agendamento recebido ainda
                </h2>
                <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
                  Assim que uma escola, agência, evento ou reserva de Café Colonial for enviado na
                  aba Pré-Agendamento, todas as informações aparecerão aqui para conferência.
                </p>
              </div>
            ) : (
              (() => {
                const renderBookingDetailCard = () => {
                  if (!editingBooking) {
                    return (
                      <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 text-gray-500">
                        Selecione um agendamento na lista para visualizar ou editar.
                      </div>
                    );
                  }
                  const cat = getBookingCategory(editingBooking);
                  const isSocialEvent = cat === 'eventos' || cat === 'cafe_colonial';
                  const whatsappDigits = (editingBooking.telefone || '').replace(/\D/g, '');
                  const bookingWhatsappUrl = whatsappDigits
                    ? buildWhatsAppUrl(
                        editingBooking.telefone,
                        `Olá ${editingBooking.responsavel || ''}! Estou entrando em contato sobre o pré-agendamento ${editingBooking.id || ''} (${editingBooking.nomeEscola || editingBooking.tipoEvento || 'Terra de Gigantes'}) para o dia ${editingBooking.dataAgendamento || ''}.`
                      )
                    : '';
                  return (
                        <div className="bg-white rounded-3xl border border-gray-200 shadow-lg overflow-hidden">
                          {/* Header bar */}
                          <div className="bg-terra-green text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-mono bg-white/15 px-2.5 py-1 rounded-lg">
                                  {editingBooking.id}
                                </span>
                                <span className="text-xs font-bold bg-terra-lime px-2.5 py-1 rounded-lg text-white">
                                  {CATEGORY_LABELS[cat]}
                                </span>
                                <span className="text-xs text-white/80">
                                  Enviado em{' '}
                                  {editingBooking.createdAt
                                    ? new Date(editingBooking.createdAt).toLocaleString('pt-BR')
                                    : '-'}
                                </span>
                              </div>
                              <h2 className="text-2xl font-bold mt-2">
                                {isSocialEvent
                                  ? `${editingBooking.responsavel} — ${editingBooking.tipoEvento || ''}`
                                  : editingBooking.nomeEscola}
                              </h2>
                              <p className="text-sm text-terra-lime font-semibold">
                                Data: {editingBooking.dataAgendamento} • {editingBooking.horario}
                              </p>
                            </div>

                            <div className="flex flex-col sm:items-end gap-2 print:hidden">
                              <label className="text-[10px] uppercase tracking-wider text-white/75 font-bold">
                                Status da Reserva
                              </label>
                              <select
                                value={editingBooking.status || 'Pendente'}
                                onChange={(e) =>
                                  setEditingBooking({
                                    ...editingBooking,
                                    status: e.target.value as BookingStatus,
                                  })
                                }
                                className="bg-white text-terra-green font-bold text-sm px-3 py-2 rounded-xl outline-none"
                              >
                                <option value="Pendente">Pendente</option>
                                <option value="Confirmado">Confirmado</option>
                                <option value="Concluído">Concluído</option>
                                <option value="Cancelado">Cancelado</option>
                              </select>
                            </div>
                          </div>

                          <div className="p-6 sm:p-8 space-y-8">
                            {/* Client Submitted Info */}
                            {isSocialEvent ? (
                              <div className="space-y-6">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">
                                    Dados Enviados pelo Cliente ({CATEGORY_LABELS[cat]})
                                  </h3>
                                  <button
                                    type="button"
                                    onClick={() => setEditingClientInfo((prev) => !prev)}
                                    className={`print:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                                      editingClientInfo
                                        ? 'bg-terra-green text-white border-terra-green'
                                        : 'bg-white text-terra-green border-gray-200 hover:bg-emerald-50'
                                    }`}
                                  >
                                    <Edit3 size={13} />
                                    {editingClientInfo ? 'Fechar edição' : 'Editar dados'}
                                  </button>
                                </div>

                                {editingClientInfo ? (
                                  <div className="bg-emerald-50/40 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-4 print:hidden">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Data (DD/MM/AAAA)
                                        </label>
                                        <input
                                          type="text"
                                          value={editingBooking.dataAgendamento || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              dataAgendamento: maskDateBRInput(e.target.value),
                                            })
                                          }
                                          maxLength={10}
                                          placeholder="DD/MM/AAAA"
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Horário
                                        </label>
                                        <input
                                          type="text"
                                          value={editingBooking.horario || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              horario: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Solicitante
                                        </label>
                                        <input
                                          type="text"
                                          value={editingBooking.responsavel || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              responsavel: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Telefone / WhatsApp
                                        </label>
                                        <div className="flex items-center gap-1.5">
                                          <input
                                            type="tel"
                                            value={editingBooking.telefone || ''}
                                            onChange={(e) =>
                                              setEditingBooking({
                                                ...editingBooking,
                                                telefone: formatPhoneBR(e.target.value),
                                              })
                                            }
                                            maxLength={15}
                                            className="w-full min-w-0 bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                          />
                                          {bookingWhatsappUrl && (
                                            <a
                                              href={bookingWhatsappUrl}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              title="Abrir conversa no WhatsApp"
                                              className="flex-shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                                            >
                                              <MessageCircle size={16} />
                                            </a>
                                          )}
                                        </div>
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          E-mail
                                        </label>
                                        <input
                                          type="email"
                                          value={editingBooking.email || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              email: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                      <div className="col-span-2 sm:col-span-1">
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Tipo
                                        </label>
                                        <input
                                          type="text"
                                          value={editingBooking.tipoEvento || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              tipoEvento: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                      <div className="col-span-2 sm:col-span-1">
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Duração
                                        </label>
                                        <input
                                          type="text"
                                          value={editingBooking.duracaoEvento || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              duracaoEvento: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Adultos
                                        </label>
                                        <input
                                          type="text"
                                          inputMode="numeric"
                                          value={
                                            editingBooking.convidadosAdultos
                                              ? String(editingBooking.convidadosAdultos)
                                              : ''
                                          }
                                          placeholder="0"
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              convidadosAdultos:
                                                Number(e.target.value.replace(/\D/g, '')) || 0,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-bold text-terra-green text-center outline-none focus:border-terra-lime placeholder:text-gray-300"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Crianças
                                        </label>
                                        <input
                                          type="text"
                                          inputMode="numeric"
                                          value={
                                            editingBooking.convidadosCriancas
                                              ? String(editingBooking.convidadosCriancas)
                                              : ''
                                          }
                                          placeholder="0"
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              convidadosCriancas:
                                                Number(e.target.value.replace(/\D/g, '')) || 0,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-bold text-terra-green text-center outline-none focus:border-terra-lime placeholder:text-gray-300"
                                        />
                                      </div>
                                    </div>

                                    <div>
                                      <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                        Observações
                                      </label>
                                      <textarea
                                        rows={2}
                                        value={editingBooking.observacoes || ''}
                                        onChange={(e) =>
                                          setEditingBooking({
                                            ...editingBooking,
                                            observacoes: e.target.value,
                                          })
                                        }
                                        className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-terra-lime resize-none"
                                      />
                                    </div>

                                    <div className="flex justify-end gap-2 pt-1">
                                      <button
                                        type="button"
                                        onClick={() => setEditingClientInfo(false)}
                                        className="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-600 hover:bg-gray-50"
                                      >
                                        Cancelar
                                      </button>
                                      <button
                                        type="button"
                                        onClick={handleSaveBooking}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-terra-green hover:bg-terra-lime text-white text-xs font-bold shadow-sm transition-colors"
                                      >
                                        <Save size={14} /> Salvar Alterações
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1.5">
                                        <p className="text-[11px] font-bold uppercase text-gray-400">
                                          Solicitante
                                        </p>
                                        <p className="font-bold text-gray-800 text-base">
                                          {editingBooking.responsavel}
                                        </p>
                                        {bookingWhatsappUrl ? (
                                          <a
                                            href={bookingWhatsappUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Abrir conversa no WhatsApp"
                                            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1.5 w-fit"
                                          >
                                            <MessageCircle size={13} className="text-emerald-600" />
                                            {editingBooking.telefone}
                                          </a>
                                        ) : (
                                          <p className="text-xs text-gray-600 flex items-center gap-1.5">
                                            <Phone size={13} className="text-terra-green" />{' '}
                                            {editingBooking.telefone}
                                          </p>
                                        )}
                                        <p className="text-xs text-gray-600 flex items-center gap-1.5">
                                          <Mail size={13} className="text-terra-green" />{' '}
                                          {editingBooking.email}
                                        </p>
                                      </div>

                                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1.5">
                                        <p className="text-[11px] font-bold uppercase text-gray-400">
                                          Detalhes da Reserva
                                        </p>
                                        <p className="font-bold text-terra-green">
                                          Tipo: {editingBooking.tipoEvento || '-'}
                                        </p>
                                        {editingBooking.duracaoEvento && (
                                          <p className="text-xs text-gray-700">
                                            <strong>Duração:</strong> {editingBooking.duracaoEvento}
                                          </p>
                                        )}
                                        <div className="grid grid-cols-2 gap-2 pt-2">
                                          <div className="bg-white rounded-xl p-2 text-center border border-gray-100">
                                            <p className="text-[10px] uppercase font-bold text-gray-400">
                                              Adultos
                                            </p>
                                            <p className="text-lg font-black text-terra-green">
                                              {editingBooking.convidadosAdultos ?? 0}
                                            </p>
                                          </div>
                                          <div className="bg-white rounded-xl p-2 text-center border border-gray-100">
                                            <p className="text-[10px] uppercase font-bold text-gray-400">
                                              Crianças
                                            </p>
                                            <p className="text-lg font-black text-terra-green">
                                              {editingBooking.convidadosCriancas ?? 0}
                                            </p>
                                          </div>
                                        </div>
                                      </div>
                                    </div>

                                    {editingBooking.observacoes && (
                                      <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-100 text-xs text-gray-700">
                                        <span className="font-bold">Observações:</span>{' '}
                                        {editingBooking.observacoes}
                                      </div>
                                    )}
                                  </>
                                )}

                                {/* Client Confirmation Signature */}
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                                  <p className="text-xs font-bold uppercase text-gray-500 mb-2">
                                    Assinatura do Cliente (Confirmação e Aceite dos Termos)
                                  </p>
                                  {editingBooking.assinaturaConfirmacao ? (
                                    <img
                                      src={editingBooking.assinaturaConfirmacao}
                                      alt="Assinatura de confirmação do cliente"
                                      className="max-h-28 bg-white rounded-xl border border-gray-200 p-2"
                                    />
                                  ) : (
                                    <p className="text-xs italic text-gray-400">
                                      Assinatura de confirmação não registrada.
                                    </p>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-6">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">
                                    Dados Enviados pelo Cliente
                                  </h3>
                                  <button
                                    type="button"
                                    onClick={() => setEditingClientInfo((prev) => !prev)}
                                    className={`print:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                                      editingClientInfo
                                        ? 'bg-terra-green text-white border-terra-green'
                                        : 'bg-white text-terra-green border-gray-200 hover:bg-emerald-50'
                                    }`}
                                  >
                                    <Edit3 size={13} />
                                    {editingClientInfo ? 'Fechar edição' : 'Editar dados'}
                                  </button>
                                </div>

                                {editingClientInfo ? (
                                  <div className="bg-emerald-50/40 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-4 print:hidden">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                      <div className="sm:col-span-1">
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Nome da Escola
                                        </label>
                                        <input
                                          type="text"
                                          value={editingBooking.nomeEscola || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              nomeEscola: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Data (DD/MM/AAAA)
                                        </label>
                                        <input
                                          type="text"
                                          value={editingBooking.dataAgendamento || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              dataAgendamento: maskDateBRInput(e.target.value),
                                            })
                                          }
                                          maxLength={10}
                                          placeholder="DD/MM/AAAA"
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Horário
                                        </label>
                                        <input
                                          type="text"
                                          value={editingBooking.horario || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              horario: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Origem
                                        </label>
                                        <select
                                          value={editingBooking.agenciaOuDireto || 'Direto'}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              agenciaOuDireto: e.target.value as 'Agência' | 'Direto',
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        >
                                          <option value="Direto">Direto (Escola)</option>
                                          <option value="Agência">Agência</option>
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Roteiro / Pacote
                                        </label>
                                        <input
                                          type="text"
                                          value={editingBooking.pacoteEscolhido || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              pacoteEscolhido: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Faixa Etária
                                        </label>
                                        <input
                                          type="text"
                                          value={editingBooking.faixaEtaria || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              faixaEtaria: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Responsável
                                        </label>
                                        <input
                                          type="text"
                                          value={editingBooking.responsavel || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              responsavel: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Telefone / WhatsApp
                                        </label>
                                        <div className="flex items-center gap-1.5">
                                          <input
                                            type="tel"
                                            value={editingBooking.telefone || ''}
                                            onChange={(e) =>
                                              setEditingBooking({
                                                ...editingBooking,
                                                telefone: formatPhoneBR(e.target.value),
                                              })
                                            }
                                            maxLength={15}
                                            className="w-full min-w-0 bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                          />
                                          {bookingWhatsappUrl && (
                                            <a
                                              href={bookingWhatsappUrl}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              title="Abrir conversa no WhatsApp"
                                              className="flex-shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                                            >
                                              <MessageCircle size={16} />
                                            </a>
                                          )}
                                        </div>
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          E-mail
                                        </label>
                                        <input
                                          type="email"
                                          value={editingBooking.email || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              email: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div className="bg-white p-3.5 rounded-2xl border border-gray-200">
                                        <p className="text-[11px] font-bold uppercase text-gray-500 mb-2">
                                          Números Previstos
                                        </p>
                                        <div className="grid grid-cols-4 gap-2">
                                          {(
                                            ['alunos', 'professores', 'monitores', 'motoristas'] as const
                                          ).map((field) => (
                                            <div key={field}>
                                              <label className="block text-[9px] uppercase font-bold text-gray-400 mb-1 text-center">
                                                {field}
                                              </label>
                                              <input
                                                type="text"
                                                inputMode="numeric"
                                                value={
                                                  editingBooking.numPrevistos?.[field]
                                                    ? String(editingBooking.numPrevistos[field])
                                                    : ''
                                                }
                                                placeholder="0"
                                                onChange={(e) =>
                                                  setEditingBooking({
                                                    ...editingBooking,
                                                    numPrevistos: {
                                                      alunos: editingBooking.numPrevistos?.alunos ?? 0,
                                                      professores:
                                                        editingBooking.numPrevistos?.professores ?? 0,
                                                      monitores:
                                                        editingBooking.numPrevistos?.monitores ?? 0,
                                                      motoristas:
                                                        editingBooking.numPrevistos?.motoristas ?? 0,
                                                      [field]:
                                                        Number(e.target.value.replace(/\D/g, '')) ||
                                                        0,
                                                    },
                                                  })
                                                }
                                                className="w-full bg-slate-50 border border-gray-200 rounded-lg px-1.5 py-1.5 text-center text-sm font-bold text-terra-green outline-none focus:border-terra-lime placeholder:text-gray-300"
                                              />
                                            </div>
                                          ))}
                                        </div>
                                      </div>

                                      <div className="bg-white p-3.5 rounded-2xl border border-gray-200">
                                        <p className="text-[11px] font-bold uppercase text-gray-500 mb-2">
                                          Valores Combinados (Unitário R$)
                                        </p>
                                        <div className="grid grid-cols-4 gap-2">
                                          {(
                                            ['alunos', 'professores', 'monitores', 'motoristas'] as const
                                          ).map((field) => (
                                            <div key={field}>
                                              <label className="block text-[9px] uppercase font-bold text-gray-400 mb-1 text-center">
                                                {field}
                                              </label>
                                              <input
                                                type="text"
                                                inputMode="numeric"
                                                value={formatCurrencyValueBR(
                                                  editingBooking.valoresCombinados?.[field] ?? 0
                                                )}
                                                onChange={(e) =>
                                                  setEditingBooking({
                                                    ...editingBooking,
                                                    valoresCombinados: {
                                                      alunos:
                                                        editingBooking.valoresCombinados?.alunos ?? 0,
                                                      professores:
                                                        editingBooking.valoresCombinados?.professores ??
                                                        0,
                                                      monitores:
                                                        editingBooking.valoresCombinados?.monitores ??
                                                        0,
                                                      motoristas:
                                                        editingBooking.valoresCombinados?.motoristas ??
                                                        0,
                                                      [field]: parseCurrencyInputBR(e.target.value),
                                                    },
                                                  })
                                                }
                                                className="w-full bg-slate-50 border border-gray-200 rounded-lg px-1.5 py-1.5 text-center text-xs font-bold text-terra-green outline-none focus:border-terra-lime"
                                              />
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Cortesias
                                        </label>
                                        <input
                                          type="text"
                                          value={editingBooking.cortesias || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              cortesias: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-terra-lime"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Bandeja de Legumes
                                        </label>
                                        <select
                                          value={editingBooking.bandejaLegumes || 'NÃO'}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              bandejaLegumes: e.target.value as 'SIM' | 'NÃO',
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:border-terra-lime"
                                        >
                                          <option value="NÃO">NÃO</option>
                                          <option value="SIM">SIM</option>
                                        </select>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                          Observações
                                        </label>
                                        <textarea
                                          rows={2}
                                          value={editingBooking.observacoes || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              observacoes: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-terra-lime resize-none"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-red-600 mb-1">
                                          Restrições Alimentares / Alergias
                                        </label>
                                        <textarea
                                          rows={2}
                                          value={editingBooking.restricoesAlimentares || ''}
                                          onChange={(e) =>
                                            setEditingBooking({
                                              ...editingBooking,
                                              restricoesAlimentares: e.target.value,
                                            })
                                          }
                                          className="w-full bg-white border border-red-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-red-400 resize-none"
                                        />
                                      </div>
                                    </div>

                                    <div className="flex justify-end gap-2 pt-1">
                                      <button
                                        type="button"
                                        onClick={() => setEditingClientInfo(false)}
                                        className="px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-600 hover:bg-gray-50"
                                      >
                                        Cancelar
                                      </button>
                                      <button
                                        type="button"
                                        onClick={handleSaveBooking}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-terra-green hover:bg-terra-lime text-white text-xs font-bold shadow-sm transition-colors"
                                      >
                                        <Save size={14} /> Salvar Alterações
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                        <p className="text-[11px] font-bold uppercase text-gray-400">
                                          Origem & Pacote
                                        </p>
                                        <p className="font-bold text-gray-800 mt-1">
                                          {editingBooking.agenciaOuDireto} •{' '}
                                          {editingBooking.pacoteEscolhido || 'Não informado'}
                                        </p>
                                        {editingBooking.agencyName && (
                                          <p className="text-xs font-bold text-sky-700 mt-1">
                                            Agência: {editingBooking.agencyName}{' '}
                                            {editingBooking.agencyCode
                                              ? `(${editingBooking.agencyCode})`
                                              : ''}
                                          </p>
                                        )}
                                        <p className="text-xs text-gray-600 mt-1">
                                          Faixa etária: {editingBooking.faixaEtaria || 'Não informada'}
                                        </p>
                                      </div>

                                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                        <p className="text-[11px] font-bold uppercase text-gray-400">
                                          Contato do Responsável
                                        </p>
                                        <p className="font-bold text-gray-800 mt-1 flex items-center gap-1.5">
                                          <School size={14} className="text-terra-lime" />{' '}
                                          {editingBooking.responsavel}
                                        </p>
                                        {bookingWhatsappUrl ? (
                                          <a
                                            href={bookingWhatsappUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Abrir conversa no WhatsApp"
                                            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline mt-1 flex items-center gap-1.5 w-fit"
                                          >
                                            <MessageCircle size={13} className="text-emerald-600" />
                                            {editingBooking.telefone}
                                          </a>
                                        ) : (
                                          <p className="text-xs text-gray-600 mt-1 flex items-center gap-1.5">
                                            <Phone size={13} className="text-terra-green" />{' '}
                                            {editingBooking.telefone}
                                          </p>
                                        )}
                                        <p className="text-xs text-gray-600 mt-0.5 flex items-center gap-1.5">
                                          <Mail size={13} className="text-terra-green" />{' '}
                                          {editingBooking.email}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                        <p className="text-xs font-bold uppercase text-gray-500 mb-3">
                                          Números Previstos
                                        </p>
                                        <div className="grid grid-cols-4 gap-2 text-center">
                                          {(
                                            ['alunos', 'professores', 'monitores', 'motoristas'] as const
                                          ).map((field) => (
                                            <div
                                              key={field}
                                              className="bg-white rounded-xl p-2 border border-gray-100"
                                            >
                                              <p className="text-[10px] uppercase font-bold text-gray-400">
                                                {field}
                                              </p>
                                              <p className="text-lg font-black text-terra-green">
                                                {editingBooking.numPrevistos?.[field] ?? 0}
                                              </p>
                                            </div>
                                          ))}
                                        </div>
                                      </div>

                                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                        <p className="text-xs font-bold uppercase text-gray-500 mb-3">
                                          Valores Combinados (Unitário R$)
                                        </p>
                                        <div className="grid grid-cols-4 gap-2 text-center">
                                          {(
                                            ['alunos', 'professores', 'monitores', 'motoristas'] as const
                                          ).map((field) => (
                                            <div
                                              key={field}
                                              className="bg-white rounded-xl p-2 border border-gray-100"
                                            >
                                              <p className="text-[10px] uppercase font-bold text-gray-400">
                                                {field}
                                              </p>
                                              <p className="text-sm font-bold text-terra-green mt-1">
                                                {formatCurrencyDisplay(
                                                  editingBooking.valoresCombinados?.[field] ?? 0
                                                )}
                                              </p>
                                            </div>
                                          ))}
                                        </div>
                                        {editingBooking.cortesias && (
                                          <p className="text-xs text-gray-600 mt-2">
                                            <span className="font-bold">Cortesias:</span>{' '}
                                            {editingBooking.cortesias}
                                          </p>
                                        )}
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                      <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-100">
                                        <p className="text-xs font-bold uppercase text-blue-900">
                                          Bandeja de Legumes:{' '}
                                          <span className="font-black">
                                            {editingBooking.bandejaLegumes || 'NÃO'}
                                          </span>
                                        </p>
                                        <p className="text-xs text-gray-700 mt-2">
                                          <span className="font-bold">Observações:</span>{' '}
                                          {editingBooking.observacoes ||
                                            'Nenhuma observação informada.'}
                                        </p>
                                      </div>

                                      <div className="bg-red-50/70 p-4 rounded-2xl border border-red-100">
                                        <p className="text-xs font-bold uppercase text-red-700">
                                          Restrições Alimentares / Alergias
                                        </p>
                                        <p className="text-xs text-red-900 mt-2">
                                          {editingBooking.restricoesAlimentares ||
                                            'Nenhuma restrição informada.'}
                                        </p>
                                      </div>
                                    </div>
                                  </>
                                )}

                                {/* Client Confirmation Signature */}
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                                  <p className="text-xs font-bold uppercase text-gray-500 mb-2">
                                    Assinatura do Cliente (Confirmação e Aceite dos Termos)
                                  </p>
                                  {editingBooking.assinaturaConfirmacao ? (
                                    <img
                                      src={editingBooking.assinaturaConfirmacao}
                                      alt="Assinatura de confirmação do cliente"
                                      className="max-h-28 bg-white rounded-xl border border-gray-200 p-2"
                                    />
                                  ) : (
                                    <p className="text-xs italic text-gray-400">
                                      Assinatura de confirmação não registrada.
                                    </p>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Admin-Only Day-of-Visit Section */}
                            <div className="bg-emerald-50/60 border-2 border-terra-green/20 rounded-3xl p-6 space-y-6">
                              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-terra-green/15 pb-3">
                                <div>
                                  <span className="text-[10px] font-bold uppercase tracking-wider bg-terra-green text-white px-2.5 py-0.5 rounded-full">
                                    Exclusivo Administrativo
                                  </span>
                                  <h3 className="text-lg font-bold text-terra-green mt-1">
                                    Conferência e Valores no Dia
                                  </h3>
                                </div>

                                {bookingAlreadyInFinance ? (
                                  <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-xl border border-emerald-200 print:hidden">
                                    <CheckCircle size={14} /> Lançado no Financeiro
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={handleLaunchBookingToFinance}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold bg-terra-lime hover:bg-terra-green text-white px-3.5 py-2 rounded-xl shadow-sm transition-colors print:hidden"
                                  >
                                    <Wallet size={14} /> Lançar Receita no Financeiro
                                  </button>
                                )}
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Números Reais */}
                                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                                  <h4 className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase mb-4">
                                    <Users size={15} className="text-terra-lime" />{' '}
                                    {isSocialEvent
                                      ? 'Presentes Reais (No dia)'
                                      : 'Números Reais (No dia)'}
                                  </h4>
                                  <div className="grid grid-cols-2 gap-3">
                                    {(
                                      isSocialEvent
                                        ? ([
                                            ['alunos', 'Adultos'],
                                            ['professores', 'Crianças (5-9)'],
                                            ['monitores', 'Cortesias (≤4)'],
                                            ['motoristas', 'Equipe'],
                                          ] as const)
                                        : ([
                                            ['alunos', 'Alunos'],
                                            ['professores', 'Professores'],
                                            ['monitores', 'Monitores'],
                                            ['motoristas', 'Motoristas'],
                                          ] as const)
                                    ).map(([field, label]) => (
                                      <div key={field} className="flex flex-col">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-1">
                                          {label}
                                        </label>
                                        <input
                                          type="text"
                                          inputMode="numeric"
                                          value={
                                            editingBooking.numReais?.[field]
                                              ? String(editingBooking.numReais[field])
                                              : ''
                                          }
                                          placeholder="0"
                                          onChange={(e) =>
                                            updateNumReais(field, e.target.value.replace(/\D/g, ''))
                                          }
                                          className="bg-slate-50 border border-gray-200 rounded-xl p-2 text-center font-bold text-gray-800 focus:border-terra-lime outline-none placeholder:text-gray-300"
                                        />
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Valores Pagos */}
                                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                                  <h4 className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase mb-4">
                                    <DollarSign size={15} className="text-terra-lime" /> Valores
                                    Pagos (No dia)
                                  </h4>
                                  <div className="space-y-3">
                                    {(
                                      isSocialEvent
                                        ? ([
                                            ['alunos', 'Principal / Adultos (R$)'],
                                            ['professores', 'Extras / Crianças (R$)'],
                                          ] as const)
                                        : ([
                                            ['alunos', 'Alunos (R$)'],
                                            ['professores', 'Professores (R$)'],
                                          ] as const)
                                    ).map(([field, label]) => (
                                      <div key={field} className="flex flex-col">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-1">
                                          {label}
                                        </label>
                                        <input
                                          type="text"
                                          inputMode="numeric"
                                          value={formatCurrencyValueBR(
                                            editingBooking.valoresPagos?.[field] ?? 0
                                          )}
                                          onChange={(e) => updateValoresPagos(field, e.target.value)}
                                          placeholder="0,00"
                                          className="bg-slate-50 border border-gray-200 rounded-xl p-2 text-center font-bold text-gray-800 focus:border-terra-lime outline-none"
                                        />
                                      </div>
                                    ))}
                                    <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
                                      <span className="text-xs font-bold text-terra-green uppercase">
                                        Total Pago
                                      </span>
                                      <span className="text-xl font-black text-terra-green">
                                        {formatCurrencyDisplay(
                                          editingBooking.valoresPagos?.total ?? 0
                                        )}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Forma de Pagamento */}
                              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                                <h4 className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase mb-3">
                                  <CreditCard size={15} className="text-terra-lime" /> Forma de
                                  Pagamento
                                </h4>
                                <div className="flex flex-wrap gap-3">
                                  {PAYMENT_METHODS.map((method) => (
                                    <label
                                      key={method}
                                      className={`flex items-center gap-2 cursor-pointer px-4 py-2 rounded-xl border transition-colors ${
                                        editingBooking.formaPagamento === method
                                          ? 'bg-terra-green/10 border-terra-green text-terra-green'
                                          : 'bg-slate-50 border-gray-200 text-gray-600 hover:border-terra-lime'
                                      }`}
                                    >
                                      <input
                                        type="radio"
                                        name="adminFormaPagamento"
                                        value={method}
                                        checked={editingBooking.formaPagamento === method}
                                        onChange={() =>
                                          setEditingBooking({
                                            ...editingBooking,
                                            formaPagamento: method,
                                          })
                                        }
                                        className="text-terra-lime focus:ring-terra-lime"
                                      />
                                      <span className="text-xs sm:text-sm font-bold">{method}</span>
                                    </label>
                                  ))}
                                </div>
                              </div>

                              {/* Assinatura na data do evento */}
                              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                                <SignaturePad
                                  key={editingBooking.id}
                                  label="ASSINATURA (Na data do evento)"
                                  initialDataUrl={editingBooking.assinaturaEvento}
                                  onSave={(data) =>
                                    setEditingBooking((prev) =>
                                      prev ? { ...prev, assinaturaEvento: data } : prev
                                    )
                                  }
                                />
                                <div className="pt-2 border-t border-gray-100 text-center">
                                  <p className="text-xs font-black text-terra-green uppercase">
                                    TERRA DE GIGANTES
                                  </p>
                                  <p className="text-[10px] text-gray-400">
                                    Conferência e Assinatura no Dia
                                  </p>
                                </div>
                              </div>

                              {/* Action Buttons */}
                              {saveFeedback && (
                                <div className="bg-emerald-100 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-bold flex items-center gap-2">
                                  <CheckCircle size={18} /> {saveFeedback}
                                </div>
                              )}

                              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
                                <div className="flex items-center gap-2">
                                  {confirmDeleteId === editingBooking.id ? (
                                    <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-2 rounded-xl">
                                      <span className="text-xs font-bold text-red-700">
                                        Excluir?
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          editingBooking.id &&
                                          handleDeleteBooking(editingBooking.id)
                                        }
                                        className="text-xs bg-red-600 text-white px-2.5 py-1 rounded-lg font-bold hover:bg-red-700"
                                      >
                                        Sim
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="text-xs text-gray-600 px-2 py-1 font-semibold hover:underline"
                                      >
                                        Não
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDeleteId(editingBooking.id || null)
                                      }
                                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-sm font-bold transition-colors"
                                    >
                                      <Trash2 size={16} /> Excluir
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 text-sm font-bold transition-colors"
                                  >
                                    <Printer size={16} /> Imprimir
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={handleSaveBooking}
                                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-terra-green hover:bg-terra-lime text-white font-bold text-sm shadow-lg transition-colors"
                                >
                                  <Save size={17} /> Salvar Alterações
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                };

                const renderCalendarHeader = () => (
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                      <button
                        type="button"
                        onClick={() => shiftBookingCalendar(-1)}
                        className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-terra-green transition-colors"
                        aria-label="Período anterior"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <h2 className="text-base sm:text-lg font-bold text-terra-green min-w-[180px] text-center">
                        {bookingPeriodLabel}
                      </h2>
                      <button
                        type="button"
                        onClick={() => shiftBookingCalendar(1)}
                        className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-terra-green transition-colors"
                        aria-label="Próximo período"
                      >
                        <ChevronRight size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const d = new Date();
                          d.setHours(0, 0, 0, 0);
                          setBookingCalAnchor(d);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 transition-colors"
                      >
                        Hoje
                      </button>
                    </div>

                    {/* Color Legend */}
                    <div className="flex items-center gap-3 sm:gap-4 flex-wrap text-xs font-semibold text-gray-600">
                      {(
                        [
                          'pedagogico_escola',
                          'pedagogico_agencia',
                          'eventos',
                          'cafe_colonial',
                        ] as BookingCategory[]
                      ).map((catKey) => (
                        <span key={catKey} className="inline-flex items-center gap-1.5">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${CATEGORY_CALENDAR_STYLES[catKey].dot}`}
                          />
                          {CATEGORY_CALENDAR_STYLES[catKey].label}
                        </span>
                      ))}
                    </div>
                  </div>
                );

                return (
                  <>
                    {bookingsViewMode === 'list' ? (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Bookings List */}
                        <div className="lg:col-span-4 space-y-3 print:hidden">
                          {filteredBookings.length === 0 ? (
                            <div className="bg-white rounded-2xl p-6 text-center border border-gray-200 text-sm text-gray-500">
                              Nenhum agendamento encontrado com os filtros atuais.
                            </div>
                          ) : (
                            filteredBookings.map((item) => {
                              const isSelected = item.id === selectedBookingId;
                              const st = item.status || 'Pendente';
                              const cat = getBookingCategory(item);
                              const isSocialEvent = cat === 'eventos' || cat === 'cafe_colonial';
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => setSelectedBookingId(item.id || null)}
                                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                                    isSelected
                                      ? 'bg-white border-terra-green ring-2 ring-terra-green/20 shadow-md'
                                      : 'bg-white border-gray-200 hover:border-terra-lime shadow-sm'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2 mb-1.5">
                                    <span
                                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${CATEGORY_BADGES[cat]}`}
                                    >
                                      {CATEGORY_LABELS[cat]}
                                    </span>
                                    <span
                                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_BADGE_MAP[st]}`}
                                    >
                                      {st}
                                    </span>
                                  </div>
                                  <h3 className="font-bold text-terra-green text-base leading-snug line-clamp-1 mt-1">
                                    {isSocialEvent
                                      ? item.responsavel || item.nomeEscola
                                      : item.nomeEscola || 'Escola não informada'}
                                  </h3>
                                  <p className="text-xs text-gray-600 mt-0.5 line-clamp-1">
                                    {isSocialEvent
                                      ? item.tipoEvento || 'Reserva Particular'
                                      : item.agencyName
                                        ? `${item.agencyName} • Resp.: ${item.responsavel}`
                                        : `Resp.: ${item.responsavel}`}
                                  </p>
                                  <div className="flex items-center justify-between text-xs text-gray-500 mt-3 pt-2 border-t border-gray-100">
                                    <span className="flex items-center gap-1 font-semibold text-gray-700">
                                      <Calendar size={13} className="text-terra-lime" />{' '}
                                      {item.dataAgendamento || 'Sem data'}
                                    </span>
                                    <span>
                                      {isSocialEvent
                                        ? `${(item.convidadosAdultos ?? 0) + (item.convidadosCriancas ?? 0)} convid.`
                                        : `${item.numPrevistos?.alunos || 0} alunos prev.`}
                                    </span>
                                  </div>
                                </button>
                              );
                            })
                          )}
                        </div>

                        {/* Selected Booking Detail & Admin Day-of-Visit Form */}
                        <div className="lg:col-span-8">{renderBookingDetailCard()}</div>
                      </div>
                    ) : bookingsViewMode === 'week' ? (
                      <div className="space-y-4">
                        {renderCalendarHeader()}
                        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-x-auto print:hidden">
                          <div className="grid grid-cols-7 min-w-[920px] divide-x divide-gray-200">
                            {calendarWeekDays.map((day) => {
                              const dateStr = formatDateBR(day);
                              const dayBookings = bookingsByDate.get(dateStr) || [];
                              const isToday = dateStr === todayDateBR;
                              return (
                                <div key={dateStr} className="flex flex-col min-h-[340px]">
                                  <div
                                    className={`p-3 border-b border-gray-200 text-center space-y-1 ${
                                      isToday ? 'bg-lime-50/80' : 'bg-gray-50/70'
                                    }`}
                                  >
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                                      {WEEKDAYS_PT[day.getDay()]}
                                    </p>
                                    <span
                                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                                        isToday
                                          ? 'bg-terra-green text-white border-terra-green'
                                          : 'bg-white text-gray-700 border-gray-200'
                                      }`}
                                    >
                                      {dateStr}
                                    </span>
                                    <p className="text-[11px] text-gray-500">
                                      {dayBookings.length === 0
                                        ? '0 agend.'
                                        : `${dayBookings.length} agend.`}
                                    </p>
                                  </div>

                                  <div className="flex-grow p-2.5 space-y-2.5 bg-white">
                                    {dayBookings.length === 0 ? (
                                      <div className="h-full min-h-[180px] flex flex-col items-center justify-center text-gray-300 text-xs gap-1.5">
                                        <Clock size={18} />
                                        <span>Sem agendamentos</span>
                                      </div>
                                    ) : (
                                      dayBookings.map((item) => {
                                        const st = item.status || 'Pendente';
                                        const cat = getBookingCategory(item);
                                        const calStyle = CATEGORY_CALENDAR_STYLES[cat];
                                        const isSocialEvent =
                                          cat === 'eventos' || cat === 'cafe_colonial';
                                        const guestSummary = isSocialEvent
                                          ? `${(item.convidadosAdultos ?? 0) + (item.convidadosCriancas ?? 0)} convid.`
                                          : `${item.numPrevistos?.alunos || 0} alunos`;
                                        const shortTime =
                                          (item.horario || '').match(/^\d{2}:\d{2}/)?.[0] ||
                                          (item.horario || '').slice(0, 12);
                                        return (
                                          <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => openBookingInCalendarModal(item)}
                                            className={`w-full text-left p-3 rounded-2xl border-2 transition-all shadow-sm hover:shadow-md space-y-1.5 ${calStyle.card}`}
                                          >
                                            <div className="flex items-center justify-between gap-1 flex-wrap">
                                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase">
                                                <span
                                                  className={`w-2 h-2 rounded-full ${calStyle.dot}`}
                                                />
                                                {calStyle.label}
                                              </span>
                                              <span
                                                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${STATUS_BADGE_MAP[st]}`}
                                              >
                                                {st}
                                              </span>
                                            </div>
                                            {shortTime && (
                                              <p className="text-[11px] font-bold flex items-center gap-1 opacity-85">
                                                <Clock size={11} /> {shortTime}
                                              </p>
                                            )}
                                            <p className="font-bold text-xs sm:text-sm leading-snug line-clamp-2">
                                              {isSocialEvent
                                                ? item.responsavel || item.nomeEscola
                                                : item.nomeEscola || 'Escola não informada'}
                                            </p>
                                            <p className="text-[11px] opacity-80 line-clamp-1">
                                              {isSocialEvent
                                                ? item.tipoEvento || 'Reserva Particular'
                                                : item.agencyName || item.pacoteEscolhido}
                                            </p>
                                            <div className="pt-1.5 border-t border-black/10 flex items-center justify-between text-[11px] font-bold">
                                              <span>{guestSummary}</span>
                                              <span className="opacity-70 text-[10px]">
                                                Ver detalhes →
                                              </span>
                                            </div>
                                          </button>
                                        );
                                      })
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {renderCalendarHeader()}
                        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-x-auto print:hidden">
                          <div className="min-w-[780px]">
                            <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50/80">
                              {WEEKDAYS_PT.map((wd) => (
                                <div
                                  key={wd}
                                  className="py-2.5 text-center text-xs font-bold uppercase tracking-wider text-gray-500"
                                >
                                  {wd}
                                </div>
                              ))}
                            </div>
                            <div className="grid grid-cols-7 divide-x divide-y divide-gray-200">
                              {calendarMonthCells.map(({ date, inCurrentMonth }) => {
                                const dateStr = formatDateBR(date);
                                const dayBookings = bookingsByDate.get(dateStr) || [];
                                const isToday = dateStr === todayDateBR;
                                return (
                                  <div
                                    key={dateStr}
                                    className={`min-h-[120px] p-2 flex flex-col gap-1.5 ${
                                      !inCurrentMonth
                                        ? 'bg-gray-50/60 text-gray-400'
                                        : isToday
                                          ? 'bg-lime-50/50'
                                          : 'bg-white'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between">
                                      <span
                                        className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                                          isToday
                                            ? 'bg-terra-green text-white'
                                            : inCurrentMonth
                                              ? 'text-gray-700'
                                              : 'text-gray-400'
                                        }`}
                                      >
                                        {date.getDate()}
                                      </span>
                                      {dayBookings.length > 0 && (
                                        <span className="text-[10px] font-bold text-gray-400">
                                          {dayBookings.length}
                                        </span>
                                      )}
                                    </div>
                                    <div className="space-y-1">
                                      {dayBookings.map((item) => {
                                        const cat = getBookingCategory(item);
                                        const calStyle = CATEGORY_CALENDAR_STYLES[cat];
                                        const isSocialEvent =
                                          cat === 'eventos' || cat === 'cafe_colonial';
                                        const shortTitle = isSocialEvent
                                          ? item.responsavel || item.tipoEvento || 'Reserva'
                                          : item.nomeEscola || 'Escola';
                                        return (
                                          <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => openBookingInCalendarModal(item)}
                                            title={`${CATEGORY_LABELS[cat]} • ${shortTitle} (${item.status || 'Pendente'})`}
                                            className={`w-full text-left px-2 py-1 rounded-lg border text-[10px] font-bold transition-all hover:shadow-sm flex items-center gap-1.5 truncate ${calStyle.card}`}
                                          >
                                            <span
                                              className={`w-2 h-2 rounded-full flex-shrink-0 ${calStyle.dot}`}
                                            />
                                            <span className="truncate">{shortTitle}</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Detail Modal for Calendar Cards */}
                    {bookingsViewMode !== 'list' && calendarModalBookingId && editingBooking && (
                      <div
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
                        onClick={() => setCalendarModalBookingId(null)}
                      >
                        <div
                          className="relative w-full max-w-4xl my-4 sm:my-8"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setCalendarModalBookingId(null)}
                            aria-label="Fechar detalhes"
                            className="absolute -top-3 -right-2 sm:-right-3 z-10 w-10 h-10 rounded-full bg-white text-gray-700 hover:bg-red-50 hover:text-red-600 shadow-lg border border-gray-200 flex items-center justify-center transition-colors print:hidden"
                          >
                            <X size={20} />
                          </button>
                          {renderBookingDetailCard()}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()
            )}
          </div>
        ) : activeAdminTab === 'availability' ? (
          /* ======================== TAB 2: AVAILABILITY ======================== */
          <div className="space-y-6">
            {/* Category Selector */}
            <div className="bg-white rounded-2xl p-3 border border-gray-200 shadow-sm flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase text-gray-400 px-2">
                Agenda por Categoria:
              </span>
              {(
                [
                  ['pedagogico', 'Turismo Pedagógico (Escolas & Agências)', School],
                  ['eventos', 'Eventos (Somente Sábados)', PartyPopper],
                  ['cafe_colonial', 'Café Colonial (Somente Domingos)', Coffee],
                ] as const
              ).map(([catKey, label, Icon]) => (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setAvailCategory(catKey)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    availCategory === catKey
                      ? 'bg-terra-green text-white shadow-sm'
                      : 'bg-slate-50 text-gray-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {availabilityFeedback && (
              <div className="bg-emerald-100 border border-emerald-200 text-emerald-800 px-5 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-2 shadow-sm">
                <CheckCircle size={18} /> {availabilityFeedback}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Calendar Selector */}
              <div className="lg:col-span-6 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-terra-green">
                    Calendário —{' '}
                    {availCategory === 'eventos'
                      ? 'Eventos (Sábados)'
                      : availCategory === 'cafe_colonial'
                        ? 'Café Colonial (Domingos)'
                        : 'Turismo Pedagógico'}
                  </h2>
                  <p className="text-xs text-gray-500">
                    {availCategory === 'eventos'
                      ? 'Todos os sábados ficam liberados por padrão até você bloquear ou receber uma reserva.'
                      : availCategory === 'cafe_colonial'
                        ? 'Todos os domingos ficam liberados por padrão até você bloquear.'
                        : `Segunda a sexta ficam liberados por padrão (máx. ${MAX_PEDAGOGICO_DAILY_CAPACITY} pessoas/dia) até você bloquear ou lotar.`}
                  </p>
                </div>

                {/* Month Navigation */}
                <div className="flex items-center justify-between bg-slate-50 rounded-2xl px-4 py-3 border border-slate-100">
                  <button
                    type="button"
                    onClick={prevCalMonth}
                    className="p-2 rounded-xl hover:bg-white text-gray-600 transition-colors"
                    aria-label="Mês anterior"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <span className="text-base font-bold text-terra-green">
                    {MONTHS_PT[calMonth]} {calYear}
                  </span>
                  <button
                    type="button"
                    onClick={nextCalMonth}
                    className="p-2 rounded-xl hover:bg-white text-gray-600 transition-colors"
                    aria-label="Próximo mês"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>

                {/* Weekday header */}
                <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-gray-400">
                  {WEEKDAYS_PT.map((d) => (
                    <div key={d} className="py-1">
                      {d}
                    </div>
                  ))}
                </div>

                {/* Calendar days */}
                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: firstWeekdayCal }).map((_, i) => (
                    <div key={`empty-${i}`} />
                  ))}
                  {Array.from({ length: daysInCalMonth }).map((_, idx) => {
                    const dayNum = idx + 1;
                    const dateObj = new Date(calYear, calMonth, dayNum);
                    dateObj.setHours(0, 0, 0, 0);
                    const dateStr = formatDateBR(dateObj);
                    const disallowedDow = !isAllowedWeekday(dateObj, availCategory);
                    const record = availabilityMap.get(dateStr);
                    const occ = getDateOccupancy(dateStr, occupancyMap);
                    const isExplicitlyBlocked = Boolean(
                      record && (!record.enabled || record.horarios.length === 0)
                    );
                    const isPedFull =
                      availCategory === 'pedagogico' &&
                      Boolean(occ && occ.pedagogicoCount >= MAX_PEDAGOGICO_DAILY_CAPACITY);
                    const isEventBooked =
                      availCategory === 'eventos' && Boolean(occ && occ.eventosBooked);
                    const isPast = dateObj < today;
                    const isOpen =
                      !disallowedDow &&
                      !isPast &&
                      !isExplicitlyBlocked &&
                      !isPedFull &&
                      !isEventBooked;
                    const isSelected = selectedDateStr === dateStr;

                    return (
                      <button
                        key={dateStr}
                        type="button"
                        onClick={() => setSelectedDateStr(dateStr)}
                        className={`relative py-2 rounded-xl text-sm font-bold transition-all border ${
                          isSelected
                            ? 'ring-2 ring-terra-green ring-offset-1 border-terra-green '
                            : 'border-transparent '
                        }${
                          disallowedDow || isPast
                            ? 'bg-gray-50 text-gray-300'
                            : isExplicitlyBlocked
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : isPedFull || isEventBooked
                                ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                : isOpen
                                  ? 'bg-emerald-100 text-terra-green hover:bg-emerald-200'
                                  : 'bg-slate-50 text-gray-600'
                        }`}
                      >
                        {dayNum}
                        {!disallowedDow && !isPast && availCategory === 'pedagogico' && (occ?.pedagogicoCount || 0) > 0 && (
                          <span className="block text-[9px] font-bold leading-none mt-0.5">
                            {occ!.pedagogicoCount}/{MAX_PEDAGOGICO_DAILY_CAPACITY}
                          </span>
                        )}
                        {!disallowedDow && !isPast && isEventBooked && (
                          <span className="block text-[9px] font-bold leading-none mt-0.5">
                            Res.
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-4 text-xs text-gray-500 pt-2 border-t border-gray-100">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-emerald-200 inline-block" /> Liberado (padrão)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-amber-200 inline-block" /> Lotado / Reservado
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-red-100 inline-block" /> Bloqueado
                  </span>
                </div>

                {/* Batch Actions */}
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleBatchOpenMonth}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-terra-green text-white hover:bg-terra-lime text-xs font-bold transition-colors"
                  >
                    <Check size={14} />{' '}
                    {availCategory === 'eventos'
                      ? `Desbloquear Sábados em ${MONTHS_PT[calMonth]}`
                      : availCategory === 'cafe_colonial'
                        ? `Desbloquear Domingos em ${MONTHS_PT[calMonth]}`
                        : `Liberar Seg a Sex em ${MONTHS_PT[calMonth]}`}
                  </button>

                  {confirmClearMonth ? (
                    <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-xl">
                      <span className="text-xs font-bold text-red-700">Bloquear mês?</span>
                      <button
                        type="button"
                        onClick={handleBlockViewedMonth}
                        className="text-xs bg-red-600 text-white px-2 py-1 rounded-lg font-bold"
                      >
                        Sim
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearMonth(false)}
                        className="text-xs text-gray-600 font-semibold"
                      >
                        Não
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearMonth(true)}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold transition-colors"
                    >
                      <Ban size={14} /> Bloquear mês atual
                    </button>
                  )}
                </div>
              </div>

              {/* Selected Date Editor */}
              <div className="lg:col-span-6 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-400">
                      Configurando Data Selecionada
                    </p>
                    <h3 className="text-2xl font-black text-terra-green mt-0.5">
                      {selectedDateStr}
                    </h3>
                  </div>

                  {selectedDateInvalidForCategory ? (
                    <span className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                      {availCategory === 'eventos'
                        ? 'Eventos são permitidos apenas aos sábados'
                        : availCategory === 'cafe_colonial'
                          ? 'Café Colonial é permitido apenas aos domingos'
                          : 'Turismo Pedagógico é permitido apenas de segunda a sexta'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={toggleDayEnabled}
                      className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors shadow-sm ${
                        selectedDayRecord.enabled && selectedDayRecord.horarios.length > 0
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-200'
                          : 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-200'
                      }`}
                    >
                      {selectedDayRecord.enabled && selectedDayRecord.horarios.length > 0 ? (
                        <>
                          <CheckCircle size={16} /> Data Liberada (Clique p/ Bloquear)
                        </>
                      ) : (
                        <>
                          <Ban size={16} /> Data Bloqueada (Clique p/ Liberar)
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Daily Occupancy Status */}
                {!selectedDateInvalidForCategory && availCategory === 'pedagogico' && (
                  <div
                    className={`rounded-2xl p-4 border text-xs font-bold flex items-center justify-between gap-2 ${
                      (selectedDayOccupancy?.pedagogicoCount || 0) >= MAX_PEDAGOGICO_DAILY_CAPACITY
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-emerald-50/70 border-emerald-200 text-terra-green'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Users size={15} />
                      Ocupação em {selectedDateStr} (alunos + prof. + monitores):
                    </span>
                    <span className="text-sm font-black">
                      {selectedDayOccupancy?.pedagogicoCount || 0} / {MAX_PEDAGOGICO_DAILY_CAPACITY}
                    </span>
                  </div>
                )}

                {!selectedDateInvalidForCategory &&
                  availCategory === 'eventos' &&
                  selectedDayOccupancy?.eventosBooked && (
                    <div className="rounded-2xl p-4 border bg-amber-50 border-amber-200 text-amber-900 text-xs font-bold flex items-center gap-2">
                      <AlertTriangle size={15} />
                      Este sábado já possui reserva registrada ({selectedDayOccupancy.eventosHorarios.join(', ') || 'Dia inteiro'}).
                    </div>
                  )}

                {/* Time slots selection */}
                {!selectedDateInvalidForCategory && (
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase text-gray-500">
                      <Clock size={15} className="text-terra-lime" /> Horários Disponíveis nesta
                      Data
                    </h4>

                    <div className="space-y-2">
                      {Array.from(
                        new Set([
                          ...(availCategory === 'eventos'
                            ? DEFAULT_EVENTOS_HORARIOS
                            : availCategory === 'cafe_colonial'
                              ? DEFAULT_CAFE_HORARIOS
                              : DEFAULT_HORARIOS),
                          ...selectedDayRecord.horarios,
                        ])
                      ).map((horario) => {
                        const active = selectedDayRecord.horarios.includes(horario);
                        return (
                          <label
                            key={horario}
                            className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-colors ${
                              active
                                ? 'bg-emerald-50/70 border-terra-green/30 text-terra-green'
                                : 'bg-slate-50 border-gray-200 text-gray-500 hover:border-gray-300'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={active}
                                onChange={() => toggleHorarioForSelectedDay(horario)}
                                className="w-4 h-4 text-terra-green rounded focus:ring-terra-lime"
                              />
                              <span className="text-sm font-bold">{horario}</span>
                            </div>
                            <span className="text-[11px] font-bold uppercase">
                              {active ? 'Ativo' : 'Inativo'}
                            </span>
                          </label>
                        );
                      })}
                    </div>

                    <form onSubmit={handleAddCustomHorario} className="flex gap-2 pt-2">
                      <input
                        type="text"
                        value={customHorarioInput}
                        onChange={(e) => setCustomHorarioInput(e.target.value)}
                        placeholder="Novo horário (ex: 09:00 às 13:00)"
                        className="flex-grow px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 rounded-xl bg-terra-green hover:bg-terra-lime text-white font-bold text-sm flex items-center gap-1 transition-colors"
                      >
                        <Plus size={16} /> Adicionar
                      </button>
                    </form>
                  </div>
                )}

                {/* Upcoming configured summary */}
                <div className="border-t border-gray-100 pt-5 space-y-3">
                  <h4 className="text-xs font-bold uppercase text-gray-500">
                    Bloqueios e Horários Personalizados ({sortedConfiguredDays.length})
                  </h4>
                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                    {sortedConfiguredDays.map((d) => (
                      <div
                        key={d.date}
                        className="flex items-center justify-between gap-2 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-gray-100 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedDateStr(d.date)}
                          className="flex items-center gap-2 text-left flex-grow"
                        >
                          <span
                            className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                              d.enabled && d.horarios.length > 0 ? 'bg-emerald-500' : 'bg-red-400'
                            }`}
                          />
                          <span className="font-bold text-gray-800">{d.date}</span>
                          <span className="text-gray-500 truncate">
                            {d.enabled && d.horarios.length > 0
                              ? `${d.horarios.length} horário(s)`
                              : 'Bloqueada'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveDayEntry(d.date)}
                          className="text-gray-400 hover:text-red-500 p-1"
                          aria-label={`Remover configuração ${d.date}`}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : activeAdminTab === 'packages' ? (
          /* ======================== TAB 3: PACKAGES ======================== */
          <div className="space-y-6">
            {packageFeedback && (
              <div className="bg-emerald-100 border border-emerald-200 text-emerald-800 px-5 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-2 shadow-sm">
                <CheckCircle size={18} /> {packageFeedback}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleSavePackage}
                className="lg:col-span-5 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-terra-green">
                      {editingGroupKey ? 'Editar Roteiro / Pacote' : 'Novo Roteiro / Pacote'}
                    </h2>
                    <p className="text-xs text-gray-500">
                      Preencha a descrição uma única vez e escolha onde usar.
                    </p>
                  </div>
                  {editingGroupKey && (
                    <button
                      type="button"
                      onClick={resetPackageEditor}
                      className="text-xs font-bold text-gray-500 hover:text-red-600 flex items-center gap-1"
                    >
                      <X size={14} /> Cancelar
                    </button>
                  )}
                </div>

                {/* Checkbox selector for audiences */}
                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-gray-500 uppercase">
                    Usar este roteiro para: (marque uma ou ambas)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label
                      className={`flex items-start gap-2.5 p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                        useForSchool
                          ? 'bg-emerald-50/70 border-terra-green text-terra-green'
                          : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={useForSchool}
                        onChange={(e) => setUseForSchool(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded accent-terra-green"
                      />
                      <div>
                        <p className="text-xs font-bold leading-tight">Escolas</p>
                        <p className="text-[10px] opacity-80">Público (sem código)</p>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-2.5 p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                        useForAgency
                          ? 'bg-sky-50/80 border-sky-500 text-sky-900'
                          : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={useForAgency}
                        onChange={(e) => setUseForAgency(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded accent-sky-600"
                      />
                      <div>
                        <p className="text-xs font-bold leading-tight">Agências</p>
                        <p className="text-[10px] opacity-80">Protegido por código</p>
                      </div>
                    </label>
                  </div>
                  {!useForSchool && !useForAgency && (
                    <p className="text-xs font-bold text-red-600">
                      Marque pelo menos uma opção (Escolas ou Agências).
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Nome do Roteiro / Pacote
                  </label>
                  <input
                    type="text"
                    required
                    value={packageForm.nome}
                    onChange={(e) => setPackageForm({ ...packageForm, nome: e.target.value })}
                    placeholder="Ex: Fundamental - Integral"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Descrição do Roteiro / Atividades
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={packageForm.descricaoRoteiro}
                    onChange={(e) =>
                      setPackageForm({ ...packageForm, descricaoRoteiro: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Refeições Inclusas
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={packageForm.refeicoes}
                    onChange={(e) => setPackageForm({ ...packageForm, refeicoes: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm resize-none"
                  />
                </div>

                {useForSchool && useForAgency && (
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-600 bg-slate-50 border border-gray-200 px-3 py-2 rounded-xl">
                    <input
                      type="checkbox"
                      checked={samePricesForBoth}
                      onChange={(e) => setSamePricesForBoth(e.target.checked)}
                      className="w-3.5 h-3.5 rounded accent-terra-green"
                    />
                    Usar os mesmos valores para Escolas e Agências
                  </label>
                )}

                {/* Escolas Price Block (or Shared when samePricesForBoth is checked) */}
                {useForSchool && (
                  <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 space-y-3">
                    <p className="text-xs font-bold text-terra-green uppercase">
                      {useForAgency && samePricesForBoth
                        ? 'Valores – Escolas e Agências (Iguais)'
                        : 'Valores – Escolas (Público)'}
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {(
                        [
                          ['valorAluno', 'Alunos'],
                          ['valorProfessor', 'Professores'],
                          ['valorMonitor', 'Monitores'],
                          ['valorMotorista', 'Motoristas'],
                        ] as const
                      ).map(([key, label]) => (
                        <div
                          key={key}
                          className="bg-white p-2.5 rounded-xl border border-emerald-100"
                        >
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                            {label} (R$)
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={formatCurrencyValueBR(packageForm[key])}
                            onChange={(e) =>
                              setPackageForm({
                                ...packageForm,
                                [key]: parseCurrencyInputBR(e.target.value),
                              })
                            }
                            placeholder="0,00"
                            className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-sm font-bold text-terra-green outline-none focus:border-terra-lime"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={packageForm.cortesias || ''}
                        onChange={(e) =>
                          setPackageForm({ ...packageForm, cortesias: e.target.value })
                        }
                        placeholder="Cortesias"
                        className="w-full bg-white px-3 py-2 rounded-xl border border-emerald-100 focus:border-terra-lime outline-none text-xs"
                      />
                      <input
                        type="text"
                        value={packageForm.observacaoValor || ''}
                        onChange={(e) =>
                          setPackageForm({ ...packageForm, observacaoValor: e.target.value })
                        }
                        placeholder="Obs. / Mínimo"
                        className="w-full bg-white px-3 py-2 rounded-xl border border-emerald-100 focus:border-terra-lime outline-none text-xs"
                      />
                    </div>
                  </div>
                )}

                {/* Agências Price Block */}
                {useForAgency && !(useForSchool && samePricesForBoth) && (
                  <div className="bg-sky-50/70 border border-sky-200 rounded-2xl p-4 space-y-3">
                    <p className="text-xs font-bold text-sky-900 uppercase">
                      Valores – Agências (Protegido por Código)
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {(
                        [
                          ['valorAluno', 'Alunos'],
                          ['valorProfessor', 'Professores'],
                          ['valorMonitor', 'Monitores'],
                          ['valorMotorista', 'Motoristas'],
                        ] as const
                      ).map(([key, label]) => (
                        <div key={key} className="bg-white p-2.5 rounded-xl border border-sky-100">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                            {label} (R$)
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={formatCurrencyValueBR(agencyPriceForm[key])}
                            onChange={(e) =>
                              setAgencyPriceForm({
                                ...agencyPriceForm,
                                [key]: parseCurrencyInputBR(e.target.value),
                              })
                            }
                            placeholder="0,00"
                            className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-sm font-bold text-sky-900 outline-none focus:border-sky-400"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={agencyPriceForm.cortesias}
                        onChange={(e) =>
                          setAgencyPriceForm({ ...agencyPriceForm, cortesias: e.target.value })
                        }
                        placeholder="Cortesias (Agências)"
                        className="w-full bg-white px-3 py-2 rounded-xl border border-sky-100 focus:border-sky-400 outline-none text-xs"
                      />
                      <input
                        type="text"
                        value={agencyPriceForm.observacaoValor}
                        onChange={(e) =>
                          setAgencyPriceForm({
                            ...agencyPriceForm,
                            observacaoValor: e.target.value,
                          })
                        }
                        placeholder="Obs. / Mínimo (Agências)"
                        className="w-full bg-white px-3 py-2 rounded-xl border border-sky-100 focus:border-sky-400 outline-none text-xs"
                      />
                    </div>
                  </div>
                )}

                <label className="flex items-center gap-2.5 cursor-pointer bg-gray-50 p-3 rounded-xl border border-gray-200">
                  <input
                    type="checkbox"
                    checked={packageForm.ativo}
                    onChange={(e) => setPackageForm({ ...packageForm, ativo: e.target.checked })}
                    className="w-4 h-4 rounded accent-terra-green"
                  />
                  <span className="text-sm font-bold text-terra-green">
                    Exibir este roteiro para clientes
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={!useForSchool && !useForAgency}
                  className="w-full bg-terra-green hover:bg-terra-lime disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  {editingGroupKey ? <Save size={17} /> : <Plus size={17} />}
                  <span>{editingGroupKey ? 'Salvar Alterações' : 'Salvar Roteiro'}</span>
                </button>
              </form>

              {/* Configured Grouped Packages List */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-terra-green">
                    Roteiros Cadastrados ({groupedPackages.length})
                  </h3>
                  <div className="flex gap-1.5 flex-wrap">
                    {(
                      [
                        ['TODOS', 'Todos'],
                        ['escola', 'Escolas'],
                        ['agencia', 'Agências'],
                        ['ambos', 'Ambos'],
                      ] as const
                    ).map(([k, lbl]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setPackageAudienceFilter(k)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                          packageAudienceFilter === k
                            ? 'bg-terra-green text-white border-terra-green'
                            : 'bg-white text-gray-600 border-gray-200'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                {(() => {
                  const visibleGroups = groupedPackages.filter((g) => {
                    if (packageAudienceFilter === 'TODOS') return true;
                    if (packageAudienceFilter === 'escola') return Boolean(g.schoolPkg);
                    if (packageAudienceFilter === 'agencia') return Boolean(g.agencyPkg);
                    return Boolean(g.schoolPkg && g.agencyPkg);
                  });

                  if (visibleGroups.length === 0) {
                    return (
                      <div className="bg-white rounded-3xl p-10 text-center border border-gray-200 text-gray-500 text-sm">
                        Nenhum roteiro cadastrado neste filtro.
                      </div>
                    );
                  }

                  return visibleGroups.map((group) => (
                    <div
                      key={group.key}
                      className={`bg-white rounded-3xl border shadow-sm p-6 space-y-4 ${
                        group.ativo ? 'border-gray-200' : 'border-gray-200 opacity-65 bg-gray-50'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-lg font-bold text-terra-green">{group.nome}</h4>
                          {group.schoolPkg && (
                            <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              Escolas
                            </span>
                          )}
                          {group.agencyPkg && (
                            <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
                              Agências
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                              group.ativo
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {group.ativo ? 'Visível' : 'Oculto'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => handleTogglePackageGroupActive(group)}
                            className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
                          >
                            {group.ativo ? 'Ocultar' : 'Ativar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStartEditPackageGroup(group)}
                            className="px-3 py-1.5 rounded-xl bg-terra-green/10 text-terra-green hover:bg-terra-green/20 text-xs font-bold flex items-center gap-1"
                          >
                            <Edit3 size={13} /> Editar
                          </button>
                          {confirmDeletePkgId === group.key ? (
                            <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 px-2.5 py-1 rounded-xl">
                              <button
                                type="button"
                                onClick={() => handleDeletePackageGroup(group)}
                                className="text-[11px] bg-red-600 text-white px-2 py-0.5 rounded font-bold"
                              >
                                Excluir
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePkgId(null)}
                                className="text-[11px] text-gray-600 font-semibold"
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePkgId(group.key)}
                              className="p-1.5 rounded-xl text-red-500 hover:bg-red-50"
                              aria-label="Excluir roteiro"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                          <p className="font-bold uppercase text-gray-400 mb-1 flex items-center gap-1">
                            <Compass size={13} className="text-terra-lime" /> Roteiro
                          </p>
                          <p className="text-gray-700 leading-relaxed">{group.descricaoRoteiro}</p>
                        </div>
                        <div className="bg-amber-50/60 p-3.5 rounded-2xl border border-amber-100">
                          <p className="font-bold uppercase text-amber-800 mb-1 flex items-center gap-1">
                            <Utensils size={13} className="text-amber-600" /> Refeições
                          </p>
                          <p className="text-amber-900 leading-relaxed">{group.refeicoes}</p>
                        </div>
                      </div>

                      {/* Side-by-side price strips */}
                      <div
                        className={`grid grid-cols-1 ${
                          group.schoolPkg && group.agencyPkg ? 'md:grid-cols-2' : ''
                        } gap-3`}
                      >
                        {group.schoolPkg && (
                          <div className="bg-emerald-50/60 p-3.5 rounded-2xl border border-emerald-200 space-y-2">
                            <p className="text-[10px] font-bold uppercase text-terra-green">
                              Valores – Escolas (Público)
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center">
                              {(
                                [
                                  ['Alun.', group.schoolPkg.valorAluno],
                                  ['Prof.', group.schoolPkg.valorProfessor],
                                  ['Monit.', group.schoolPkg.valorMonitor],
                                  ['Motor.', group.schoolPkg.valorMotorista],
                                ] as const
                              ).map(([label, val]) => (
                                <div
                                  key={label}
                                  className="bg-white rounded-xl p-1.5 border border-emerald-100"
                                >
                                  <p className="text-[9px] uppercase font-bold text-gray-400">
                                    {label}
                                  </p>
                                  <p className="text-xs font-black text-terra-green">
                                    {formatCurrencyDisplay(val)}
                                  </p>
                                </div>
                              ))}
                            </div>
                            {(group.schoolPkg.cortesias || group.schoolPkg.observacaoValor) && (
                              <p className="text-[10px] text-emerald-900/80">
                                {group.schoolPkg.cortesias}
                                {group.schoolPkg.cortesias && group.schoolPkg.observacaoValor
                                  ? ' • '
                                  : ''}
                                {group.schoolPkg.observacaoValor}
                              </p>
                            )}
                          </div>
                        )}

                        {group.agencyPkg && (
                          <div className="bg-sky-50/70 p-3.5 rounded-2xl border border-sky-200 space-y-2">
                            <p className="text-[10px] font-bold uppercase text-sky-900">
                              Valores – Agências (Código)
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center">
                              {(
                                [
                                  ['Alun.', group.agencyPkg.valorAluno],
                                  ['Prof.', group.agencyPkg.valorProfessor],
                                  ['Monit.', group.agencyPkg.valorMonitor],
                                  ['Motor.', group.agencyPkg.valorMotorista],
                                ] as const
                              ).map(([label, val]) => (
                                <div
                                  key={label}
                                  className="bg-white rounded-xl p-1.5 border border-sky-100"
                                >
                                  <p className="text-[9px] uppercase font-bold text-gray-400">
                                    {label}
                                  </p>
                                  <p className="text-xs font-black text-sky-900">
                                    {formatCurrencyDisplay(val)}
                                  </p>
                                </div>
                              ))}
                            </div>
                            {(group.agencyPkg.cortesias || group.agencyPkg.observacaoValor) && (
                              <p className="text-[10px] text-sky-900/80">
                                {group.agencyPkg.cortesias}
                                {group.agencyPkg.cortesias && group.agencyPkg.observacaoValor
                                  ? ' • '
                                  : ''}
                                {group.agencyPkg.observacaoValor}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>
        ) : activeAdminTab === 'agencies' ? (
          /* ======================== TAB: AGÊNCIAS & ACESSOS ======================== */
          <div className="space-y-6">
            {/* WhatsApp Receiver Configuration */}
            <form
              onSubmit={handleSaveAdminSettings}
              className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 flex flex-col md:flex-row items-start md:items-end justify-between gap-4"
            >
              <div className="space-y-1 flex-grow max-w-xl">
                <h2 className="text-base font-bold text-terra-green flex items-center gap-2">
                  <MessageCircle size={18} className="text-terra-lime" />
                  WhatsApp para receber pedidos de Primeiro Acesso
                </h2>
                <p className="text-xs text-gray-500">
                  Quando uma agência clicar em &quot;Primeiro Acesso&quot; e usar o botão para
                  avisar a Fazenda, a mensagem será direcionada para este número:
                </p>
                <div className="pt-2">
                  <input
                    type="tel"
                    required
                    value={adminSettings.adminWhatsappAgencias}
                    onChange={(e) =>
                      setAdminSettings({
                        ...adminSettings,
                        adminWhatsappAgencias: formatPhoneBR(e.target.value),
                      })
                    }
                    maxLength={15}
                    placeholder="Ex: (11) 99360-8808"
                    className="w-full sm:w-80 px-4 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm font-bold text-terra-green"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                {settingsFeedback && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
                    {settingsFeedback}
                  </span>
                )}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-terra-green hover:bg-terra-lime text-white text-sm font-bold flex items-center gap-2 shadow-sm transition-colors"
                >
                  <Save size={16} /> Salvar WhatsApp
                </button>
              </div>
            </form>

            {agencyFeedback && (
              <div className="bg-emerald-100 border border-emerald-200 text-emerald-800 px-5 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-2 shadow-sm">
                <CheckCircle size={18} /> {agencyFeedback}
              </div>
            )}

            {/* Pending First-Access Requests */}
            {agencyRequests.filter((r) => r.status === 'Pendente').length > 0 && (
              <div className="bg-amber-50/70 rounded-3xl border border-amber-200 p-6 space-y-4">
                <h3 className="text-base font-bold text-amber-900 flex items-center gap-2">
                  <KeyRound size={18} className="text-amber-600" />
                  Solicitações de Primeiro Acesso Aguardando Liberação (
                  {agencyRequests.filter((r) => r.status === 'Pendente').length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {agencyRequests
                    .filter((r) => r.status === 'Pendente')
                    .map((req) => (
                      <div
                        key={req.id}
                        className="bg-white rounded-2xl p-4 border border-amber-200 shadow-sm flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-bold text-terra-green text-base">
                              {req.nomeAgencia}
                            </h4>
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                              Aguardando Liberação
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">
                            Resp.: <strong>{req.responsavel}</strong>
                          </p>
                          <p className="text-xs text-gray-600">
                            WhatsApp: <strong>{req.telefone}</strong> • E-mail: {req.email}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                          <button
                            type="button"
                            onClick={() => handleApproveRequest(req)}
                            className="flex-grow px-3.5 py-2 rounded-xl bg-terra-green hover:bg-terra-lime text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Check size={14} /> Aprovar &amp; Gerar Código
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteAgencyRequest(req.id);
                              setAgencyRequests(loadAgencyRequests());
                            }}
                            className="px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold"
                          >
                            Recusar
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Create / Edit Agency Form */}
              <form
                onSubmit={handleSaveAgency}
                className="lg:col-span-5 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div>
                    <h3 className="text-lg font-bold text-terra-green">
                      {editingAgencyId ? 'Editar Agência' : 'Cadastrar / Liberar Agência'}
                    </h3>
                    <p className="text-xs text-gray-500">
                      Gere códigos únicos para acesso aos preços de agência.
                    </p>
                  </div>
                  {editingAgencyId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAgencyId(null);
                        setAgencyForm(emptyAgencyForm);
                      }}
                      className="text-xs font-bold text-gray-500 hover:text-red-600"
                    >
                      Cancelar
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Nome da Agência
                  </label>
                  <input
                    type="text"
                    required
                    value={agencyForm.nomeAgencia}
                    onChange={(e) => setAgencyForm({ ...agencyForm, nomeAgencia: e.target.value })}
                    placeholder="Ex: Roteiros Pedagógicos Brasil"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Responsável
                  </label>
                  <input
                    type="text"
                    required
                    value={agencyForm.responsavel}
                    onChange={(e) => setAgencyForm({ ...agencyForm, responsavel: e.target.value })}
                    placeholder="Nome do contato"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                      WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      value={agencyForm.telefone}
                      onChange={(e) =>
                        setAgencyForm({ ...agencyForm, telefone: formatPhoneBR(e.target.value) })
                      }
                      maxLength={15}
                      placeholder="(11) 99999-9999"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                      E-mail
                    </label>
                    <input
                      type="email"
                      required
                      value={agencyForm.email}
                      onChange={(e) => setAgencyForm({ ...agencyForm, email: e.target.value })}
                      placeholder="contato@agencia.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Código Único de Acesso
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={agencyForm.codigo}
                      onChange={(e) =>
                        setAgencyForm({ ...agencyForm, codigo: e.target.value.toUpperCase() })
                      }
                      placeholder="Deixe vazio p/ gerar automático"
                      className="flex-grow px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm font-mono font-bold uppercase text-terra-green"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setAgencyForm({
                          ...agencyForm,
                          codigo: generateUniqueAgencyCode(
                            agencyForm.nomeAgencia,
                            agencyForm.telefone
                          ),
                        })
                      }
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-terra-green text-xs font-bold flex items-center gap-1"
                    >
                      <RefreshCw size={14} /> Gerar
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 cursor-pointer bg-emerald-50/60 p-3 rounded-xl border border-emerald-100">
                  <input
                    type="checkbox"
                    checked={agencyForm.ativo}
                    onChange={(e) => setAgencyForm({ ...agencyForm, ativo: e.target.checked })}
                    className="w-4 h-4 rounded text-terra-green focus:ring-terra-lime"
                  />
                  <span className="text-sm font-bold text-terra-green">
                    Acesso liberado para agendar
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full bg-terra-green hover:bg-terra-lime text-white font-bold py-3 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  {editingAgencyId ? <Save size={17} /> : <Plus size={17} />}
                  <span>{editingAgencyId ? 'Salvar Agência' : 'Gerar Acesso da Agência'}</span>
                </button>
              </form>

              {/* Agencies List */}
              <div className="lg:col-span-7 space-y-4">
                <div className="bg-white rounded-2xl p-3 border border-gray-200 shadow-sm flex items-center gap-2">
                  <Search size={17} className="text-gray-400 ml-2" />
                  <input
                    type="text"
                    value={agencySearch}
                    onChange={(e) => setAgencySearch(e.target.value)}
                    placeholder="Buscar agência por nome, código, telefone ou e-mail..."
                    className="w-full py-1.5 text-sm outline-none"
                  />
                </div>

                {filteredAgencies.length === 0 ? (
                  <div className="bg-white rounded-3xl p-10 text-center border border-gray-200 text-gray-500 text-sm">
                    Nenhuma agência cadastrada ainda.
                  </div>
                ) : (
                  filteredAgencies.map((ag) => (
                    <div
                      key={ag.id}
                      className={`bg-white rounded-3xl border shadow-sm p-6 space-y-4 ${
                        ag.ativo ? 'border-gray-200' : 'border-red-200 bg-red-50/20 opacity-80'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-lg font-bold text-terra-green">{ag.nomeAgencia}</h4>
                            <span
                              className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                                ag.ativo
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {ag.ativo ? 'Ativo' : 'Bloqueado'}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">
                            Resp.: <strong>{ag.responsavel}</strong> • {ag.telefone} • {ag.email}
                          </p>
                        </div>

                        <div className="bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl text-center">
                          <span className="block text-[9px] uppercase font-bold text-gray-500">
                            Código de Acesso
                          </span>
                          <span className="font-mono font-black text-base text-terra-green">
                            {ag.codigo}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-gray-100">
                        <a
                          href={getAgencyInviteWhatsAppUrl(ag)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
                        >
                          <MessageCircle size={15} /> Enviar Código no WhatsApp
                        </a>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleRegenerateAgencyCode(ag)}
                            className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 flex items-center gap-1"
                          >
                            <RefreshCw size={12} /> Novo Código
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleAgencyActive(ag)}
                            className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
                          >
                            {ag.ativo ? 'Bloquear' : 'Liberar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAgencyId(ag.id);
                              setAgencyForm({
                                nomeAgencia: ag.nomeAgencia,
                                responsavel: ag.responsavel,
                                telefone: ag.telefone,
                                email: ag.email,
                                codigo: ag.codigo,
                                observacoes: ag.observacoes || '',
                                ativo: ag.ativo,
                              });
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="px-3 py-1.5 rounded-xl bg-terra-green/10 text-terra-green text-xs font-bold flex items-center gap-1"
                          >
                            <Edit3 size={12} /> Editar
                          </button>
                          {confirmDeleteAgencyId === ag.id ? (
                            <div className="flex items-center gap-1 bg-red-50 border border-red-200 px-2 py-1 rounded-xl">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteAgencyAccess(ag);
                                  setAgencies(loadAgencies());
                                  setConfirmDeleteAgencyId(null);
                                }}
                                className="text-[11px] bg-red-600 text-white px-2 py-0.5 rounded font-bold"
                              >
                                Excluir
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteAgencyId(null)}
                                className="text-[11px] text-gray-600 font-semibold"
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteAgencyId(ag.id)}
                              className="p-1.5 rounded-xl text-red-500 hover:bg-red-50"
                              aria-label="Excluir agência"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : activeAdminTab === 'pages' ? (
          /* ======================== TAB 4: EDITABLE PAGES (EVENTOS & CAFÉ) ======================== */
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-3 border border-gray-200 shadow-sm flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold uppercase text-gray-400 px-2">
                Editar Página Pública:
              </span>
              <button
                type="button"
                onClick={() => setEditingPageId('eventos')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  editingPageId === 'eventos'
                    ? 'bg-terra-green text-white shadow-sm'
                    : 'bg-slate-50 text-gray-600 hover:bg-slate-100'
                }`}
              >
                <PartyPopper size={17} /> Página Eventos (Sábados)
              </button>
              <button
                type="button"
                onClick={() => setEditingPageId('cafe_colonial')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  editingPageId === 'cafe_colonial'
                    ? 'bg-terra-green text-white shadow-sm'
                    : 'bg-slate-50 text-gray-600 hover:bg-slate-100'
                }`}
              >
                <Coffee size={17} /> Página Café Colonial (Domingos)
              </button>
            </div>

            {pageFeedback && (
              <div className="bg-emerald-100 border border-emerald-200 text-emerald-800 px-5 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-2 shadow-sm">
                <CheckCircle size={18} /> {pageFeedback}
              </div>
            )}

            <form
              onSubmit={handleSavePageContent}
              className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Título Principal
                  </label>
                  <input
                    type="text"
                    required
                    value={pageForm.titulo}
                    onChange={(e) => setPageForm({ ...pageForm, titulo: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Subtítulo / Frase de Destaque
                  </label>
                  <input
                    type="text"
                    required
                    value={pageForm.subtitulo}
                    onChange={(e) => setPageForm({ ...pageForm, subtitulo: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                  Texto Explicativo / Como Funciona
                </label>
                <textarea
                  rows={5}
                  required
                  value={pageForm.descricao}
                  onChange={(e) => setPageForm({ ...pageForm, descricao: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Dias e Horários
                  </label>
                  <input
                    type="text"
                    value={pageForm.horariosInfo}
                    onChange={(e) => setPageForm({ ...pageForm, horariosInfo: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Valores / Formas de Pagamento
                  </label>
                  <input
                    type="text"
                    value={pageForm.valoresInfo}
                    onChange={(e) => setPageForm({ ...pageForm, valoresInfo: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    WhatsApp de Dúvidas / Reservas
                  </label>
                  <input
                    type="tel"
                    value={pageForm.whatsappReserva}
                    onChange={(e) =>
                      setPageForm({
                        ...pageForm,
                        whatsappReserva: formatPhoneBR(e.target.value),
                      })
                    }
                    maxLength={15}
                    placeholder="(11) 99999-9999"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                  />
                </div>
              </div>

              {/* Destaques */}
              <div className="border-t border-gray-100 pt-5 space-y-3">
                <label className="block text-xs font-bold text-gray-500 uppercase">
                  Itens de Destaque / Atrações
                </label>
                <div className="space-y-2">
                  {pageForm.destaques.map((item, idx) => (
                    <div
                      key={`${item}-${idx}`}
                      className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-xl border border-gray-200"
                    >
                      <Check size={15} className="text-terra-lime flex-shrink-0" />
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const next = [...pageForm.destaques];
                          next[idx] = e.target.value;
                          setPageForm({ ...pageForm, destaques: next });
                        }}
                        className="flex-grow bg-transparent text-sm text-gray-700 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPageForm({
                            ...pageForm,
                            destaques: pageForm.destaques.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-gray-400 hover:text-red-500"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newHighlightInput}
                    onChange={(e) => setNewHighlightInput(e.target.value)}
                    placeholder="Adicionar novo destaque (ex: Música ao vivo)"
                    className="flex-grow px-3.5 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-terra-lime"
                  />
                  <button
                    type="button"
                    onClick={handleAddHighlight}
                    className="px-4 py-2 rounded-xl bg-terra-green text-white text-xs font-bold hover:bg-terra-lime"
                  >
                    + Adicionar
                  </button>
                </div>
              </div>

              {/* Imagens */}
              <div className="border-t border-gray-100 pt-5 space-y-3">
                <label className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase">
                  <ImageIcon size={15} className="text-terra-lime" /> Galeria de Imagens (URLs)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {pageForm.imagens.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative rounded-2xl overflow-hidden border border-gray-200 bg-slate-50"
                    >
                      <img
                        src={url}
                        alt={`Imagem ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-36 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPageForm({
                            ...pageForm,
                            imagens: pageForm.imagens.filter((_, i) => i !== idx),
                          })
                        }
                        className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full shadow hover:bg-red-700"
                        aria-label="Remover imagem"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Cole a URL da foto (https://...)"
                    className="flex-grow px-3.5 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-terra-lime"
                  />
                  <button
                    type="button"
                    onClick={handleAddPageImage}
                    className="px-4 py-2 rounded-xl bg-terra-green text-white text-xs font-bold hover:bg-terra-lime"
                  >
                    + Adicionar Foto
                  </button>
                </div>
              </div>

              {/* Videos */}
              <div className="border-t border-gray-100 pt-5 space-y-3">
                <label className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase">
                  <Video size={15} className="text-terra-lime" /> Vídeos (YouTube, Vimeo, Drive ou
                  MP4)
                </label>
                {pageForm.videos.length > 0 && (
                  <div className="space-y-2">
                    {pageForm.videos.map((vUrl, idx) => (
                      <div
                        key={`${vUrl}-${idx}`}
                        className="flex items-center justify-between gap-3 bg-slate-50 px-3.5 py-2 rounded-xl border border-gray-200 text-xs"
                      >
                        <span className="truncate font-mono text-gray-700">{vUrl}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setPageForm({
                              ...pageForm,
                              videos: pageForm.videos.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-red-500 hover:text-red-700 font-bold flex items-center gap-1"
                        >
                          <Trash2 size={14} /> Remover
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                    placeholder="Cole o link do vídeo (YouTube, Vimeo, Drive...)"
                    className="flex-grow px-3.5 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-terra-lime"
                  />
                  <button
                    type="button"
                    onClick={handleAddPageVideo}
                    className="px-4 py-2 rounded-xl bg-terra-green text-white text-xs font-bold hover:bg-terra-lime"
                  >
                    + Adicionar Vídeo
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-100">
                <button
                  type="submit"
                  className="bg-terra-green hover:bg-terra-lime text-white font-bold px-8 py-3.5 rounded-xl shadow-lg transition-colors flex items-center gap-2"
                >
                  <Save size={18} /> Salvar Página no Site
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* ======================== TAB 5: FINANCEIRO & ESTOQUE ======================== */
          <div className="space-y-6">
            {/* Sub-tab toggle */}
            <div className="bg-white rounded-2xl p-3 border border-gray-200 shadow-sm flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFinanceSubTab('finance')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  financeSubTab === 'finance'
                    ? 'bg-terra-green text-white shadow-sm'
                    : 'bg-slate-50 text-gray-600 hover:bg-slate-100'
                }`}
              >
                <Wallet size={17} /> Fluxo Financeiro
              </button>
              <button
                type="button"
                onClick={() => setFinanceSubTab('inventory')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  financeSubTab === 'inventory'
                    ? 'bg-terra-green text-white shadow-sm'
                    : 'bg-slate-50 text-gray-600 hover:bg-slate-100'
                }`}
              >
                <Package size={17} /> Controle de Estoque
                {inventoryStats.lowStock > 0 && (
                  <span className="bg-amber-400 text-amber-950 text-[10px] font-black px-2 py-0.5 rounded-full">
                    {inventoryStats.lowStock} baixo(s)
                  </span>
                )}
              </button>
            </div>

            {financeSubTab === 'finance' ? (
              <div className="space-y-6">
                {/* KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-2xl p-5 border border-emerald-200 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-emerald-700 uppercase">Total Entradas</p>
                      <p className="text-2xl font-black text-emerald-700 mt-1">
                        {formatCurrencyDisplay(financeSummary.entradas)}
                      </p>
                    </div>
                    <TrendingUp size={28} className="text-emerald-500" />
                  </div>
                  <div className="bg-white rounded-2xl p-5 border border-red-200 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-red-700 uppercase">Total Saídas</p>
                      <p className="text-2xl font-black text-red-600 mt-1">
                        {formatCurrencyDisplay(financeSummary.saidas)}
                      </p>
                    </div>
                    <TrendingDown size={28} className="text-red-500" />
                  </div>
                  <div className="bg-terra-green text-white rounded-2xl p-5 shadow-md flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white/75 uppercase">Saldo Líquido</p>
                      <p className="text-2xl font-black mt-1">
                        {formatCurrencyDisplay(financeSummary.saldo)}
                      </p>
                    </div>
                    <DollarSign size={28} className="text-terra-lime" />
                  </div>
                </div>

                {txFeedback && (
                  <div className="bg-emerald-100 border border-emerald-200 text-emerald-800 px-5 py-3 rounded-2xl text-sm font-bold flex items-center gap-2">
                    <CheckCircle size={18} /> {txFeedback}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* New Transaction Form */}
                  <form
                    onSubmit={handleCreateTransaction}
                    className="lg:col-span-4 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4"
                  >
                    <h3 className="text-base font-bold text-terra-green border-b border-gray-100 pb-3">
                      Novo Lançamento Financeiro
                    </h3>

                    <div className="grid grid-cols-2 gap-2">
                      {(['Entrada', 'Saída'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTxForm({ ...txForm, tipo: t })}
                          className={`py-2.5 rounded-xl font-bold text-sm border transition-colors ${
                            txForm.tipo === t
                              ? t === 'Entrada'
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-red-600 text-white border-red-600'
                              : 'bg-slate-50 text-gray-600 border-gray-200'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                        Categoria
                      </label>
                      <select
                        value={txForm.categoria}
                        onChange={(e) => setTxForm({ ...txForm, categoria: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-terra-lime bg-white"
                      >
                        <option value="Turismo Pedagógico">Turismo Pedagógico</option>
                        <option value="Café Colonial">Café Colonial</option>
                        <option value="Eventos">Eventos</option>
                        <option value="Lojinha / Produtos">Lojinha / Produtos</option>
                        <option value="Compra de Estoque">Compra de Estoque</option>
                        <option value="Monitores & Equipe">Monitores & Equipe</option>
                        <option value="Manutenção da Fazenda">Manutenção da Fazenda</option>
                        <option value="Outros">Outros</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                        Descrição
                      </label>
                      <input
                        type="text"
                        required
                        value={txForm.descricao}
                        onChange={(e) => setTxForm({ ...txForm, descricao: e.target.value })}
                        placeholder="Ex: Colégio Objetivo / Compra frutas"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-terra-lime"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                          Valor (R$)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          required
                          value={txForm.valor}
                          onChange={(e) =>
                            setTxForm({ ...txForm, valor: maskCurrencyInputBR(e.target.value) })
                          }
                          placeholder="0,00"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-bold outline-none focus:border-terra-lime"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                          Data (DD/MM/AAAA)
                        </label>
                        <input
                          type="text"
                          required
                          value={txForm.data}
                          onChange={(e) => setTxForm({ ...txForm, data: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-terra-lime"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                        Forma de Pagamento
                      </label>
                      <select
                        value={txForm.formaPagamento}
                        onChange={(e) =>
                          setTxForm({
                            ...txForm,
                            formaPagamento: e.target.value as PaymentMethod | 'Transferência',
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-terra-lime bg-white"
                      >
                        {[...PAYMENT_METHODS, 'Transferência'].map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-terra-green hover:bg-terra-lime text-white font-bold py-3 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 text-sm"
                    >
                      <Plus size={17} /> Registrar Lançamento
                    </button>
                  </form>

                  {/* Transactions List */}
                  <div className="lg:col-span-8 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
                    <div className="flex flex-wrap gap-3 items-center justify-between border-b border-gray-100 pb-4">
                      <div className="relative flex-grow max-w-xs">
                        <Search
                          size={16}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="text"
                          value={txSearch}
                          onChange={(e) => setTxSearch(e.target.value)}
                          placeholder="Buscar lançamento..."
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs outline-none focus:border-terra-lime"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2 items-center">
                        <select
                          value={txMonthFilter}
                          onChange={(e) => setTxMonthFilter(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-white outline-none"
                        >
                          <option value="TODOS">Todos os Meses</option>
                          {availableTxMonths.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                        {(['TODOS', 'Entrada', 'Saída'] as const).map((tp) => (
                          <button
                            key={tp}
                            type="button"
                            onClick={() => setTxTypeFilter(tp)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                              txTypeFilter === tp
                                ? 'bg-terra-green text-white border-terra-green'
                                : 'bg-slate-50 text-gray-600 border-gray-200'
                            }`}
                          >
                            {tp === 'TODOS' ? 'Todos' : tp}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredTransactions.length === 0 ? (
                      <div className="py-12 text-center text-gray-400 text-sm">
                        Nenhum lançamento financeiro registrado ainda.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {filteredTransactions.map((tx) => (
                          <div
                            key={tx.id}
                            className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl border border-gray-100 bg-slate-50/70"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                    tx.tipo === 'Entrada'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-red-100 text-red-700'
                                  }`}
                                >
                                  {tx.tipo}
                                </span>
                                <span className="text-xs font-bold text-gray-500">
                                  {tx.categoria}
                                </span>
                                <span className="text-xs text-gray-400">
                                  • {tx.data} • {tx.formaPagamento}
                                </span>
                              </div>
                              <p className="font-bold text-gray-800 text-sm mt-1 truncate">
                                {tx.descricao}
                              </p>
                            </div>

                            <div className="flex items-center gap-3">
                              <span
                                className={`text-base font-black ${
                                  tx.tipo === 'Entrada' ? 'text-emerald-700' : 'text-red-600'
                                }`}
                              >
                                {tx.tipo === 'Entrada' ? '+' : '-'}{' '}
                                {formatCurrencyDisplay(tx.valor)}
                              </span>
                              {confirmDeleteTxId === tx.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTransaction(tx.id)}
                                    className="text-[11px] bg-red-600 text-white px-2 py-1 rounded font-bold"
                                  >
                                    Excluir
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteTxId(null)}
                                    className="text-[11px] text-gray-500 px-1"
                                  >
                                    Não
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteTxId(tx.id)}
                                  className="text-gray-400 hover:text-red-500 p-1"
                                  aria-label="Remover lançamento"
                                >
                                  <Trash2 size={15} />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* ======================== SUB-TAB: CONTROLE DE ESTOQUE ======================== */
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
                    <p className="text-xs font-bold text-gray-400 uppercase">Itens Cadastrados</p>
                    <p className="text-2xl font-black text-terra-green mt-1">
                      {inventoryStats.total}
                    </p>
                  </div>
                  <div
                    className={`rounded-2xl p-5 border shadow-sm ${
                      inventoryStats.lowStock > 0
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-white border-gray-200'
                    }`}
                  >
                    <p className="text-xs font-bold text-amber-700 uppercase">
                      Alertas de Estoque Baixo
                    </p>
                    <p className="text-2xl font-black text-amber-800 mt-1">
                      {inventoryStats.lowStock}
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl p-5 border border-emerald-200 shadow-sm">
                    <p className="text-xs font-bold text-emerald-700 uppercase">
                      Valor Estimado em Estoque
                    </p>
                    <p className="text-2xl font-black text-terra-green mt-1">
                      {formatCurrencyDisplay(inventoryStats.totalValue)}
                    </p>
                  </div>
                </div>

                {invFeedback && (
                  <div className="bg-emerald-100 border border-emerald-200 text-emerald-800 px-5 py-3 rounded-2xl text-sm font-bold flex items-center gap-2">
                    <CheckCircle size={18} /> {invFeedback}
                  </div>
                )}

                {/* Quick Movement Box when adjusting */}
                {adjustingItem && (
                  <form
                    onSubmit={handleConfirmStockAdjust}
                    className="bg-white rounded-3xl border-2 border-terra-lime p-6 shadow-lg flex flex-col md:flex-row items-start md:items-end justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          adjustingItem.mode === 'add'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {adjustingItem.mode === 'add' ? 'Entrada no Estoque' : 'Baixa / Uso'}
                      </span>
                      <h4 className="text-lg font-bold text-terra-green">
                        {adjustingItem.item.nome} (Atual: {adjustingItem.item.quantidade}{' '}
                        {adjustingItem.item.unidade})
                      </h4>
                      {adjustingItem.mode === 'add' && adjustingItem.item.custoUnitario > 0 && (
                        <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 pt-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={adjustRecordFinance}
                            onChange={(e) => setAdjustRecordFinance(e.target.checked)}
                            className="rounded text-terra-green"
                          />
                          <span>
                            Lançar compra como Saída no Financeiro (
                            {formatCurrencyDisplay(
                              (Number(adjustAmount) || 0) * adjustingItem.item.custoUnitario
                            )}
                            )
                          </span>
                        </label>
                      )}
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                      <input
                        type="text"
                        inputMode="decimal"
                        required
                        value={adjustAmount}
                        onChange={(e) =>
                          setAdjustAmount(e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.'))
                        }
                        placeholder="0"
                        className="w-28 px-3 py-2.5 rounded-xl border border-gray-200 font-bold text-center text-sm outline-none focus:border-terra-lime"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-terra-green hover:bg-terra-lime text-white text-sm font-bold"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdjustingItem(null)}
                        className="px-3 py-2.5 rounded-xl text-gray-500 text-sm font-bold hover:bg-gray-100"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Add / Edit Item Form */}
                  <form
                    onSubmit={handleSaveInventoryItem}
                    className="lg:col-span-4 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                      <h3 className="text-base font-bold text-terra-green">
                        {editingInvId ? 'Editar Produto' : 'Cadastrar Item no Estoque'}
                      </h3>
                      {editingInvId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingInvId(null);
                            setInvForm(emptyInvForm);
                          }}
                          className="text-xs font-bold text-gray-400 hover:text-red-500"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                        Nome do Produto / Insumo
                      </label>
                      <input
                        type="text"
                        required
                        value={invForm.nome}
                        onChange={(e) => setInvForm({ ...invForm, nome: e.target.value })}
                        placeholder="Ex: Suco Natural / Pães / Mudas"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-terra-lime"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                        Categoria
                      </label>
                      <select
                        value={invForm.categoria}
                        onChange={(e) => setInvForm({ ...invForm, categoria: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-terra-lime bg-white"
                      >
                        <option value="Alimentos & Café">Alimentos & Café</option>
                        <option value="Lojinha & Lembranças">Lojinha & Lembranças</option>
                        <option value="Descartáveis & Limpeza">Descartáveis & Limpeza</option>
                        <option value="Estufas & Plantio">Estufas & Plantio</option>
                        <option value="Animais & Ração">Animais & Ração</option>
                        <option value="Outros">Outros</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                          Qtd Atual
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={invForm.quantidade ? String(invForm.quantidade) : ''}
                          placeholder="0"
                          onChange={(e) =>
                            setInvForm({
                              ...invForm,
                              quantidade:
                                Number(
                                  e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.')
                                ) || 0,
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold outline-none focus:border-terra-lime placeholder:text-gray-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                          Unidade
                        </label>
                        <input
                          type="text"
                          value={invForm.unidade}
                          onChange={(e) => setInvForm({ ...invForm, unidade: e.target.value })}
                          placeholder="un, kg, L, cx"
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-terra-lime"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                          Estoque Mínimo
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={invForm.estoqueMinimo ? String(invForm.estoqueMinimo) : ''}
                          placeholder="0"
                          onChange={(e) =>
                            setInvForm({
                              ...invForm,
                              estoqueMinimo:
                                Number(e.target.value.replace(/\D/g, '')) || 0,
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold outline-none focus:border-terra-lime placeholder:text-gray-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                          Custo Unit. (R$)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={formatCurrencyValueBR(invForm.custoUnitario)}
                          onChange={(e) =>
                            setInvForm({
                              ...invForm,
                              custoUnitario: parseCurrencyInputBR(e.target.value),
                            })
                          }
                          placeholder="0,00"
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold outline-none focus:border-terra-lime"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-terra-green hover:bg-terra-lime text-white font-bold py-3 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 text-sm"
                    >
                      {editingInvId ? <Save size={17} /> : <Plus size={17} />}
                      <span>{editingInvId ? 'Salvar Produto' : 'Cadastrar no Estoque'}</span>
                    </button>
                  </form>

                  {/* Inventory List */}
                  <div className="lg:col-span-8 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
                    <h3 className="text-base font-bold text-terra-green border-b border-gray-100 pb-3">
                      Itens em Estoque ({inventory.length})
                    </h3>

                    {inventory.length === 0 ? (
                      <div className="py-12 text-center text-gray-400 text-sm">
                        Nenhum item cadastrado no controle de estoque.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {inventory.map((item) => {
                          const isLow = item.quantidade <= item.estoqueMinimo;
                          return (
                            <div
                              key={item.id}
                              className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
                                isLow
                                  ? 'bg-amber-50/70 border-amber-200'
                                  : 'bg-slate-50/70 border-gray-200'
                              }`}
                            >
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="font-bold text-terra-green text-base">
                                    {item.nome}
                                  </h4>
                                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600">
                                    {item.categoria}
                                  </span>
                                  {isLow && (
                                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">
                                      Repor (Mín: {item.estoqueMinimo})
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                  Custo unit.: {formatCurrencyDisplay(item.custoUnitario)} • Total:{' '}
                                  {formatCurrencyDisplay(item.quantidade * item.custoUnitario)}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="px-3 py-1.5 rounded-xl bg-white border border-gray-200 font-black text-terra-green text-sm">
                                  {item.quantidade} {item.unidade}
                                </span>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setAdjustingItem({ item, mode: 'add' });
                                    setAdjustAmount('1');
                                  }}
                                  className="px-2.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 hover:bg-emerald-200 text-xs font-bold flex items-center gap-1"
                                >
                                  <ArrowUpCircle size={14} /> + Entrada
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAdjustingItem({ item, mode: 'remove' });
                                    setAdjustAmount('1');
                                  }}
                                  className="px-2.5 py-1.5 rounded-xl bg-red-100 text-red-700 hover:bg-red-200 text-xs font-bold flex items-center gap-1"
                                >
                                  <ArrowDownCircle size={14} /> - Baixa
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingInvId(item.id);
                                    setInvForm({
                                      nome: item.nome,
                                      categoria: item.categoria,
                                      quantidade: item.quantidade,
                                      unidade: item.unidade,
                                      estoqueMinimo: item.estoqueMinimo,
                                      custoUnitario: item.custoUnitario,
                                    });
                                  }}
                                  className="p-1.5 rounded-xl text-gray-500 hover:text-terra-green hover:bg-white"
                                  aria-label="Editar item"
                                >
                                  <Edit3 size={15} />
                                </button>

                                {confirmDeleteInvId === item.id ? (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        deleteInventoryItem(item.id);
                                        setInventory(loadInventoryItems());
                                        setConfirmDeleteInvId(null);
                                      }}
                                      className="text-[11px] bg-red-600 text-white px-2 py-1 rounded font-bold"
                                    >
                                      Excluir
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteInvId(null)}
                                      className="text-[11px] text-gray-500 px-1"
                                    >
                                      Não
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteInvId(item.id)}
                                    className="p-1.5 rounded-xl text-red-400 hover:text-red-600 hover:bg-white"
                                    aria-label="Excluir item"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPanel;
