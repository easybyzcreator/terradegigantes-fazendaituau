
import React from 'react';
import { ChevronRight, PlayCircle } from 'lucide-react';

interface HomeProps {
  onAgendeClick: () => void;
}

const Home: React.FC<HomeProps> = ({ onAgendeClick }) => {
  return (
    <div className="animate-fadeIn">
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[500px] overflow-hidden">
        <img 
          src="https://scontent-lax3-2.xx.fbcdn.net/v/t39.30808-6/487850284_9793718020658379_1688003712396425089_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=f727a1&_nc_ohc=ID2Y1jUdJDQQ7kNvwFG8Kqx&_nc_oc=AdlrYvPQHZcPV1FqYbXX66hUSm8cSbx_lJA19QxIQmF2pBPXNAhZcE1fvTCw_cBd1QlI0Dt2bDCgv6T2HpcJssnY&_nc_zt=23&_nc_ht=scontent-lax3-2.xx&_nc_gid=K2-c_w3aEzXgC4GAJxBQog&oh=00_AftYAMPMaHQ3Wa6eeNWvP7Qp0iDl0WNyjWdsd9gx1D3PUA&oe=69844E5A" 
          alt="Fazenda Ituau" 
          className="absolute inset-0 w-full h-full object-cover brightness-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-center items-center text-center px-4">
          <h2 className="text-terra-lime font-accent text-2xl md:text-3xl mb-4 italic">Terra de Gigantes</h2>
          <h1 className="text-white text-5xl md:text-7xl font-bold mb-8 max-w-4xl leading-tight">
            Descubra um mundo encantado de aprendizado
          </h1>
          <button 
            onClick={onAgendeClick}
            className="bg-terra-lime hover:bg-terra-green text-white px-10 py-4 rounded-full text-lg font-bold transition-all transform hover:scale-105 shadow-xl flex items-center gap-2"
          >
            AGENDE SUA VISITA <ChevronRight size={20} />
          </button>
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
              src="https://scontent-lax3-2.xx.fbcdn.net/v/t1.6435-9/40075753_2003126003050992_2989072980593606656_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=f727a1&_nc_ohc=zkx7aw_qxIwQ7kNvwHRZfjE&_nc_oc=Adko_dcJySmh6sQzP2SXRpX1EGddWpAy1HXWpjz2n1ikE3tJiCcU8vKcIXpg5sMQdpFFjP9c2OEM-7k1b4M-MWRn&_nc_zt=23&_nc_ht=scontent-lax3-2.xx&_nc_gid=oHTcVxOGihLyi6XCXv-pkA&oh=00_AftvvJXPxeQoRaHoEWSRoNiHgsh9LJFZOQnLUdcKeqjnIA&oe=69A5DF36" 
              alt="Plantação de Pimentão" 
              className="rounded-2xl shadow-2xl w-full object-cover h-[500px]"
            />
          </div>
        </div>
      </section>

      {/* Video Section - Using Instagram Reel Embed */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-terra-green mb-12 flex items-center justify-center gap-3">
            <PlayCircle className="text-terra-lime" /> Experiência Imersiva
          </h2>
          <div className="flex justify-center">
            <div className="w-full max-w-[350px] aspect-[9/16] rounded-2xl overflow-hidden shadow-2xl bg-black">
              <iframe 
                className="w-full h-full border-0"
                src="https://www.instagram.com/reel/DBhWr3wxzRw/embed/" 
                title="Terra de Gigantes Video" 
                scrolling="no"
                allowTransparency={true}
                frameBorder="0" 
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
