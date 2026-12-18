import React, { useState, useEffect } from 'react';
import {
  Sprout,
  GraduationCap,
  PartyPopper,
  Coffee,
  CalendarCheck,
  Instagram,
  Facebook,
  Youtube,
  Menu as MenuIcon,
  X,
} from 'lucide-react';
import { AppTab, BookingCategory } from './types';
import Fazenda from './components/Fazenda';
import Programs from './components/Programs';
import EventsPage from './components/EventsPage';
import CafeColonialPage from './components/CafeColonialPage';
import BookingForm from './components/BookingForm';
import AdminPanel from './components/AdminPanel';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { initCloudSync } from './utils/storage';

const WhatsAppIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
  </svg>
);

const TikTokIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

const SOCIAL_LINKS = {
  whatsapp: 'https://wa.me/5511993608808',
  instagram: 'https://www.instagram.com/terradegigantes_oficial',
  facebook:
    'https://www.facebook.com/people/Fazenda-Itua%C3%BA-Terra-de-Gigantes/100064713575607/',
  youtube: 'https://www.youtube.com/channel/UCQuOABuegWoHXmaiQx6gm5g',
  tiktok: 'https://www.tiktok.com/@terradegigantes_oficial',
};

const isHashAdmin = () => {
  const hash = window.location.hash.toLowerCase();
  return hash === '#/admin' || hash.startsWith('#/admin/');
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.FAZENDA);
  const [bookingPreselect, setBookingPreselect] = useState<BookingCategory | null>(null);
  const [bookingFocus, setBookingFocus] = useState<'all' | 'pedagogico'>('all');
  const [bookingFormKey, setBookingFormKey] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(isHashAdmin);

  useEffect(() => {
    const handleHashChange = () => {
      setIsAdminRoute(isHashAdmin());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Initialize public real-time Firestore sync (dates, packages, Eventos/Café pages)
  useEffect(() => {
    if (isAdminRoute) return;
    return initCloudSync({ adminMode: false });
  }, [isAdminRoute]);

  const navigateToBooking = (
    preselect: BookingCategory | null,
    focus: 'all' | 'pedagogico' = 'all'
  ) => {
    setBookingPreselect(preselect);
    setBookingFocus(focus);
    setBookingFormKey((k) => k + 1);
    setActiveTab(AppTab.AGENDAMENTO);
  };

  const navItems = [
    { id: AppTab.FAZENDA, label: 'Fazenda', icon: <Sprout size={18} /> },
    { id: AppTab.TURISMO, label: 'Turismo Pedagógico', icon: <GraduationCap size={18} /> },
    { id: AppTab.EVENTOS, label: 'Eventos', icon: <PartyPopper size={18} /> },
    { id: AppTab.CAFE_COLONIAL, label: 'Café Colonial', icon: <Coffee size={18} /> },
    { id: AppTab.AGENDAMENTO, label: 'Pré-Agendamento', icon: <CalendarCheck size={18} /> },
  ];

  // Smooth scroll to top when tab changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setMobileMenuOpen(false);
  }, [activeTab, bookingFormKey]);

  if (isAdminRoute) {
    return (
      <AdminPanel
        onExitAdmin={() => {
          window.location.hash = '';
          setIsAdminRoute(false);
        }}
      />
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.FAZENDA:
        return <Fazenda onAgendeClick={() => navigateToBooking(null)} />;
      case AppTab.TURISMO:
        return <Programs onAgendeClick={() => navigateToBooking(null, 'pedagogico')} />;
      case AppTab.EVENTOS:
        return <EventsPage onAgendeClick={() => navigateToBooking('eventos')} />;
      case AppTab.CAFE_COLONIAL:
        return <CafeColonialPage onAgendeClick={() => navigateToBooking('cafe_colonial')} />;
      case AppTab.AGENDAMENTO:
        return (
          <BookingForm
            key={bookingFormKey}
            initialCategory={bookingPreselect}
            initialFocus={bookingFocus}
          />
        );
      default:
        return <Fazenda onAgendeClick={() => navigateToBooking(null)} />;
    }
  };

  const logoUrl =
    'https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/logo%20terra%20de%20gigantes.png';
  const developerLogoUrl = 'https://i.ibb.co/Xf0T4snH/patitour-2026-01-27-T112542-860.png';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header / Navigation */}
      <header className="sticky top-0 z-50 bg-terra-green shadow-md border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div
              className="flex-shrink-0 flex items-center cursor-pointer h-16 overflow-hidden"
              onClick={() => setActiveTab(AppTab.FAZENDA)}
            >
              <img
                src={logoUrl}
                alt="Terra de Gigantes"
                referrerPolicy="no-referrer"
                className="h-36 w-auto max-w-none brightness-0 invert -mt-1"
              />
            </div>

            {/* Desktop Menu */}
            <nav className="hidden md:flex space-x-6 lg:space-x-8 uppercase text-xs lg:text-sm font-semibold tracking-wide">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === AppTab.AGENDAMENTO) {
                      navigateToBooking(null);
                    } else {
                      setActiveTab(item.id);
                    }
                  }}
                  className={`flex items-center gap-2 pb-1 transition-all duration-300 border-b-2 whitespace-nowrap ${
                    activeTab === item.id
                      ? 'text-white border-terra-lime'
                      : 'text-white/80 border-transparent hover:text-white hover:border-terra-lime'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Social Icons & PWA Install */}
            <div className="hidden lg:flex items-center space-x-4">
              <PWAInstallButton />
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="text-white hover:text-terra-lime transition-colors"
              >
                <Facebook size={20} />
              </a>
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="text-white hover:text-terra-lime transition-colors"
              >
                <Instagram size={20} />
              </a>
              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp (11) 99360-8808"
                className="text-white hover:text-terra-lime transition-colors"
              >
                <WhatsAppIcon size={20} />
              </a>
            </div>

            {/* Mobile Controls: Schedule + Hamburger Menu */}
            <div className="md:hidden flex items-center gap-2">
              <button
                onClick={() => navigateToBooking(null)}
                className={`p-2 rounded-full shadow-lg transition-colors ${
                  activeTab === AppTab.AGENDAMENTO
                    ? 'bg-terra-lime text-white'
                    : 'bg-white/15 text-white hover:bg-terra-lime'
                }`}
                aria-label="Pré-Agendamento"
              >
                <CalendarCheck size={22} />
              </button>
              <button
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="p-2 bg-white/15 text-white hover:bg-terra-lime rounded-full shadow-lg transition-colors"
                aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X size={22} /> : <MenuIcon size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-terra-green border-t border-white/15 px-4 pt-3 pb-5 space-y-1 shadow-xl">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === AppTab.AGENDAMENTO) {
                    navigateToBooking(null);
                  } else {
                    setActiveTab(item.id);
                  }
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold uppercase tracking-wide transition-colors ${
                  activeTab === item.id
                    ? 'bg-terra-lime text-white'
                    : 'text-white/90 hover:bg-white/10'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
            <div className="pt-2">
              <PWAInstallButton variant="mobile" />
            </div>
            <div className="flex flex-wrap items-center gap-4 px-4 pt-3 mt-2 border-t border-white/15">
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="text-white hover:text-terra-lime transition-colors p-1"
              >
                <Facebook size={20} />
              </a>
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="text-white hover:text-terra-lime transition-colors p-1"
              >
                <Instagram size={20} />
              </a>
              <a
                href={SOCIAL_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="text-white hover:text-terra-lime transition-colors p-1"
              >
                <Youtube size={20} />
              </a>
              <a
                href={SOCIAL_LINKS.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="text-white hover:text-terra-lime transition-colors p-1"
              >
                <TikTokIcon size={20} />
              </a>
              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="text-white hover:text-terra-lime transition-colors p-1 flex items-center gap-2 text-xs font-medium"
              >
                <WhatsAppIcon size={20} /> (11) 99360-8808
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-grow">{renderContent()}</main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <div className="h-20 overflow-hidden flex items-center mb-6">
                <img
                  src={logoUrl}
                  alt="Terra de Gigantes"
                  referrerPolicy="no-referrer"
                  className="h-44 w-auto max-w-none brightness-0 invert -mt-1"
                />
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                A Fazenda Ituau é uma empresa da Família Abumussi que desde 1972 vem contribuindo
                com a evolução da agricultura familiar e pedagógica.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-6 text-terra-lime">Localização</h3>
              <p className="text-gray-400 text-sm mb-4">
                Fazenda Ituaú - Terra de Gigantes
                <br />
                Estrada Velha Salto Capivari, Km 07, s/n
                <br />
                Chapada, Salto – SP
              </p>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Fazenda+Itua%C3%BA+-+Terra+de+Gigantes,+Estrada+Velha+Salto+Capivari,+Km+07,+Chapada,+Salto+-+SP"
                target="_blank"
                rel="noopener noreferrer"
                className="text-terra-lime hover:underline inline-flex items-center gap-2"
              >
                Ver no Google Maps
              </a>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-6 text-terra-lime">Contato</h3>
              <p className="text-gray-400 text-sm mb-1">E-mail: fazendaituau@uol.com.br</p>
              <p className="text-gray-400 text-sm mb-2">
                WhatsApp:{' '}
                <a
                  href={SOCIAL_LINKS.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-terra-lime transition-colors"
                >
                  (11) 99360-8808
                </a>
              </p>
              <div className="flex flex-wrap gap-3 mt-4">
                <a
                  href={SOCIAL_LINKS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="bg-white/10 p-3 rounded-full hover:bg-terra-lime transition-colors"
                >
                  <Facebook size={20} />
                </a>
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="bg-white/10 p-3 rounded-full hover:bg-terra-lime transition-colors"
                >
                  <Instagram size={20} />
                </a>
                <a
                  href={SOCIAL_LINKS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="bg-white/10 p-3 rounded-full hover:bg-terra-lime transition-colors"
                >
                  <Youtube size={20} />
                </a>
                <a
                  href={SOCIAL_LINKS.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="bg-white/10 p-3 rounded-full hover:bg-terra-lime transition-colors"
                >
                  <TikTokIcon size={20} />
                </a>
                <a
                  href={SOCIAL_LINKS.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="bg-white/10 p-3 rounded-full hover:bg-terra-lime transition-colors"
                >
                  <WhatsAppIcon size={20} />
                </a>
              </div>
            </div>
          </div>
          {/* Copyright Section with substantial padding bottom (pb-20) to ensure distance from developer logo */}
          <div className="border-t border-gray-800 mt-12 pt-8 pb-20 text-center text-gray-500 text-xs">
            © {new Date().getFullYear()} Terra de Gigantes - Fazenda Ituau. Todos os direitos
            reservados.
          </div>
        </div>
      </footer>

      {/* Developer Attribution Section */}
      <section className="bg-gray-900 py-10 border-t border-gray-800 bg-gradient-to-t from-black/40 to-transparent">
        <div className="flex flex-col items-center justify-center gap-5">
          <span className="text-[10px] uppercase tracking-[0.4em] text-gray-500 font-medium">
            Desenvolvido por
          </span>
          <a
            href="https://www.easybyzcreator.com"
            target="_blank"
            rel="noopener noreferrer"
            className="block transition-all duration-700 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 active:scale-95"
          >
            <img
              src={developerLogoUrl}
              alt="Logo Desenvolvedor"
              className="w-28 h-auto object-contain"
            />
          </a>
        </div>
      </section>

      {/* Floating CTA for Mobile (hidden when already on Pré-Agendamento) */}
      {activeTab !== AppTab.AGENDAMENTO && (
        <div className="fixed bottom-6 right-6 md:hidden z-40">
          <button
            onClick={() => navigateToBooking(null)}
            aria-label="Agende sua Visita"
            title="Agende sua Visita"
            className="bg-terra-lime hover:bg-terra-green text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center animate-bounce transition-colors"
          >
            <CalendarCheck size={24} />
          </button>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
};

export default App;
