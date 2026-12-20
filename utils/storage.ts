import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  db,
  ensureAnonymousUser,
  ensureAnonymousUserWithStatus,
  formatFirebaseError,
} from '../firebase';
import {
  AdminSettings,
  AgencyAccess,
  AgencyRequest,
  AvailabilityCategory,
  AvailabilityDay,
  BookingData,
  DateOccupancy,
  FinanceTransaction,
  InventoryItem,
  PackageOption,
  SitePageContent,
} from '../types';

const BOOKINGS_KEY = 'terra_gigantes_bookings_v1';
const AVAILABILITY_PREFIX = 'terra_gigantes_availability_v2_';
const LEGACY_AVAILABILITY_KEY = 'terra_gigantes_availability_v1';
const PACKAGES_KEY = 'terra_gigantes_packages_v1';
const AGENCY_PACKAGES_KEY = 'terra_gigantes_agency_packages_v1';
const AGENCIES_KEY = 'terra_gigantes_agencies_v1';
const AGENCY_REQUESTS_KEY = 'terra_gigantes_agency_requests_v1';
const ADMIN_SETTINGS_KEY = 'terra_gigantes_admin_settings_v1';
const PAGE_CONTENT_PREFIX = 'terra_gigantes_page_v1_';
const FINANCE_KEY = 'terra_gigantes_finance_v1';
const INVENTORY_KEY = 'terra_gigantes_inventory_v1';
const OCCUPANCY_KEY = 'terra_gigantes_occupancy_v1';
const SYNC_CHANNEL_NAME = 'terra_gigantes_sync';

export const MAX_PEDAGOGICO_DAILY_CAPACITY = 140;

// Firestore rejects any document write containing `undefined` field values.
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        clean[key] = stripUndefined(val);
      }
    }
    return clean as T;
  }
  return value;
}

export const DEFAULT_HORARIOS = [
  '08:30 às 12:00 (Meio Período Manhã)',
  '13:00 às 16:30 (Meio Período Tarde)',
  '08:30 às 16:30 (Período Integral)',
];

export const DEFAULT_EVENTOS_HORARIOS = ['10:00 às 16:00 (Sábado)'];
export const DEFAULT_CAFE_HORARIOS = ['08:30 às 12:30 (Domingo)'];

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  adminWhatsappAgencias: '11993608808',
};

export const DEFAULT_PACKAGES: PackageOption[] = [
  {
    id: 'pkg-fund-meio',
    nome: 'Fundamental - Meio Período',
    descricaoRoteiro:
      'Roda do conhecimento, visita à produção e estufas, alimentação dos animais na minifazendinha, minhocário, painel de fotos e lojinha.',
    refeicoes: 'Café da manhã OU Lanche da tarde (conforme turno escolhido).',
    valorAluno: 0,
    valorProfessor: 0,
    valorMonitor: 0,
    valorMotorista: 0,
    cortesias: '1 cortesia a cada 15 pagantes',
    observacaoValor: 'Mínimo de 30/40 pagantes. Edite os valores no Painel Administrativo.',
    publicoAlvo: 'escola',
    ativo: true,
  },
  {
    id: 'pkg-fund-integral',
    nome: 'Fundamental - Integral',
    descricaoRoteiro:
      'Todas as atividades do meio período + Cozinha da Turminha Saudável, Teatro do Professor Abobrinha, Labirinto, Passeio de Trator e Mini Tirolesa.',
    refeicoes: 'Café da manhã, Almoço completo com sorvete e Lanche da tarde.',
    valorAluno: 0,
    valorProfessor: 0,
    valorMonitor: 0,
    valorMotorista: 0,
    cortesias: '1 cortesia a cada 15 pagantes',
    observacaoValor: 'Horário integral das 08:30 às 16:30. Edite os valores no Painel Administrativo.',
    publicoAlvo: 'escola',
    ativo: true,
  },
  {
    id: 'pkg-inf-meio',
    nome: 'Infantil - Meio Período',
    descricaoRoteiro:
      'Turma do Reipolho: vivência lúdica com a natureza, minifazendinha interativa, horta, estufas e atividades sensoriais adaptadas para Educação Infantil.',
    refeicoes: 'Café da manhã OU Lanche da tarde (conforme turno escolhido).',
    valorAluno: 0,
    valorProfessor: 0,
    valorMonitor: 0,
    valorMotorista: 0,
    cortesias: '1 cortesia a cada 15 pagantes',
    observacaoValor: 'Monitoria dedicada (1 monitor para cada 20 crianças).',
    publicoAlvo: 'escola',
    ativo: true,
  },
  {
    id: 'pkg-inf-integral',
    nome: 'Infantil - Integral',
    descricaoRoteiro:
      'Turma do Reipolho completo: vivência na natureza, minifazendinha, Cozinha da Turminha Saudável, Teatro do Professor Abobrinha e Passeio de Trator.',
    refeicoes: 'Café da manhã, Almoço completo com sorvete e Lanche da tarde.',
    valorAluno: 0,
    valorProfessor: 0,
    valorMonitor: 0,
    valorMotorista: 0,
    cortesias: '1 cortesia a cada 15 pagantes',
    observacaoValor: 'Horário integral das 08:30 às 16:30.',
    publicoAlvo: 'escola',
    ativo: true,
  },
];

export const DEFAULT_SITE_CONTENT: Record<'eventos' | 'cafe_colonial', SitePageContent> = {
  eventos: {
    id: 'eventos',
    titulo: 'Eventos na Terra de Gigantes',
    subtitulo: 'Aniversários, casamentos e confraternizações em contato com a natureza',
    descricao:
      'Comemore momentos inesquecíveis na Fazenda Ituaú! Nossas reservas para eventos particulares acontecem exclusivamente aos sábados, com ampla área verde, estufas, minifazendinha e estrutura acolhedora para receber famílias, crianças e empresas.',
    destaques: [
      'Reservas exclusivas somente aos sábados',
      'Ideal para aniversários, casamentos e confraternizações',
      'Contato direto com a natureza, animais e áreas ao ar livre',
      'Estacionamento gratuito no local',
    ],
    horariosInfo: 'Sábados | Horário e duração combinados conforme o evento',
    valoresInfo:
      'Orçamento personalizado conforme o tipo de evento, duração e número de convidados (adultos e crianças).',
    whatsappReserva: '(11) 99360-8808',
    imagens: [
      'https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/capa%20terra%20de%20gigantes.jpg',
      'https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/pedagogico%20terra%20de%20gigantess.jpg',
    ],
    videos: [],
  },
  cafe_colonial: {
    id: 'cafe_colonial',
    titulo: 'Café Colonial na Terra de Gigantes',
    subtitulo: 'Sabores afetivos, bons momentos em família e o clima de interior que abraça.',
    descricao:
      'Aos domingos, a Fazenda Ituaú abre suas portas para um delicioso Café Colonial em meio ao verde! Um programa perfeito para famílias com buffet à vontade, música ao vivo e atividades acompanhadas por monitores para a criançada.',
    destaques: [
      'Buffet de café da manhã à vontade',
      'Música ao vivo em ambiente acolhedor',
      'Atividades para crianças com monitores',
      'Mini fazendinha, estufas, labirinto e mini tirolesa',
      'Estacionamento gratuito — Salto, interior de SP',
    ],
    horariosInfo: 'Domingos | 08h30 às 12h30 — Somente com reserva antecipada',
    valoresInfo:
      'Adultos e crianças acima de 10 anos: R$ 64,90 | Crianças de 5 a 9 anos: R$ 54,90 | Até 4 anos: Cortesia. Pagamento no dia: Crédito, Débito, PIX ou Dinheiro.',
    whatsappReserva: '(11) 96641-2723',
    imagens: [
      'https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/cafe%20da%20manha%20-%20terra%20de%20gigantes.jpg',
      'https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/lanche%20da%20tarde%20-%20terra%20de%20gigantes.jpg',
    ],
    videos: [],
  },
};

export function normalizeDigits(raw: string): string {
  return (raw || '').replace(/\D/g, '');
}

export function buildWhatsAppUrl(rawPhone: string, message: string): string {
  let digits = normalizeDigits(rawPhone);
  if (!digits) digits = '5511993608808';
  if (digits.length === 10 || digits.length === 11) {
    digits = `55${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatDateBR(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function parseDateBR(str: string): Date | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(str.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]) - 1;
  const year = Number(match[3]);
  const d = new Date(year, month, day);
  if (
    d.getFullYear() !== year ||
    d.getMonth() !== month ||
    d.getDate() !== day
  ) {
    return null;
  }
  return d;
}

export function compareDatesBR(a: string, b: string): number {
  const da = parseDateBR(a);
  const db = parseDateBR(b);
  if (!da || !db) return a.localeCompare(b);
  return da.getTime() - db.getTime();
}

export function dateBRToKey(ddmmyyyy: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((ddmmyyyy || '').trim());
  if (!match) return '';
  return `${match[3]}-${match[2]}-${match[1]}`;
}

export function isAllowedWeekday(dateObj: Date, category?: AvailabilityCategory): boolean {
  const dow = dateObj.getDay();
  if (category === 'eventos') return dow === 6; // Sábado
  if (category === 'cafe_colonial') return dow === 0; // Domingo
  return dow >= 1 && dow <= 5; // Segunda a Sexta (Turismo Pedagógico)
}

export function getDefaultHorariosForCategory(category: AvailabilityCategory): string[] {
  if (category === 'eventos') return DEFAULT_EVENTOS_HORARIOS;
  if (category === 'cafe_colonial') return DEFAULT_CAFE_HORARIOS;
  return DEFAULT_HORARIOS;
}

export function getPedagogicoCountFromBooking(b: Partial<BookingData>): number {
  const cat =
    b.bookingCategory ||
    (b.agenciaOuDireto === 'Agência' ? 'pedagogico_agencia' : 'pedagogico_escola');
  if (cat !== 'pedagogico_escola' && cat !== 'pedagogico_agencia') return 0;
  if (b.status === 'Cancelado') return 0;
  const n = b.numPrevistos;
  if (!n) return 0;
  return (Number(n.alunos) || 0) + (Number(n.professores) || 0) + (Number(n.monitores) || 0);
}

export function loadOccupancyMap(): Record<string, DateOccupancy> {
  try {
    const raw = localStorage.getItem(OCCUPANCY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, DateOccupancy>) : {};
  } catch {
    return {};
  }
}

export function getDateOccupancy(
  ddmmyyyy: string,
  occupancyMap?: Record<string, DateOccupancy>
): DateOccupancy | undefined {
  const key = dateBRToKey(ddmmyyyy);
  if (!key) return undefined;
  const map = occupancyMap || loadOccupancyMap();
  return map[key];
}

function buildOccupancyFromBookings(bookings: BookingData[]): Record<string, DateOccupancy> {
  const map: Record<string, DateOccupancy> = {};
  const now = new Date().toISOString();

  bookings.forEach((b) => {
    if (!b.dataAgendamento || b.status === 'Cancelado') return;
    const key = dateBRToKey(b.dataAgendamento);
    if (!key) return;
    if (!map[key]) {
      map[key] = {
        date: b.dataAgendamento,
        pedagogicoCount: 0,
        eventosBooked: false,
        eventosHorarios: [],
        cafeBookedCount: 0,
        updatedAt: now,
      };
    }
    const cat =
      b.bookingCategory ||
      (b.agenciaOuDireto === 'Agência' ? 'pedagogico_agencia' : 'pedagogico_escola');
    if (cat === 'pedagogico_escola' || cat === 'pedagogico_agencia') {
      map[key].pedagogicoCount += getPedagogicoCountFromBooking(b);
    } else if (cat === 'eventos') {
      map[key].eventosBooked = true;
      if (b.horario && !map[key].eventosHorarios.includes(b.horario)) {
        map[key].eventosHorarios.push(b.horario);
      }
    } else if (cat === 'cafe_colonial') {
      map[key].cafeBookedCount += 1;
    }
  });

  return map;
}

export function recomputeAndSyncAllOccupancy(bookings: BookingData[]): void {
  const prevMap = loadOccupancyMap();
  const nextMap = buildOccupancyFromBookings(bookings);
  localStorage.setItem(OCCUPANCY_KEY, JSON.stringify(nextMap));
  notifySync();

  void ensureAnonymousUser().then(() => {
    Object.entries(nextMap).forEach(([key, occ]) => {
      setDoc(doc(db, 'date_occupancy', key), stripUndefined(occ)).catch((err) => {
        console.warn('Firestore sync occupancy error:', err);
      });
    });
    // Zero out dates that no longer have active bookings
    Object.keys(prevMap).forEach((oldKey) => {
      if (!nextMap[oldKey]) {
        const emptyOcc: DateOccupancy = {
          date: prevMap[oldKey].date,
          pedagogicoCount: 0,
          eventosBooked: false,
          eventosHorarios: [],
          cafeBookedCount: 0,
          updatedAt: new Date().toISOString(),
        };
        setDoc(doc(db, 'date_occupancy', oldKey), stripUndefined(emptyOcc)).catch(() => undefined);
      }
    });
  });
}

function applyBookingToOccupancy(record: BookingData): void {
  if (!record.dataAgendamento || record.status === 'Cancelado') return;
  const key = dateBRToKey(record.dataAgendamento);
  if (!key) return;

  const map = loadOccupancyMap();
  const current: DateOccupancy = map[key] || {
    date: record.dataAgendamento,
    pedagogicoCount: 0,
    eventosBooked: false,
    eventosHorarios: [],
    cafeBookedCount: 0,
    updatedAt: new Date().toISOString(),
  };

  const cat =
    record.bookingCategory ||
    (record.agenciaOuDireto === 'Agência' ? 'pedagogico_agencia' : 'pedagogico_escola');

  const updated: DateOccupancy = {
    ...current,
    pedagogicoCount:
      cat === 'pedagogico_escola' || cat === 'pedagogico_agencia'
        ? current.pedagogicoCount + getPedagogicoCountFromBooking(record)
        : current.pedagogicoCount,
    eventosBooked: cat === 'eventos' ? true : current.eventosBooked,
    eventosHorarios:
      cat === 'eventos' && record.horario && !current.eventosHorarios.includes(record.horario)
        ? [...current.eventosHorarios, record.horario]
        : current.eventosHorarios,
    cafeBookedCount:
      cat === 'cafe_colonial' ? current.cafeBookedCount + 1 : current.cafeBookedCount,
    updatedAt: new Date().toISOString(),
  };

  map[key] = updated;
  localStorage.setItem(OCCUPANCY_KEY, JSON.stringify(map));
  notifySync();

  void ensureAnonymousUser().then(() => {
    setDoc(doc(db, 'date_occupancy', key), updated, { merge: true }).catch((err) => {
      console.warn('Firestore update date_occupancy error:', err);
    });
  });
}

function notifySync(): void {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      ch.postMessage({ updatedAt: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore
  }
  window.dispatchEvent(new CustomEvent('terra-storage-updated'));
}

export function subscribeStorageUpdates(callback: () => void): () => void {
  const handleCustom = () => callback();
  const handleStorage = () => callback();
  window.addEventListener('terra-storage-updated', handleCustom);
  window.addEventListener('storage', handleStorage);

  let ch: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      ch.onmessage = () => callback();
    }
  } catch {
    ch = null;
  }

  return () => {
    window.removeEventListener('terra-storage-updated', handleCustom);
    window.removeEventListener('storage', handleStorage);
    ch?.close();
  };
}

// ==========================================
// ADMIN SETTINGS (WHATSAPP AGÊNCIAS)
// ==========================================
export function loadAdminSettings(): AdminSettings {
  try {
    const raw = localStorage.getItem(ADMIN_SETTINGS_KEY);
    if (!raw) return DEFAULT_ADMIN_SETTINGS;
    return { ...DEFAULT_ADMIN_SETTINGS, ...(JSON.parse(raw) as Partial<AdminSettings>) };
  } catch {
    return DEFAULT_ADMIN_SETTINGS;
  }
}

export function saveAdminSettings(settings: AdminSettings): void {
  localStorage.setItem(ADMIN_SETTINGS_KEY, JSON.stringify(settings));
  notifySync();

  void ensureAnonymousUser().then(() => {
    setDoc(doc(db, 'site_config', 'settings'), stripUndefined(settings), { merge: true }).catch((err) => {
      console.warn('Firestore saveAdminSettings error:', err);
    });
  });
}

// ==========================================
// BOOKINGS
// ==========================================
export function loadBookings(): BookingData[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNewBooking(booking: BookingData): BookingData {
  const list = loadBookings();
  const id = booking.id || `VG-${Date.now().toString(36).toUpperCase()}`;
  const record: BookingData = {
    ...booking,
    id,
    createdAt: booking.createdAt || new Date().toISOString(),
    status: booking.status || 'Pendente',
    bookingCategory:
      booking.bookingCategory ||
      (booking.agenciaOuDireto === 'Direto'
        ? 'pedagogico_escola'
        : 'pedagogico_agencia'),
    ownerUid: booking.ownerUid || auth.currentUser?.uid || 'anon',
  };
  const updatedList = [record, ...list];
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(updatedList));
  applyBookingToOccupancy(record);
  notifySync();

  void ensureAnonymousUser().then((user) => {
    const payload = stripUndefined<BookingData>({
      ...record,
      ownerUid: user?.uid || record.ownerUid || 'anon',
    });
    setDoc(doc(db, 'bookings', id), payload).catch((err) => {
      console.error('Firestore saveNewBooking error:', err);
    });
  });

  return record;
}

export async function saveNewBookingAsync(
  booking: BookingData
): Promise<{ ok: boolean; record?: BookingData; error?: string }> {
  const { user, error: authError } = await ensureAnonymousUserWithStatus();
  if (!user) {
    return {
      ok: false,
      error: authError || 'Não foi possível autenticar no Firebase para enviar o pré-agendamento.',
    };
  }

  const id = booking.id || `VG-${Date.now().toString(36).toUpperCase()}`;
  const record: BookingData = stripUndefined<BookingData>({
    ...booking,
    id,
    createdAt: booking.createdAt || new Date().toISOString(),
    status: booking.status || 'Pendente',
    bookingCategory:
      booking.bookingCategory ||
      (booking.agenciaOuDireto === 'Direto'
        ? 'pedagogico_escola'
        : 'pedagogico_agencia'),
    ownerUid: user.uid,
  });

  try {
    await setDoc(doc(db, 'bookings', id), record);
  } catch (err) {
    console.error('Firestore saveNewBookingAsync error:', err);
    return { ok: false, error: formatFirebaseError(err) };
  }

  const list = loadBookings();
  const updatedList = [record, ...list.filter((b) => b.id !== id)];
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(updatedList));
  applyBookingToOccupancy(record);
  notifySync();

  return { ok: true, record };
}

export function updateBookingRecord(updated: BookingData): void {
  const list = loadBookings();
  const next = list.map((b) => (b.id === updated.id ? updated : b));
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
  recomputeAndSyncAllOccupancy(next);
  notifySync();

  if (updated.id) {
    void ensureAnonymousUser().then(() => {
      setDoc(doc(db, 'bookings', updated.id!), stripUndefined(updated), { merge: true }).catch((err) => {
        console.error('Firestore updateBookingRecord error:', err);
      });
    });
  }
}

export function deleteBookingRecord(id: string): void {
  const list = loadBookings();
  const next = list.filter((b) => b.id !== id);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
  recomputeAndSyncAllOccupancy(next);
  notifySync();

  void ensureAnonymousUser().then(() => {
    deleteDoc(doc(db, 'bookings', id)).catch((err) => {
      console.warn('Firestore deleteBookingRecord error:', err);
    });
  });
}

// ==========================================
// AVAILABILITY BY CATEGORY
// ==========================================
export function loadAvailability(category: AvailabilityCategory = 'pedagogico'): AvailabilityDay[] {
  try {
    const key = `${AVAILABILITY_PREFIX}${category}`;
    let raw = localStorage.getItem(key);
    if (!raw && category === 'pedagogico') {
      const legacy = localStorage.getItem(LEGACY_AVAILABILITY_KEY);
      if (legacy) {
        localStorage.setItem(key, legacy);
        raw = legacy;
      }
    }
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAvailability(
  days: AvailabilityDay[],
  category: AvailabilityCategory = 'pedagogico'
): void {
  const sorted = [...days].sort((a, b) => compareDatesBR(a.date, b.date));
  localStorage.setItem(`${AVAILABILITY_PREFIX}${category}`, JSON.stringify(sorted));
  notifySync();

  void ensureAnonymousUser().then(() => {
    setDoc(doc(db, 'availability', category), {
      category,
      days: sorted,
      updatedAt: new Date().toISOString(),
    }).catch((err) => {
      console.warn('Firestore saveAvailability error:', err);
    });
  });
}

export function getDayAvailability(
  ddmmyyyy: string,
  days: AvailabilityDay[],
  category: AvailabilityCategory = 'pedagogico',
  occupancyMap?: Record<string, DateOccupancy>
): AvailabilityDay | undefined {
  const parsed = parseDateBR(ddmmyyyy);
  if (!parsed) return undefined;

  // Enforce weekday rules: Pedagógico (Seg–Sex), Eventos (Sáb), Café Colonial (Dom)
  if (!isAllowedWeekday(parsed, category)) return undefined;

  // Default-open policy: unless explicitly blocked by admin, date is available
  const override = days.find((d) => d.date === ddmmyyyy);
  if (override && (!override.enabled || override.horarios.length === 0)) {
    return undefined;
  }

  let baseHorarios =
    override && override.enabled && override.horarios.length > 0
      ? [...override.horarios]
      : [...getDefaultHorariosForCategory(category)];

  // Check occupancy (reserved slots for Eventos / daily capacity for Pedagógico)
  const occ = getDateOccupancy(ddmmyyyy, occupancyMap);
  if (occ) {
    if (category === 'pedagogico' && occ.pedagogicoCount >= MAX_PEDAGOGICO_DAILY_CAPACITY) {
      return undefined;
    }
    if (category === 'eventos') {
      if (occ.eventosHorarios && occ.eventosHorarios.length > 0) {
        baseHorarios = baseHorarios.filter((h) => !occ.eventosHorarios.includes(h));
        if (baseHorarios.length === 0) return undefined;
      } else if (occ.eventosBooked) {
        return undefined;
      }
    }
  }

  if (baseHorarios.length === 0) return undefined;
  return {
    date: ddmmyyyy,
    enabled: true,
    horarios: baseHorarios,
  };
}

// ==========================================
// PACKAGES (ESCOLA & AGÊNCIA SEPARADOS)
// ==========================================
export function loadPackages(): PackageOption[] {
  try {
    const raw = localStorage.getItem(PACKAGES_KEY);
    const agencyRaw = localStorage.getItem(AGENCY_PACKAGES_KEY);
    const publicList: PackageOption[] = raw ? JSON.parse(raw) : DEFAULT_PACKAGES;
    if (!raw) {
      localStorage.setItem(PACKAGES_KEY, JSON.stringify(DEFAULT_PACKAGES));
    }
    const agencyList: PackageOption[] = agencyRaw ? JSON.parse(agencyRaw) : [];
    const byId = new Map<string, PackageOption>();
    if (Array.isArray(publicList)) {
      publicList.forEach((p) => byId.set(p.id, { ...p, publicoAlvo: p.publicoAlvo || 'escola' }));
    }
    if (Array.isArray(agencyList)) {
      agencyList.forEach((p) => byId.set(p.id, { ...p, publicoAlvo: 'agencia' }));
    }
    return Array.from(byId.values());
  } catch {
    return DEFAULT_PACKAGES;
  }
}

export function loadPublicSchoolPackages(): PackageOption[] {
  return loadPackages().filter(
    (p) => p.ativo && (p.publicoAlvo || 'escola') !== 'agencia'
  );
}

export async function fetchAgencyPackagesAfterUnlock(): Promise<PackageOption[]> {
  try {
    await ensureAnonymousUser();
    const snap = await getDocs(collection(db, 'agency_packages'));
    const fetched: PackageOption[] = snap.docs.map((d) => ({
      ...(d.data() as PackageOption),
      publicoAlvo: 'agencia',
    }));
    if (fetched.length > 0) {
      localStorage.setItem(AGENCY_PACKAGES_KEY, JSON.stringify(fetched));
      notifySync();
    }
    const localAll = loadPackages();
    return localAll.filter(
      (p) => p.ativo && (p.publicoAlvo === 'agencia' || p.publicoAlvo === 'ambos')
    );
  } catch (err) {
    console.warn('Firestore fetchAgencyPackagesAfterUnlock error:', err);
    return loadPackages().filter(
      (p) => p.ativo && (p.publicoAlvo === 'agencia' || p.publicoAlvo === 'ambos')
    );
  }
}

export function savePackages(packages: PackageOption[]): void {
  const prevAll = loadPackages();
  const prevPublicIds = new Set(
    prevAll.filter((p) => (p.publicoAlvo || 'escola') !== 'agencia').map((p) => p.id)
  );
  const prevAgencyIds = new Set(
    prevAll.filter((p) => p.publicoAlvo === 'agencia').map((p) => p.id)
  );

  const nextPublic = packages.filter((p) => (p.publicoAlvo || 'escola') !== 'agencia');
  const nextAgency = packages.filter((p) => p.publicoAlvo === 'agencia');

  const nextPublicIds = new Set(nextPublic.map((p) => p.id));
  const nextAgencyIds = new Set(nextAgency.map((p) => p.id));

  localStorage.setItem(PACKAGES_KEY, JSON.stringify(nextPublic));
  localStorage.setItem(AGENCY_PACKAGES_KEY, JSON.stringify(nextAgency));
  notifySync();

  void ensureAnonymousUser().then(() => {
    nextPublic.forEach((pkg) => {
      setDoc(doc(db, 'packages', pkg.id), stripUndefined(pkg)).catch((err) => {
        console.warn('Firestore savePackage error:', err);
      });
    });
    nextAgency.forEach((pkg) => {
      setDoc(doc(db, 'agency_packages', pkg.id), stripUndefined(pkg)).catch((err) => {
        console.warn('Firestore saveAgencyPackage error:', err);
      });
    });
    prevPublicIds.forEach((oldId) => {
      if (!nextPublicIds.has(oldId)) {
        deleteDoc(doc(db, 'packages', oldId)).catch(() => undefined);
      }
    });
    prevAgencyIds.forEach((oldId) => {
      if (!nextAgencyIds.has(oldId)) {
        deleteDoc(doc(db, 'agency_packages', oldId)).catch(() => undefined);
      }
    });
    // Also clean if a package moved from public <-> agency
    nextAgencyIds.forEach((id) => {
      if (prevPublicIds.has(id)) {
        deleteDoc(doc(db, 'packages', id)).catch(() => undefined);
      }
    });
    nextPublicIds.forEach((id) => {
      if (prevAgencyIds.has(id)) {
        deleteDoc(doc(db, 'agency_packages', id)).catch(() => undefined);
      }
    });
  });
}

// ==========================================
// AGÊNCIAS & CÓDIGOS ÚNICOS DE ACESSO
// ==========================================
export function generateUniqueAgencyCode(nomeAgencia: string, telefone: string): string {
  const cleanName = (nomeAgencia || 'AG')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 3)
    .padEnd(2, 'X');
  const phoneTail = normalizeDigits(telefone).slice(-4) || String(Math.floor(1000 + Math.random() * 9000));
  const rand = Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 2) || '9A';
  return `AG-${cleanName}${rand}-${phoneTail}`;
}

export function loadAgencies(): AgencyAccess[] {
  try {
    const raw = localStorage.getItem(AGENCIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAgencyAccess(agency: AgencyAccess): void {
  const list = loadAgencies();
  const prev = list.find((a) => a.id === agency.id);
  const normalizedCode = agency.codigo.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const cleanAgency: AgencyAccess = {
    ...agency,
    codigo: normalizedCode,
    updatedAt: new Date().toISOString(),
  };

  const exists = Boolean(prev);
  const next = exists
    ? list.map((a) => (a.id === cleanAgency.id ? cleanAgency : a))
    : [cleanAgency, ...list];

  localStorage.setItem(AGENCIES_KEY, JSON.stringify(next));
  notifySync();

  void ensureAnonymousUser().then(() => {
    setDoc(doc(db, 'agency_access', cleanAgency.id), stripUndefined(cleanAgency)).catch((err) => {
      console.warn('Firestore saveAgencyAccess error:', err);
    });
    if (prev && prev.codigo && prev.codigo !== cleanAgency.codigo) {
      deleteDoc(doc(db, 'agency_codes', prev.codigo)).catch(() => undefined);
    }
    if (cleanAgency.codigo) {
      setDoc(doc(db, 'agency_codes', cleanAgency.codigo), {
        id: cleanAgency.id,
        nomeAgencia: cleanAgency.nomeAgencia,
        responsavel: cleanAgency.responsavel,
        telefone: cleanAgency.telefone,
        email: cleanAgency.email,
        codigo: cleanAgency.codigo,
        ativo: cleanAgency.ativo,
      }).catch((err) => {
        console.warn('Firestore saveAgencyCode error:', err);
      });
    }
  });
}

export function deleteAgencyAccess(agency: AgencyAccess): void {
  const next = loadAgencies().filter((a) => a.id !== agency.id);
  localStorage.setItem(AGENCIES_KEY, JSON.stringify(next));
  notifySync();

  void ensureAnonymousUser().then(() => {
    deleteDoc(doc(db, 'agency_access', agency.id)).catch(() => undefined);
    if (agency.codigo) {
      deleteDoc(doc(db, 'agency_codes', agency.codigo)).catch(() => undefined);
    }
  });
}

export function loadAgencyRequests(): AgencyRequest[] {
  try {
    const raw = localStorage.getItem(AGENCY_REQUESTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function submitAgencyFirstAccess(
  data: Omit<AgencyRequest, 'id' | 'status' | 'createdAt'>
): AgencyRequest {
  const req: AgencyRequest = {
    id: `AGR-${Date.now().toString(36).toUpperCase()}`,
    nomeAgencia: data.nomeAgencia.trim(),
    responsavel: data.responsavel.trim(),
    telefone: data.telefone.trim(),
    email: data.email.trim(),
    status: 'Pendente',
    createdAt: new Date().toISOString(),
  };
  const list = loadAgencyRequests();
  localStorage.setItem(AGENCY_REQUESTS_KEY, JSON.stringify([req, ...list]));
  notifySync();

  void ensureAnonymousUser().then(() => {
    setDoc(doc(db, 'agency_requests', req.id), stripUndefined(req)).catch((err) => {
      console.error('Firestore submitAgencyFirstAccess error:', err);
    });
  });

  return req;
}

export async function submitAgencyFirstAccessAsync(
  data: Omit<AgencyRequest, 'id' | 'status' | 'createdAt'>
): Promise<{ ok: boolean; request?: AgencyRequest; error?: string }> {
  const { user, error: authError } = await ensureAnonymousUserWithStatus();
  if (!user) {
    return {
      ok: false,
      error: authError || 'Não foi possível autenticar no Firebase para enviar a solicitação.',
    };
  }

  const req: AgencyRequest = stripUndefined<AgencyRequest>({
    id: `AGR-${Date.now().toString(36).toUpperCase()}`,
    nomeAgencia: data.nomeAgencia.trim(),
    responsavel: data.responsavel.trim(),
    telefone: data.telefone.trim(),
    email: data.email.trim(),
    status: 'Pendente',
    createdAt: new Date().toISOString(),
  });

  try {
    await setDoc(doc(db, 'agency_requests', req.id), req);
  } catch (err) {
    console.error('Firestore submitAgencyFirstAccessAsync error:', err);
    return { ok: false, error: formatFirebaseError(err) };
  }

  const list = loadAgencyRequests();
  localStorage.setItem(AGENCY_REQUESTS_KEY, JSON.stringify([req, ...list.filter((r) => r.id !== req.id)]));
  notifySync();

  return { ok: true, request: req };
}

export function updateAgencyRequestStatus(
  id: string,
  status: AgencyRequest['status']
): void {
  const list = loadAgencyRequests();
  const target = list.find((r) => r.id === id);
  if (!target) return;
  const updated: AgencyRequest = { ...target, status };
  localStorage.setItem(
    AGENCY_REQUESTS_KEY,
    JSON.stringify(list.map((r) => (r.id === id ? updated : r)))
  );
  notifySync();

  void ensureAnonymousUser().then(() => {
    setDoc(doc(db, 'agency_requests', id), stripUndefined(updated), { merge: true }).catch(() => undefined);
  });
}

export function deleteAgencyRequest(id: string): void {
  const next = loadAgencyRequests().filter((r) => r.id !== id);
  localStorage.setItem(AGENCY_REQUESTS_KEY, JSON.stringify(next));
  notifySync();

  void ensureAnonymousUser().then(() => {
    deleteDoc(doc(db, 'agency_requests', id)).catch(() => undefined);
  });
}

function contactMatchesAgency(
  contactInput: string,
  agencyEmail: string,
  agencyPhone: string
): boolean {
  const raw = contactInput.trim().toLowerCase();
  if (!raw) return false;
  if (agencyEmail && raw === agencyEmail.trim().toLowerCase()) return true;

  const inputDigits = normalizeDigits(contactInput);
  const storedDigits = normalizeDigits(agencyPhone);
  if (inputDigits.length >= 8 && storedDigits.length >= 8) {
    return (
      storedDigits.endsWith(inputDigits.slice(-8)) ||
      inputDigits.endsWith(storedDigits.slice(-8))
    );
  }
  return false;
}

export async function verifyAgencyCredentials(
  codeInput: string,
  contactInput: string
): Promise<{ ok: true; agency: AgencyAccess } | { ok: false; message: string }> {
  const normalizedCode = codeInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!normalizedCode || !contactInput.trim()) {
    return {
      ok: false,
      message: 'Informe o código de acesso e o e-mail ou telefone cadastrado.',
    };
  }

  // 1. Check Firestore exact code doc first
  try {
    await ensureAnonymousUser();
    const snap = await getDoc(doc(db, 'agency_codes', normalizedCode));
    if (snap.exists()) {
      const data = snap.data() as AgencyAccess;
      if (!data.ativo) {
        return {
          ok: false,
          message: 'Este código de agência está temporariamente bloqueado. Fale com a Fazenda.',
        };
      }
      if (!contactMatchesAgency(contactInput, data.email, data.telefone)) {
        return {
          ok: false,
          message: 'O e-mail ou telefone informado não confere com o cadastro deste código.',
        };
      }
      return { ok: true, agency: data };
    }
  } catch (err) {
    console.warn('Firestore verifyAgencyCredentials fallback:', err);
  }

  // 2. Fallback to local cache
  const localMatch = loadAgencies().find((a) => a.codigo.toUpperCase() === normalizedCode);
  if (!localMatch) {
    return {
      ok: false,
      message: 'Código de acesso não encontrado. Confira os dados ou clique em "Primeiro Acesso".',
    };
  }
  if (!localMatch.ativo) {
    return {
      ok: false,
      message: 'Este código de agência está bloqueado no momento. Fale com a Fazenda.',
    };
  }
  if (!contactMatchesAgency(contactInput, localMatch.email, localMatch.telefone)) {
    return {
      ok: false,
      message: 'O e-mail ou telefone informado não confere com o cadastro deste código.',
    };
  }
  return { ok: true, agency: localMatch };
}

// ==========================================
// EDITABLE SITE PAGES (EVENTOS & CAFÉ COLONIAL)
// ==========================================
export function loadSitePageContent(pageId: 'eventos' | 'cafe_colonial'): SitePageContent {
  try {
    const raw = localStorage.getItem(`${PAGE_CONTENT_PREFIX}${pageId}`);
    if (!raw) {
      const def = DEFAULT_SITE_CONTENT[pageId];
      localStorage.setItem(`${PAGE_CONTENT_PREFIX}${pageId}`, JSON.stringify(def));
      return def;
    }
    return JSON.parse(raw) as SitePageContent;
  } catch {
    return DEFAULT_SITE_CONTENT[pageId];
  }
}

export function saveSitePageContent(content: SitePageContent): void {
  localStorage.setItem(`${PAGE_CONTENT_PREFIX}${content.id}`, JSON.stringify(content));
  notifySync();

  void ensureAnonymousUser().then(() => {
    setDoc(doc(db, 'site_content', content.id), stripUndefined(content)).catch((err) => {
      console.warn('Firestore saveSitePageContent error:', err);
    });
  });
}

// ==========================================
// FINANCEIRO
// ==========================================
export function loadFinanceTransactions(): FinanceTransaction[] {
  try {
    const raw = localStorage.getItem(FINANCE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFinanceTransaction(tx: FinanceTransaction): void {
  const list = loadFinanceTransactions();
  const exists = list.some((t) => t.id === tx.id);
  const next = exists
    ? list.map((t) => (t.id === tx.id ? tx : t))
    : [tx, ...list];
  localStorage.setItem(FINANCE_KEY, JSON.stringify(next));
  notifySync();

  void ensureAnonymousUser().then(() => {
    setDoc(doc(db, 'finance_transactions', tx.id), stripUndefined(tx)).catch((err) => {
      console.warn('Firestore saveFinanceTransaction error:', err);
    });
  });
}

export function deleteFinanceTransaction(id: string): void {
  const next = loadFinanceTransactions().filter((t) => t.id !== id);
  localStorage.setItem(FINANCE_KEY, JSON.stringify(next));
  notifySync();

  void ensureAnonymousUser().then(() => {
    deleteDoc(doc(db, 'finance_transactions', id)).catch((err) => {
      console.warn('Firestore deleteFinanceTransaction error:', err);
    });
  });
}

// ==========================================
// CONTROLE DE ESTOQUE
// ==========================================
export function loadInventoryItems(): InventoryItem[] {
  try {
    const raw = localStorage.getItem(INVENTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInventoryItem(item: InventoryItem): void {
  const list = loadInventoryItems();
  const exists = list.some((i) => i.id === item.id);
  const next = exists
    ? list.map((i) => (i.id === item.id ? item : i))
    : [item, ...list];
  localStorage.setItem(INVENTORY_KEY, JSON.stringify(next));
  notifySync();

  void ensureAnonymousUser().then(() => {
    setDoc(doc(db, 'inventory_items', item.id), stripUndefined(item)).catch((err) => {
      console.warn('Firestore saveInventoryItem error:', err);
    });
  });
}

export function deleteInventoryItem(id: string): void {
  const next = loadInventoryItems().filter((i) => i.id !== id);
  localStorage.setItem(INVENTORY_KEY, JSON.stringify(next));
  notifySync();

  void ensureAnonymousUser().then(() => {
    deleteDoc(doc(db, 'inventory_items', id)).catch((err) => {
      console.warn('Firestore deleteInventoryItem error:', err);
    });
  });
}

// ==========================================
// REAL-TIME FIRESTORE SYNC MANAGER
// ==========================================
export function initCloudSync(options?: {
  adminMode?: boolean;
  onError?: (context: string, message: string) => void;
}): () => void {
  const unsubs: Unsubscribe[] = [];
  let cancelled = false;

  void ensureAnonymousUserWithStatus().then(({ user, error }) => {
    if (cancelled) return;
    if (!user) {
      const msg = error || 'Sessão anônima não iniciada no Firebase.';
      console.error('Firestore initCloudSync auth error:', msg);
      options?.onError?.('auth', msg);
      return;
    }

    const handleErr = (context: string) => (err: Error & { code?: string }) => {
      const msg = formatFirebaseError(err);
      console.error(`Firestore listener (${context}):`, err);
      options?.onError?.(context, msg);
    };

    // Global Site Settings (WhatsApp notifications, etc.)
    unsubs.push(
      onSnapshot(
        doc(db, 'site_config', 'settings'),
        (snap) => {
          if (snap.exists()) {
            localStorage.setItem(ADMIN_SETTINGS_KEY, JSON.stringify(snap.data()));
            notifySync();
          }
        },
        handleErr('site_config')
      )
    );

    // Public Site Content
    unsubs.push(
      onSnapshot(
        collection(db, 'site_content'),
        (snap) => {
          snap.forEach((d) => {
            const data = d.data() as SitePageContent;
            if (d.id === 'eventos' || d.id === 'cafe_colonial') {
              localStorage.setItem(`${PAGE_CONTENT_PREFIX}${d.id}`, JSON.stringify(data));
            }
          });
          notifySync();
        },
        handleErr('site_content')
      )
    );

    // Public Availability
    unsubs.push(
      onSnapshot(
        collection(db, 'availability'),
        (snap) => {
          snap.forEach((d) => {
            const data = d.data() as { days?: AvailabilityDay[] };
            if (Array.isArray(data?.days)) {
              localStorage.setItem(`${AVAILABILITY_PREFIX}${d.id}`, JSON.stringify(data.days));
            }
          });
          notifySync();
        },
        handleErr('availability')
      )
    );

    // Public Date Occupancy (numeric counts & booked event slots — no PII)
    unsubs.push(
      onSnapshot(
        collection(db, 'date_occupancy'),
        (snap) => {
          const map: Record<string, DateOccupancy> = {};
          snap.forEach((d) => {
            map[d.id] = d.data() as DateOccupancy;
          });
          localStorage.setItem(OCCUPANCY_KEY, JSON.stringify(map));
          notifySync();
        },
        handleErr('date_occupancy')
      )
    );

    // Public School Packages
    unsubs.push(
      onSnapshot(
        collection(db, 'packages'),
        (snap) => {
          if (!snap.empty) {
            const pkgs: PackageOption[] = snap.docs.map((d) => d.data() as PackageOption);
            localStorage.setItem(PACKAGES_KEY, JSON.stringify(pkgs));
            notifySync();
          }
        },
        handleErr('packages')
      )
    );

    if (options?.adminMode) {
      // Admin Agency Packages
      unsubs.push(
        onSnapshot(
          collection(db, 'agency_packages'),
          (snap) => {
            const pkgs: PackageOption[] = snap.docs.map((d) => ({
              ...(d.data() as PackageOption),
              publicoAlvo: 'agencia',
            }));
            localStorage.setItem(AGENCY_PACKAGES_KEY, JSON.stringify(pkgs));
            notifySync();
          },
          handleErr('agency_packages')
        )
      );

      // Admin Agencies
      unsubs.push(
        onSnapshot(
          collection(db, 'agency_access'),
          (snap) => {
            const list: AgencyAccess[] = snap.docs
              .map((d) => d.data() as AgencyAccess)
              .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
            localStorage.setItem(AGENCIES_KEY, JSON.stringify(list));
            notifySync();
          },
          handleErr('agency_access')
        )
      );

      // Admin Agency First-Access Requests
      unsubs.push(
        onSnapshot(
          collection(db, 'agency_requests'),
          (snap) => {
            const list: AgencyRequest[] = snap.docs
              .map((d) => d.data() as AgencyRequest)
              .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
            localStorage.setItem(AGENCY_REQUESTS_KEY, JSON.stringify(list));
            notifySync();
          },
          handleErr('agency_requests')
        )
      );

      // Admin Bookings
      unsubs.push(
        onSnapshot(
          collection(db, 'bookings'),
          (snap) => {
            const list: BookingData[] = snap.docs
              .map((d) => d.data() as BookingData)
              .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
            localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
            // Keep local occupancy synced from authoritative booking list
            const nextOcc = buildOccupancyFromBookings(list);
            localStorage.setItem(OCCUPANCY_KEY, JSON.stringify(nextOcc));
            notifySync();
          },
          handleErr('bookings')
        )
      );

      // Admin Finance
      unsubs.push(
        onSnapshot(
          collection(db, 'finance_transactions'),
          (snap) => {
            const list: FinanceTransaction[] = snap.docs
              .map((d) => d.data() as FinanceTransaction)
              .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
            localStorage.setItem(FINANCE_KEY, JSON.stringify(list));
            notifySync();
          },
          handleErr('finance_transactions')
        )
      );

      // Admin Inventory
      unsubs.push(
        onSnapshot(
          collection(db, 'inventory_items'),
          (snap) => {
            const list: InventoryItem[] = snap.docs
              .map((d) => d.data() as InventoryItem)
              .sort((a, b) => a.nome.localeCompare(b.nome));
            localStorage.setItem(INVENTORY_KEY, JSON.stringify(list));
            notifySync();
          },
          handleErr('inventory_items')
        )
      );
    }
  });

  return () => {
    cancelled = true;
    unsubs.forEach((u) => u());
  };
}
