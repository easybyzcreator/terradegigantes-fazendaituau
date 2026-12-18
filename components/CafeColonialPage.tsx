import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Coffee,
  CreditCard,
  Image as ImageIcon,
  MapPin,
  PlayCircle,
  Phone,
} from 'lucide-react';
import { SitePageContent } from '../types';
import { loadSitePageContent, subscribeStorageUpdates } from '../utils/storage';
import { normalizeVideoEmbedUrl } from './EventsPage';

interface CafeColonialPageProps {
  onAgendeClick: () => void;
}

const CafeColonialPage: React.FC<CafeColonialPageProps> = ({ onAgendeClick }) => {
  const [content, setContent] = useState<SitePageContent>(() =>
    loadSitePageContent('cafe_colonial')
  );

  useEffect(() => {
    return subscribeStorageUpdates(() => {
      setContent(loadSitePageContent('cafe_colonial'));
    });
  }, []);

  return (
    <div className="animate-fadeIn">
      {/* Header */}
      <div className="bg-gradient-to-b from-amber-50/80 to-white border-b border-gray-200 py-14 md:py-16 text-center px-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-terra-lime mb-2">
          <Coffee size={14} /> Domingos com Reserva Antecipada
        </span>
        <h1 className="text-terra-green text-4xl md:text-5xl font-bold mb-3">
          {content.titulo}
        </h1>
        <p className="text-gray-600 text-lg md:text-xl font-accent max-w-2xl mx-auto">
          {content.subtitulo}
        </p>
      </div>

      {/* Main Content */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-terra-green">
                Sabor de interior e lazer para toda a família
              </h2>
              <p className="text-gray-600 text-base sm:text-lg leading-relaxed whitespace-pre-line">
                {content.descricao}
              </p>

              {content.destaques.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {content.destaques.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 bg-amber-50/60 border border-amber-100 rounded-2xl p-4"
                    >
                      <CheckCircle2
                        size={18}
                        className="text-terra-lime flex-shrink-0 mt-0.5"
                      />
                      <span className="text-sm font-semibold text-gray-800">{item}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 space-y-2.5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-terra-green flex items-center gap-2">
                  <Calendar size={17} className="text-terra-lime" /> Funcionamento
                </h3>
                <p className="text-sm font-bold text-gray-800">{content.horariosInfo}</p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-900 flex items-center gap-2">
                  <CreditCard size={17} className="text-amber-600" /> Valores e Pagamento
                </h3>
                <p className="text-sm text-amber-950 leading-relaxed whitespace-pre-line">
                  {content.valoresInfo}
                </p>
              </div>

              <div className="bg-slate-50 border border-gray-200 rounded-3xl p-6 space-y-2 text-sm text-gray-700">
                <p className="flex items-center gap-2 font-bold text-terra-green">
                  <Phone size={15} className="text-terra-lime" /> Reservas WhatsApp:{' '}
                  {content.whatsappReserva}
                </p>
                <p className="flex items-center gap-2 text-xs text-gray-500">
                  <MapPin size={14} className="text-terra-lime flex-shrink-0" /> Waze: Fazenda
                  Ituaú – Terra de Gigantes (Salto – SP)
                </p>
              </div>
            </div>
          </div>

          {/* Photo Gallery */}
          {content.imagens.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-terra-green flex items-center gap-2">
                <ImageIcon size={22} className="text-terra-lime" /> Fotos do Café Colonial
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {content.imagens.map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className="aspect-[4/3] rounded-2xl overflow-hidden shadow-md border border-gray-100 bg-gray-100"
                  >
                    <img
                      src={imgUrl}
                      alt={`Café Colonial Terra de Gigantes ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Video Gallery */}
          {content.videos.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-terra-green flex items-center gap-2">
                <PlayCircle size={22} className="text-terra-lime" /> Vídeos
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {content.videos.map((vidUrl, idx) => {
                  const embed = normalizeVideoEmbedUrl(vidUrl);
                  return (
                    <div
                      key={`${vidUrl}-${idx}`}
                      className="aspect-video rounded-2xl overflow-hidden shadow-lg bg-black"
                    >
                      <iframe
                        src={embed}
                        title={`Vídeo Café Colonial ${idx + 1}`}
                        className="w-full h-full border-0"
                        allow="autoplay; fullscreen"
                        allowFullScreen
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CTA Pré-Agendamento */}
          <div className="bg-terra-green text-white rounded-3xl p-8 sm:p-12 text-center space-y-5 shadow-xl">
            <h3 className="text-2xl sm:text-3xl font-bold">
              Garanta sua mesa neste domingo!
            </h3>
            <p className="text-white/85 max-w-xl mx-auto text-sm sm:text-base">
              Atendemos somente com reserva antecipada aos domingos. Escolha a data e informe o
              número de adultos e crianças.
            </p>
            <button
              type="button"
              onClick={onAgendeClick}
              className="bg-terra-lime hover:bg-white hover:text-terra-green text-white px-8 py-4 rounded-full font-bold text-base shadow-xl transition-all inline-flex items-center gap-2 transform hover:scale-105"
            >
              <CalendarCheck size={20} /> PRÉ-AGENDAMENTO <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CafeColonialPage;
