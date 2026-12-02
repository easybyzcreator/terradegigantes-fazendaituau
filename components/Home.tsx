
import React from 'react';
import { ChevronRight, PlayCircle } from 'lucide-react';

interface HomeProps {
  onAgendeClick: () => void;
}

const Home: React.FC<HomeProps> = ({ onAgendeClick }) => {
  return (
    <div className="animate-fadeIn">
      {/* Hero Section */}
      <section className="relative h-[340px] sm:h-[430px] md:h-[80vh] md:min-h-[520px] overflow-hidden bg-gray-900">
        <img 
          src="https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/capa%20terra%20de%20gigantes.jpg" 
          alt="Fazenda Ituau - Terra de Gigantes" 
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[60%_28%] md:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent flex items-center">
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
            <div className="max-w-[210px] sm:max-w-md md:max-w-xl text-left">
              <h2 className="text-terra-lime font-accent text-base sm:text-2xl md:text-3xl mb-1.5 md:mb-3 italic">Terra de Gigantes</h2>
              <h1 className="text-white text-[22px] sm:text-4xl md:text-6xl font-bold mb-5 md:mb-8 leading-tight">
                Descubra um mundo encantado de aprendizado
              </h1>
              <button 
                onClick={onAgendeClick}
                className="bg-terra-lime hover:bg-terra-green text-white px-4 py-2.5 sm:px-7 sm:py-3.5 md:px-8 md:py-4 rounded-full text-xs sm:text-base md:text-lg font-bold transition-all transform hover:scale-105 shadow-xl inline-flex items-center gap-1.5 sm:gap-2"
              >
                AGENDE SUA VISITA <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row gap-16 items-center">
          <div className="flex-1 space-y-8">
            <h3 className="text-terra-lime font-accent text-xl">Nossa História</h3>
            <h2 className="text-4xl md:text-5xl font-bold text-terra-green leading-tight">Fazenda Ituau</h2>
            <p className="text-gray-600 text-lg leading-relaxed">
              A Fazenda Ituau é uma empresa da Família Abumussi que desde 1.972 vem contribuindo com a evolução da agricultura familiar. 
              Começamos produzindo em campo aberto e com a evolução passamos a cultivar em estufas agrícolas para garantir maior sanidade e qualidade.
            </p>
            <div className="grid grid-cols-2 gap-8 py-4">
              <div className="border-l-4 border-terra-lime pl-6">
                <span className="block text-4xl font-bold text-terra-green">52+</span>
                <span className="text-gray-500 uppercase tracking-wider text-sm">Anos de História</span>
              </div>
              <div className="border-l-4 border-terra-lime pl-6">
                <span className="block text-4xl font-bold text-terra-green">35k</span>
                <span className="text-gray-500 uppercase tracking-wider text-sm">m² de Cultivo</span>
              </div>
            </div>
          </div>
          <div className="flex-1 relative group">
            <div className="absolute -inset-4 bg-terra-lime/10 rounded-3xl -z-10 group-hover:scale-105 transition-transform duration-500"></div>
            <img 
              src="https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/pimentas%20terra%20de%20gigantes.png" 
              alt="Plantação de Pimentão e Pimentas na Fazenda Ituau" 
              referrerPolicy="no-referrer"
              className="rounded-2xl shadow-2xl w-full object-cover h-[500px]"
            />
          </div>
        </div>
      </section>

      {/* Video Section - Google Drive Embed */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-terra-green mb-12 flex items-center justify-center gap-3">
            <PlayCircle className="text-terra-lime" /> Experiência Imersiva
          </h2>
          <div className="flex justify-center">
            <div className="w-full max-w-3xl aspect-video rounded-2xl overflow-hidden shadow-2xl bg-black">
              <iframe 
                className="w-full h-full border-0"
                src="https://drive.google.com/file/d/1gw7bdNa2pxfwf_Xgl7t3sp4EiA79KOKh/preview" 
                title="Terra de Gigantes Video" 
                allow="autoplay; fullscreen"
                allowFullScreen
              ></iframe>
            </div>
          </div>
          <p className="mt-8 text-gray-500 italic">
            Veja um pouco do que preparamos para você e seus alunos!
          </p>
        </div>
      </section>
    </div>
  );
};

export default Home;
