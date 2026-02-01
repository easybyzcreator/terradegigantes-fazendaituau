
import React, { useState, useEffect } from 'react';
import { 
  Home as HomeIcon, 
  Sprout, 
  GraduationCap, 
  Utensils, 
  CalendarCheck, 
  Instagram, 
  Facebook,
  Phone
} from 'lucide-react';
import { AppTab } from './types';
import Home from './components/Home';
import About from './components/About';
import Programs from './components/Programs';
import Menu from './components/Menu';
import BookingForm from './components/BookingForm';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.HOME);

  // Smooth scroll to top when tab changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.HOME: return <Home onAgendeClick={() => setActiveTab(AppTab.AGENDAMENTO)} />;
      case AppTab.FAZENDA: return <About />;
      case AppTab.TURISMO: return <Programs />;
      case AppTab.CARDAPIO: return <Menu />;
      case AppTab.AGENDAMENTO: return <BookingForm />;
      default: return <Home onAgendeClick={() => setActiveTab(AppTab.AGENDAMENTO)} />;
    }
  };

  // Using the official logo URL to ensure availability
  const logoUrl = "https://fazendaituau.com.br/wp-content/uploads/2025/01/logotipo-terra.jpg";
  const developerLogoUrl = "https://i.ibb.co/Xf0T4snH/patitour-2026-01-27-T112542-860.png";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header / Navigation */}
      <header className="sticky top-0 z-50 bg-white shadow-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => setActiveTab(AppTab.HOME)}>
              <img 
                src={logoUrl} 
                alt="Terra de Gigantes" 
                className="h-16 w-auto"
              />
            </div>
            
            {/* Desktop Menu */}
            <nav className="hidden md:flex space-x-8 uppercase text-sm font-semibold tracking-wide">
              {[
                { id: AppTab.HOME, label: 'Início', icon: <HomeIcon size={18} /> },
                { id: AppTab.FAZENDA, label: 'Fazenda', icon: <Sprout size={18} /> },
                { id: AppTab.TURISMO, label: 'Turismo Pedagógico', icon: <GraduationCap size={18} /> },
                { id: AppTab.CARDAPIO, label: 'Cardápio', icon: <Utensils size={18} /> },
                { id: AppTab.AGENDAMENTO, label: 'Pré-Agendamento', icon: <CalendarCheck size={18} /> },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 pb-1 transition-all duration-300 border-b-2 ${
                    activeTab === item.id 
                      ? 'text-terra-green border-terra-lime' 
                      : 'text-gray-500 border-transparent hover:text-terra-green hover:border-terra-lime'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Social Icons */}
            <div className="hidden lg:flex items-center space-x-4">
              <a href="#" className="text-terra-green hover:text-terra-lime transition-colors"><Facebook size={20} /></a>
              <a href="#" className="text-terra-green hover:text-terra-lime transition-colors"><Instagram size={20} /></a>
              <a href="#" className="text-terra-green hover:text-terra-lime transition-colors"><Phone size={20} /></a>
            </div>

            {/* Mobile Menu Icon (Simple version) */}
            <div className="md:hidden flex items-center">
              <button 
                onClick={() => setActiveTab(activeTab === AppTab.AGENDAMENTO ? AppTab.HOME : AppTab.AGENDAMENTO)}
                className="p-2 bg-terra-lime text-white rounded-full shadow-lg"
              >
                <CalendarCheck size={24} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <div className="bg-white p-2 rounded-xl inline-block mb-6 shadow-lg">
                <img 
                  src={logoUrl} 
                  alt="Terra de Gigantes" 
                  className="h-20 w-auto"
                />
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                A Fazenda Ituau é uma empresa da Família Abumussi que desde 1972 vem contribuindo com a evolução da agricultura familiar e pedagógica.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-6 text-terra-lime">Localização</h3>
              <p className="text-gray-400 text-sm mb-4">
                Fazenda Ituau - Terra de Gigantes<br />
                Acesso via Waze ou Google Maps
              </p>
              <a 
                href="https://www.google.com/maps" 
                target="_blank" 
                className="text-terra-lime hover:underline flex items-center gap-2"
              >
                Ver no Google Maps
              </a>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-6 text-terra-lime">Contato</h3>
              <p className="text-gray-400 text-sm mb-2">E-mail: fazendaituau@uol.com.br</p>
              <div className="flex gap-4 mt-4">
                <a href="#" className="bg-white/10 p-3 rounded-full hover:bg-terra-lime transition-colors"><Facebook size={20} /></a>
                <a href="#" className="bg-white/10 p-3 rounded-full hover:bg-terra-lime transition-colors"><Instagram size={20} /></a>
                <a href="#" className="bg-white/10 p-3 rounded-full hover:bg-terra-lime transition-colors"><Phone size={20} /></a>
              </div>
            </div>
          </div>
          {/* Copyright Section with substantial padding bottom (pb-20) to ensure distance from developer logo */}
          <div className="border-t border-gray-800 mt-12 pt-8 pb-20 text-center text-gray-500 text-xs">
            © {new Date().getFullYear()} Terra de Gigantes - Fazenda Ituau. Todos os direitos reservados.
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
            href="https://easybyzcreator-easyflow.vercel.app/" 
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

      {/* Floating CTA for Mobile */}
      <div className="fixed bottom-6 right-6 md:hidden z-40">
        <button 
          onClick={() => setActiveTab(AppTab.AGENDAMENTO)}
          className="bg-terra-lime text-white px-6 py-3 rounded-full shadow-2xl font-bold flex items-center gap-2 animate-bounce"
        >
          <CalendarCheck size={20} /> Agende sua Visita
        </button>
      </div>
    </div>
  );
};

export default App;
