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
} from 'lucide-react';
import { AvailabilityDay, BookingData, BookingStatus, PackageOption } from '../types';
import {
  DEFAULT_HORARIOS,
  compareDatesBR,
  deleteBookingRecord,
  formatDateBR,
  loadAvailability,
  loadBookings,
  loadPackages,
  parseDateBR,
  saveAvailability,
  savePackages,
  subscribeStorageUpdates,
  updateBookingRecord,
} from '../utils/storage';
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

  const [activeAdminTab, setActiveAdminTab] = useState<'bookings' | 'availability' | 'packages'>(
    'bookings'
  );

  // Bookings state
  const [bookings, setBookings] = useState<BookingData[]>(() => loadBookings());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'TODOS' | BookingStatus>('TODOS');
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(() => {
    const initial = loadBookings();
    return initial[0]?.id || null;
  });
  const [editingBooking, setEditingBooking] = useState<BookingData | null>(null);
  const [saveFeedback, setSaveFeedback] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Availability state
  const [availability, setAvailability] = useState<AvailabilityDay[]>(() => loadAvailability());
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
    ativo: true,
  };
  const [packageForm, setPackageForm] = useState<Omit<PackageOption, 'id'>>(emptyPackageForm);
  const [editingPackageId, setEditingPackageId] = useState<string | null>(null);
  const [packageFeedback, setPackageFeedback] = useState('');
  const [confirmDeletePkgId, setConfirmDeletePkgId] = useState<string | null>(null);

  // Sync live updates across tabs
  useEffect(() => {
    const refresh = () => {
      const nextBookings = loadBookings();
      setBookings(nextBookings);
      setAvailability(loadAvailability());
      setPackages(loadPackages());
    };
    return subscribeStorageUpdates(refresh);
  }, []);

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

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      try {
        sessionStorage.setItem(AUTH_SESSION_KEY, '1');
      } catch {
        // ignore storage errors
      }
      setAuthenticated(true);
      setAuthError('');
      setPasswordInput('');
    } else {
      setAuthError('Senha incorreta. Tente novamente.');
    }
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
      if (statusFilter !== 'TODOS' && currentStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        (b.nomeEscola || '').toLowerCase().includes(q) ||
        (b.responsavel || '').toLowerCase().includes(q) ||
        (b.dataAgendamento || '').toLowerCase().includes(q) ||
        (b.id || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, searchTerm, statusFilter]);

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
    const numericVal = Number(val) || 0;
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
    setSaveFeedback('Dados do agendamento salvos com sucesso!');
    setTimeout(() => setSaveFeedback(''), 3500);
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

  // Availability helpers
  const availabilityMap = useMemo(() => {
    const map = new Map<string, AvailabilityDay>();
    availability.forEach((d) => map.set(d.date, d));
    return map;
  }, [availability]);

  const selectedDayRecord: AvailabilityDay = useMemo(() => {
    const existing = availabilityMap.get(selectedDateStr);
    if (existing) return existing;
    return {
      date: selectedDateStr,
      enabled: false,
      horarios: [...DEFAULT_HORARIOS],
    };
  }, [availabilityMap, selectedDateStr]);

  const persistDayConfig = (nextDay: AvailabilityDay, message = 'Disponibilidade atualizada!') => {
    const others = availability.filter((d) => d.date !== nextDay.date);
    const nextList = [...others, nextDay];
    saveAvailability(nextList);
    setAvailability(loadAvailability());
    setAvailabilityFeedback(message);
    setTimeout(() => setAvailabilityFeedback(''), 3000);
  };

  const toggleDayEnabled = () => {
    const nextEnabled = !selectedDayRecord.enabled;
    const nextHorarios =
      nextEnabled && selectedDayRecord.horarios.length === 0
        ? [...DEFAULT_HORARIOS]
        : selectedDayRecord.horarios;
    persistDayConfig(
      {
        ...selectedDayRecord,
        enabled: nextEnabled,
        horarios: nextHorarios,
      },
      nextEnabled
        ? `Data ${selectedDayRecord.date} liberada para agendamentos!`
        : `Data ${selectedDayRecord.date} bloqueada para agendamentos.`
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
    saveAvailability(next);
    setAvailability(loadAvailability());
    setAvailabilityFeedback(`Configuração da data ${dateStr} removida.`);
    setTimeout(() => setAvailabilityFeedback(''), 3000);
  };

  const handleOpenWeekdaysInMonth = () => {
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const map = new Map<string, AvailabilityDay>();
    availability.forEach((d) => map.set(d.date, d));

    let added = 0;
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(calYear, calMonth, day);
      dateObj.setHours(0, 0, 0, 0);
      if (dateObj < today) continue;
      const dow = dateObj.getDay();
      if (dow >= 2 && dow <= 5) {
        const key = formatDateBR(dateObj);
        const existing = map.get(key);
        if (!existing || !existing.enabled) {
          map.set(key, {
            date: key,
            enabled: true,
            horarios:
              existing && existing.horarios.length > 0
                ? existing.horarios
                : [...DEFAULT_HORARIOS],
          });
          added++;
        }
      }
    }
    saveAvailability(Array.from(map.values()));
    setAvailability(loadAvailability());
    setAvailabilityFeedback(
      added > 0
        ? `${added} dias (Ter a Sex) liberados em ${MONTHS_PT[calMonth]}.`
        : `Todos os dias úteis (Ter a Sex) de ${MONTHS_PT[calMonth]} já estão liberados.`
    );
    setTimeout(() => setAvailabilityFeedback(''), 3500);
  };

  const handleBlockViewedMonth = () => {
    const prefix = `/${String(calMonth + 1).padStart(2, '0')}/${calYear}`;
    const next = availability.map((d) =>
      d.date.endsWith(prefix) ? { ...d, enabled: false } : d
    );
    saveAvailability(next);
    setAvailability(loadAvailability());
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

  const activePackagesCount = useMemo(() => {
    return packages.filter((p) => p.ativo).length;
  }, [packages]);

  const handleSavePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!packageForm.nome.trim()) return;

    if (editingPackageId) {
      const next = packages.map((pkg) =>
        pkg.id === editingPackageId ? { ...packageForm, id: editingPackageId } : pkg
      );
      savePackages(next);
      setPackages(next);
      setPackageFeedback(`Pacote "${packageForm.nome}" atualizado com sucesso!`);
    } else {
      const created: PackageOption = {
        ...packageForm,
        id: `pkg-${Date.now().toString(36)}`,
      };
      const next = [...packages, created];
      savePackages(next);
      setPackages(next);
      setPackageFeedback(`Pacote "${packageForm.nome}" adicionado aos roteiros disponíveis!`);
    }
    setPackageForm(emptyPackageForm);
    setEditingPackageId(null);
    setTimeout(() => setPackageFeedback(''), 3500);
  };

  const handleStartEditPackage = (pkg: PackageOption) => {
    setEditingPackageId(pkg.id);
    setPackageForm({
      nome: pkg.nome,
      descricaoRoteiro: pkg.descricaoRoteiro,
      refeicoes: pkg.refeicoes,
      valorAluno: pkg.valorAluno,
      valorProfessor: pkg.valorProfessor,
      valorMonitor: pkg.valorMonitor,
      valorMotorista: pkg.valorMotorista,
      cortesias: pkg.cortesias || '',
      observacaoValor: pkg.observacaoValor || '',
      ativo: pkg.ativo,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePackageActive = (id: string) => {
    const next = packages.map((p) => (p.id === id ? { ...p, ativo: !p.ativo } : p));
    savePackages(next);
    setPackages(next);
  };

  const handleDeletePackage = (id: string) => {
    const next = packages.filter((p) => p.id !== id);
    savePackages(next);
    setPackages(next);
    setConfirmDeletePkgId(null);
    if (editingPackageId === id) {
      setEditingPackageId(null);
      setPackageForm(emptyPackageForm);
    }
    setPackageFeedback('Pacote removido.');
    setTimeout(() => setPackageFeedback(''), 3000);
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
              Fazenda Ituaú — Gestão de Agendamentos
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
              className="w-full bg-terra-green hover:bg-terra-lime text-white font-bold py-3.5 rounded-xl shadow-lg transition-colors"
            >
              Entrar no Painel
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
                Agendamentos & Disponibilidade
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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-2 sm:gap-6 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveAdminTab('bookings')}
              className={`flex items-center gap-2 py-3.5 px-3 border-b-2 text-sm font-bold whitespace-nowrap transition-colors ${
                activeAdminTab === 'bookings'
                  ? 'border-terra-lime text-white'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              <ClipboardList size={18} />
              <span>Agendamentos Recebidos</span>
              <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                {bookings.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveAdminTab('availability')}
              className={`flex items-center gap-2 py-3.5 px-3 border-b-2 text-sm font-bold whitespace-nowrap transition-colors ${
                activeAdminTab === 'availability'
                  ? 'border-terra-lime text-white'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              <Calendar size={18} />
              <span>Dias e Horários Disponíveis</span>
              <span className="bg-terra-lime text-white text-xs px-2 py-0.5 rounded-full">
                {activeOpenDaysCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveAdminTab('packages')}
              className={`flex items-center gap-2 py-3.5 px-3 border-b-2 text-sm font-bold whitespace-nowrap transition-colors ${
                activeAdminTab === 'packages'
                  ? 'border-terra-lime text-white'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              <Compass size={18} />
              <span>Roteiros e Pacotes</span>
              <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                {activePackagesCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
            <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center print:hidden">
              <div className="relative flex-grow max-w-md">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por escola, responsável, data ou protocolo..."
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
                      {st === 'TODOS' ? 'Todos' : st}
                    </button>
                  )
                )}
              </div>
            </div>

            {bookings.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 shadow-sm">
                <ClipboardList className="mx-auto text-gray-300 mb-4" size={52} />
                <h2 className="text-xl font-bold text-gray-700">
                  Nenhum pré-agendamento recebido ainda
                </h2>
                <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
                  Assim que uma escola ou agência enviar o formulário na aba Pré-Agendamento,
                  todas as informações aparecerão aqui para conferência e preenchimento no dia da
                  visita.
                </p>
              </div>
            ) : (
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
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <span className="text-[11px] font-mono font-bold text-gray-400">
                              {item.id}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${STATUS_BADGE_MAP[st]}`}
                            >
                              {st}
                            </span>
                          </div>
                          <h3 className="font-bold text-terra-green text-base leading-snug line-clamp-1">
                            {item.nomeEscola || 'Escola não informada'}
                          </h3>
                          <p className="text-xs text-gray-600 mt-1">
                            Resp.: <span className="font-semibold">{item.responsavel}</span>
                          </p>
                          <div className="flex items-center justify-between text-xs text-gray-500 mt-3 pt-2 border-t border-gray-100">
                            <span className="flex items-center gap-1 font-semibold text-gray-700">
                              <Calendar size={13} className="text-terra-lime" />{' '}
                              {item.dataAgendamento || 'Sem data'}
                            </span>
                            <span>
                              {item.numPrevistos?.alunos || 0} alunos prev.
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Selected Booking Detail & Admin Day-of-Visit Form */}
                <div className="lg:col-span-8">
                  {editingBooking ? (
                    <div className="bg-white rounded-3xl border border-gray-200 shadow-lg overflow-hidden">
                      {/* Header bar */}
                      <div className="bg-terra-green text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="text-xs font-mono bg-white/15 px-2.5 py-1 rounded-lg">
                              {editingBooking.id}
                            </span>
                            <span className="text-xs text-white/80">
                              Enviado em{' '}
                              {editingBooking.createdAt
                                ? new Date(editingBooking.createdAt).toLocaleString('pt-BR')
                                : '-'}
                            </span>
                          </div>
                          <h2 className="text-2xl font-bold mt-2">
                            {editingBooking.nomeEscola}
                          </h2>
                          <p className="text-sm text-terra-lime font-semibold">
                            Data: {editingBooking.dataAgendamento} • {editingBooking.horario}
                          </p>
                        </div>

                        <div className="flex flex-col sm:items-end gap-2 print:hidden">
                          <label className="text-[10px] uppercase tracking-wider text-white/75 font-bold">
                            Status da Visita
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
                        <div className="space-y-6">
                          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 border-b pb-2">
                            Dados Enviados pelo Cliente
                          </h3>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[11px] font-bold uppercase text-gray-400">
                                Origem & Pacote
                              </p>
                              <p className="font-bold text-gray-800 mt-1">
                                {editingBooking.agenciaOuDireto} •{' '}
                                {editingBooking.pacoteEscolhido || 'Não informado'}
                              </p>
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
                              <p className="text-xs text-gray-600 mt-1 flex items-center gap-1.5">
                                <Phone size={13} className="text-terra-green" />{' '}
                                {editingBooking.telefone}
                              </p>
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
                                      R$ {(editingBooking.valoresCombinados?.[field] ?? 0).toFixed(2)}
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
                                {editingBooking.observacoes || 'Nenhuma observação informada.'}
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

                        {/* Admin-Only Day-of-Visit Section */}
                        <div className="bg-emerald-50/60 border-2 border-terra-green/20 rounded-3xl p-6 space-y-6">
                          <div className="flex items-center justify-between border-b border-terra-green/15 pb-3">
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-terra-green text-white px-2.5 py-0.5 rounded-full">
                                Exclusivo Administrativo
                              </span>
                              <h3 className="text-lg font-bold text-terra-green mt-1">
                                Preenchimento no Dia da Visita
                              </h3>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Números Reais (No dia) */}
                            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                              <h4 className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase mb-4">
                                <Users size={15} className="text-terra-lime" /> Números Reais (No dia)
                              </h4>
                              <div className="grid grid-cols-2 gap-3">
                                {(
                                  ['alunos', 'professores', 'monitores', 'motoristas'] as const
                                ).map((field) => (
                                  <div key={field} className="flex flex-col">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-1">
                                      {field}
                                    </label>
                                    <input
                                      type="number"
                                      min={0}
                                      value={editingBooking.numReais?.[field] ?? 0}
                                      onChange={(e) => updateNumReais(field, e.target.value)}
                                      className="bg-slate-50 border border-gray-200 rounded-xl p-2 text-center font-bold text-gray-800 focus:border-terra-lime outline-none"
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Valores Pagos (No dia) */}
                            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                              <h4 className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase mb-4">
                                <DollarSign size={15} className="text-terra-lime" /> Valores Pagos (No dia)
                              </h4>
                              <div className="space-y-3">
                                {(['alunos', 'professores'] as const).map((field) => (
                                  <div key={field} className="flex flex-col">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-1">
                                      {field} (R$)
                                    </label>
                                    <input
                                      type="number"
                                      step="0.01"
                                      min={0}
                                      value={editingBooking.valoresPagos?.[field] ?? 0}
                                      onChange={(e) => updateValoresPagos(field, e.target.value)}
                                      className="bg-slate-50 border border-gray-200 rounded-xl p-2 text-center font-bold text-gray-800 focus:border-terra-lime outline-none"
                                    />
                                  </div>
                                ))}
                                <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
                                  <span className="text-xs font-bold text-terra-green uppercase">
                                    Total Pago
                                  </span>
                                  <span className="text-xl font-black text-terra-green">
                                    R$ {(editingBooking.valoresPagos?.total ?? 0).toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Forma de Pagamento */}
                          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                            <h4 className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase mb-3">
                              <CreditCard size={15} className="text-terra-lime" /> Forma de Pagamento
                            </h4>
                            <div className="flex flex-wrap gap-4">
                              {(['Dinheiro', 'Cheque', 'Depósito'] as const).map((method) => (
                                <label
                                  key={method}
                                  className={`flex items-center gap-2 cursor-pointer px-4 py-2.5 rounded-xl border transition-colors ${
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
                                  <span className="text-sm font-bold">{method}</span>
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
                                Conferência e Assinatura do Responsável no Dia da Visita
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
                                    Excluir agendamento?
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      editingBooking.id && handleDeleteBooking(editingBooking.id)
                                    }
                                    className="text-xs bg-red-600 text-white px-2.5 py-1 rounded-lg font-bold hover:bg-red-700"
                                  >
                                    Sim, excluir
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="text-xs text-gray-600 px-2 py-1 font-semibold hover:underline"
                                  >
                                    Cancelar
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
                                <Printer size={16} /> Imprimir Voucher
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={handleSaveBooking}
                              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-terra-green hover:bg-terra-lime text-white font-bold text-sm shadow-lg transition-colors"
                            >
                              <Save size={17} /> Salvar Alterações do Dia
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 text-gray-500">
                      Selecione um agendamento na lista para visualizar ou editar os dados do dia.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : activeAdminTab === 'availability' ? (
          /* Availability Schedule Manager Tab */
          <div className="space-y-6">
            {availabilityFeedback && (
              <div className="bg-emerald-100 border border-emerald-200 text-emerald-800 px-5 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-2 shadow-sm">
                <CheckCircle size={18} /> {availabilityFeedback}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Calendar Selector */}
              <div className="lg:col-span-6 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-terra-green">
                      Calendário de Disponibilidade
                    </h2>
                    <p className="text-xs text-gray-500">
                      Clique em qualquer data para liberar, bloquear ou configurar horários.
                    </p>
                  </div>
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
                    const record = availabilityMap.get(dateStr);
                    const isOpen = Boolean(record?.enabled && record.horarios.length > 0);
                    const isExplicitlyBlocked = Boolean(record && !record.enabled);
                    const isSelected = selectedDateStr === dateStr;
                    const isPast = dateObj < today;

                    return (
                      <button
                        key={dateStr}
                        type="button"
                        onClick={() => setSelectedDateStr(dateStr)}
                        className={`relative py-2.5 rounded-xl text-sm font-bold transition-all border ${
                          isSelected
                            ? 'ring-2 ring-terra-green ring-offset-1 border-terra-green '
                            : 'border-transparent '
                        }${
                          isOpen
                            ? 'bg-emerald-100 text-terra-green hover:bg-emerald-200'
                            : isExplicitlyBlocked
                              ? 'bg-red-50 text-red-500 hover:bg-red-100'
                              : isPast
                                ? 'bg-gray-50 text-gray-300'
                                : 'bg-slate-50 text-gray-600 hover:bg-slate-100'
                        }`}
                      >
                        {dayNum}
                        {isOpen && (
                          <span className="block text-[9px] font-semibold text-emerald-700 leading-none mt-0.5">
                            {record!.horarios.length}h
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-4 text-xs text-gray-500 pt-2 border-t border-gray-100">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-emerald-200 inline-block" /> Liberado
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-red-100 inline-block" /> Bloqueado
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-slate-100 inline-block" /> Não configurado
                    (bloqueado)
                  </span>
                </div>

                {/* Batch Actions */}
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleOpenWeekdaysInMonth}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-terra-green text-white hover:bg-terra-lime text-xs font-bold transition-colors"
                  >
                    <Check size={14} /> Liberar Ter a Sex em {MONTHS_PT[calMonth]}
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
                <div className="flex items-center justify-between gap-4 border-b border-gray-100 pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-400">
                      Configurando Data Selecionada
                    </p>
                    <h3 className="text-2xl font-black text-terra-green mt-0.5">
                      {selectedDateStr}
                    </h3>
                  </div>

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
                </div>

                {/* Time slots selection */}
                <div className="space-y-3">
                  <h4 className="flex items-center gap-2 text-xs font-bold uppercase text-gray-500">
                    <Clock size={15} className="text-terra-lime" /> Horários Disponíveis nesta Data
                  </h4>

                  <div className="space-y-2">
                    {Array.from(
                      new Set([...DEFAULT_HORARIOS, ...selectedDayRecord.horarios])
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
                              className="w-4 h-4 rounded text-terra-green focus:ring-terra-lime"
                            />
                            <span className="text-sm font-bold">{horario}</span>
                          </div>
                          {!DEFAULT_HORARIOS.includes(horario) && active && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                toggleHorarioForSelectedDay(horario);
                              }}
                              className="text-gray-400 hover:text-red-500 p-1"
                              title="Remover horário"
                            >
                              <X size={15} />
                            </button>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Add custom time slot */}
                <form onSubmit={handleAddCustomHorario} className="pt-2 border-t border-gray-100">
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-2">
                    Adicionar Horário Personalizado
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customHorarioInput}
                      onChange={(e) => setCustomHorarioInput(e.target.value)}
                      placeholder="Ex: 09:00 às 13:00 (Turma Especial)"
                      className="flex-grow px-4 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-terra-green hover:bg-terra-lime text-white font-bold text-sm flex items-center gap-1.5 transition-colors"
                    >
                      <Plus size={16} /> Adicionar
                    </button>
                  </div>
                </form>

                <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-xs text-amber-800 leading-relaxed">
                  Qualquer alteração feita aqui reflete imediatamente no calendário e na lista de
                  horários exibidos para as escolas na aba <strong>Pré-Agendamento</strong>.
                </div>
              </div>
            </div>

            {/* Configured Dates Summary Table */}
            <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
              <h3 className="text-base font-bold text-terra-green mb-4">
                Datas Configuradas ({sortedConfiguredDays.length})
              </h3>
              {sortedConfiguredDays.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Nenhuma data configurada ainda. Selecione uma data no calendário acima para liberar.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {sortedConfiguredDays.map((day) => {
                    const active = day.enabled && day.horarios.length > 0;
                    return (
                      <div
                        key={day.date}
                        className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                          active
                            ? 'bg-emerald-50/40 border-emerald-200'
                            : 'bg-red-50/40 border-red-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-black text-terra-green text-sm">{day.date}</span>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {active ? 'Liberada' : 'Bloqueada'}
                          </span>
                        </div>
                        <div className="text-xs text-gray-600 space-y-1">
                          {day.horarios.length > 0 ? (
                            day.horarios.map((h) => (
                              <div key={h} className="truncate">
                                • {h}
                              </div>
                            ))
                          ) : (
                            <span className="italic text-gray-400">Sem horários</span>
                          )}
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-gray-200/60">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDateStr(day.date);
                              const parsed = parseDateBR(day.date);
                              if (parsed) {
                                setCalMonth(parsed.getMonth());
                                setCalYear(parsed.getFullYear());
                              }
                            }}
                            className="text-xs font-bold text-terra-green hover:underline"
                          >
                            Editar horários
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveDayEntry(day.date)}
                            className="text-xs font-semibold text-red-500 hover:underline"
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Packages & Itineraries Manager Tab */
          <div className="space-y-6">
            {packageFeedback && (
              <div className="bg-emerald-100 border border-emerald-200 text-emerald-800 px-5 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-2 shadow-sm">
                <CheckCircle size={18} /> {packageFeedback}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Form to Create / Edit Package */}
              <form
                onSubmit={handleSavePackage}
                className="lg:col-span-5 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div>
                    <h2 className="text-lg font-bold text-terra-green">
                      {editingPackageId ? 'Editar Pacote / Roteiro' : 'Cadastrar Novo Pacote'}
                    </h2>
                    <p className="text-xs text-gray-500">
                      Esses dados aparecem em &quot;Roteiros Disponíveis&quot; no pré-agendamento.
                    </p>
                  </div>
                  {editingPackageId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPackageId(null);
                        setPackageForm(emptyPackageForm);
                      }}
                      className="text-xs font-bold text-gray-500 hover:text-red-500"
                    >
                      Cancelar
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Nome do Pacote
                  </label>
                  <input
                    required
                    type="text"
                    value={packageForm.nome}
                    onChange={(e) => setPackageForm({ ...packageForm, nome: e.target.value })}
                    placeholder="Ex: Fundamental - Integral"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Descrição do Roteiro
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={packageForm.descricaoRoteiro}
                    onChange={(e) =>
                      setPackageForm({ ...packageForm, descricaoRoteiro: e.target.value })
                    }
                    placeholder="Descreva as atividades, trilhas, estufas, passeio de trator, teatro..."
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
                    placeholder="Ex: Café da manhã, Almoço completo e Lanche da tarde"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">
                    Valores (Unitário R$)
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        ['valorAluno', 'Alunos'],
                        ['valorProfessor', 'Professores'],
                        ['valorMonitor', 'Monitores'],
                        ['valorMotorista', 'Motoristas'],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key} className="bg-slate-50 p-2.5 rounded-xl border border-gray-200">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                          {label} (R$)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min={0}
                          value={packageForm[key]}
                          onChange={(e) =>
                            setPackageForm({
                              ...packageForm,
                              [key]: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-sm font-bold text-terra-green outline-none focus:border-terra-lime"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                      Cortesias
                    </label>
                    <input
                      type="text"
                      value={packageForm.cortesias || ''}
                      onChange={(e) =>
                        setPackageForm({ ...packageForm, cortesias: e.target.value })
                      }
                      placeholder="Ex: 1 a cada 15 pagantes"
                      className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                      Observação / Mínimo
                    </label>
                    <input
                      type="text"
                      value={packageForm.observacaoValor || ''}
                      onChange={(e) =>
                        setPackageForm({ ...packageForm, observacaoValor: e.target.value })
                      }
                      placeholder="Ex: Mínimo de 30 pagantes"
                      className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:border-terra-lime outline-none text-sm"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 cursor-pointer bg-emerald-50/60 p-3 rounded-xl border border-emerald-100">
                  <input
                    type="checkbox"
                    checked={packageForm.ativo}
                    onChange={(e) => setPackageForm({ ...packageForm, ativo: e.target.checked })}
                    className="w-4 h-4 rounded text-terra-green focus:ring-terra-lime"
                  />
                  <span className="text-sm font-bold text-terra-green">
                    Exibir este pacote no formulário de pré-agendamento
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full bg-terra-green hover:bg-terra-lime text-white font-bold py-3 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  {editingPackageId ? <Save size={17} /> : <Plus size={17} />}
                  <span>{editingPackageId ? 'Salvar Alterações' : 'Adicionar Pacote'}</span>
                </button>
              </form>

              {/* Configured Packages List */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-terra-green">
                    Pacotes e Roteiros Cadastrados ({packages.length})
                  </h3>
                </div>

                {packages.length === 0 ? (
                  <div className="bg-white rounded-3xl p-10 text-center border border-gray-200 text-gray-500 text-sm">
                    Nenhum pacote cadastrado. Use o formulário ao lado para criar o primeiro pacote.
                  </div>
                ) : (
                  packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className={`bg-white rounded-3xl border shadow-sm p-6 space-y-4 transition-all ${
                        pkg.ativo ? 'border-gray-200' : 'border-gray-200 opacity-65 bg-gray-50'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <h4 className="text-lg font-bold text-terra-green">{pkg.nome}</h4>
                            <span
                              className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                                pkg.ativo
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-gray-200 text-gray-600'
                              }`}
                            >
                              {pkg.ativo ? 'Visível para clientes' : 'Oculto'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleTogglePackageActive(pkg.id)}
                            className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
                          >
                            {pkg.ativo ? 'Ocultar' : 'Ativar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStartEditPackage(pkg)}
                            className="px-3 py-1.5 rounded-xl bg-terra-green/10 text-terra-green hover:bg-terra-green/20 text-xs font-bold flex items-center gap-1"
                          >
                            <Edit3 size={13} /> Editar
                          </button>
                          {confirmDeletePkgId === pkg.id ? (
                            <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 px-2.5 py-1 rounded-xl">
                              <button
                                type="button"
                                onClick={() => handleDeletePackage(pkg.id)}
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
                              onClick={() => setConfirmDeletePkgId(pkg.id)}
                              className="p-1.5 rounded-xl text-red-500 hover:bg-red-50"
                              aria-label="Excluir pacote"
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
                          <p className="text-gray-700 leading-relaxed">{pkg.descricaoRoteiro}</p>
                        </div>
                        <div className="bg-amber-50/60 p-3.5 rounded-2xl border border-amber-100">
                          <p className="font-bold uppercase text-amber-800 mb-1 flex items-center gap-1">
                            <Utensils size={13} className="text-amber-600" /> Refeições
                          </p>
                          <p className="text-amber-900 leading-relaxed">{pkg.refeicoes}</p>
                        </div>
                      </div>

                      <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
                        <p className="text-[10px] font-bold uppercase text-gray-500 mb-2">
                          Valores Configurados (Unitário R$)
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                          {(
                            [
                              ['Alunos', pkg.valorAluno],
                              ['Professores', pkg.valorProfessor],
                              ['Monitores', pkg.valorMonitor],
                              ['Motoristas', pkg.valorMotorista],
                            ] as const
                          ).map(([label, val]) => (
                            <div key={label} className="bg-white rounded-xl p-2 border border-gray-100">
                              <p className="text-[10px] uppercase font-bold text-gray-400">
                                {label}
                              </p>
                              <p className="text-sm font-black text-terra-green">
                                {val > 0 ? `R$ ${val.toFixed(2)}` : 'R$ 0,00'}
                              </p>
                            </div>
                          ))}
                        </div>
                        {(pkg.cortesias || pkg.observacaoValor) && (
                          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
                            {pkg.cortesias && (
                              <span>
                                <strong>Cortesias:</strong> {pkg.cortesias}
                              </span>
                            )}
                            {pkg.observacaoValor && (
                              <span>
                                <strong>Obs.:</strong> {pkg.observacaoValor}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPanel;
