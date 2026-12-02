import { AvailabilityDay, BookingData, PackageOption } from '../types';

const BOOKINGS_KEY = 'terra_gigantes_bookings_v1';
const AVAILABILITY_KEY = 'terra_gigantes_availability_v1';
const PACKAGES_KEY = 'terra_gigantes_packages_v1';
const SYNC_CHANNEL_NAME = 'terra_gigantes_sync';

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
    ativo: true,
  },
];

export const DEFAULT_HORARIOS = [
  '08:30 às 12:00 (Meio Período Manhã)',
  '13:00 às 16:30 (Meio Período Tarde)',
  '08:30 às 16:30 (Período Integral)',
];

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

function buildInitialAvailability(): AvailabilityDay[] {
  const list: AvailabilityDay[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  // Seed next 10 weekdays (Tue-Fri) so clients have initial dates to pick until admin customizes
  let checked = 0;
  while (list.length < 10 && checked < 45) {
    cursor.setDate(cursor.getDate() + 1);
    checked++;
    const dow = cursor.getDay();
    if (dow >= 2 && dow <= 5) {
      list.push({
        date: formatDateBR(cursor),
        enabled: true,
        horarios: [...DEFAULT_HORARIOS],
      });
    }
  }
  return list;
}

function notifySync(): void {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      ch.postMessage({ updatedAt: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore if BroadcastChannel unavailable
  }
  window.dispatchEvent(new CustomEvent('terra-storage-updated'));
}

export function subscribeStorageUpdates(callback: () => void): () => void {
  const handleCustom = () => callback();
  const handleStorage = (e: StorageEvent) => {
    if (
      e.key === BOOKINGS_KEY ||
      e.key === AVAILABILITY_KEY ||
      e.key === PACKAGES_KEY
    ) {
      callback();
    }
  };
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
  const record: BookingData = {
    ...booking,
    id: booking.id || `VG-${Date.now().toString(36).toUpperCase()}`,
    createdAt: booking.createdAt || new Date().toISOString(),
    status: booking.status || 'Pendente',
  };
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify([record, ...list]));
  notifySync();
  return record;
}

export function updateBookingRecord(updated: BookingData): void {
  const list = loadBookings();
  const next = list.map((b) => (b.id === updated.id ? updated : b));
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
  notifySync();
}

export function deleteBookingRecord(id: string): void {
  const list = loadBookings();
  const next = list.filter((b) => b.id !== id);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
  notifySync();
}

export function loadAvailability(): AvailabilityDay[] {
  try {
    const raw = localStorage.getItem(AVAILABILITY_KEY);
    if (!raw) {
      const seeded = buildInitialAvailability();
      localStorage.setItem(AVAILABILITY_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAvailability(days: AvailabilityDay[]): void {
  const sorted = [...days].sort((a, b) => compareDatesBR(a.date, b.date));
  localStorage.setItem(AVAILABILITY_KEY, JSON.stringify(sorted));
  notifySync();
}

export function getDayAvailability(
  ddmmyyyy: string,
  days: AvailabilityDay[]
): AvailabilityDay | undefined {
  return days.find((d) => d.date === ddmmyyyy && d.enabled && d.horarios.length > 0);
}

export function loadPackages(): PackageOption[] {
  try {
    const raw = localStorage.getItem(PACKAGES_KEY);
    if (!raw) {
      localStorage.setItem(PACKAGES_KEY, JSON.stringify(DEFAULT_PACKAGES));
      return DEFAULT_PACKAGES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return DEFAULT_PACKAGES;
  }
}

export function savePackages(packages: PackageOption[]): void {
  localStorage.setItem(PACKAGES_KEY, JSON.stringify(packages));
  notifySync();
}

