import React, { useState } from 'react';
import {
  ChevronRight,
  PlayCircle,
  CheckCircle2,
  Coffee,
  UtensilsCrossed,
  Apple,
  Info,
  ExternalLink,
} from 'lucide-react';

const DRIVE_VIDEO_ID = '1gw7bdNa2pxfwf_Xgl7t3sp4EiA79KOKh';
const DRIVE_VIDEO_PREVIEW_URL = `https://drive.google.com/file/d/${DRIVE_VIDEO_ID}/preview`;
const DRIVE_VIDEO_VIEW_URL = `https://drive.google.com/file/d/${DRIVE_VIDEO_ID}/view`;
const DRIVE_VIDEO_THUMB_URL = `https://lh3.googleusercontent.com/d/${DRIVE_VIDEO_ID}=w1280`;

interface FazendaProps {
  onAgendeClick: () => void;
}

const Fazenda: React.FC<FazendaProps> = ({ onAgendeClick }) => {
  const [videoStarted, setVideoStarted] = useState(false);
  return (
    <div className="animate-fadeIn">
      {/* Hero Section (from Início) */}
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
              <h2 className="text-terra-lime font-accent text-base sm:text-2xl md:text-3xl mb-1.5 md:mb-3 italic">
                Terra de Gigantes
              </h2>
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

      {/* Nossa História (from Início) */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row gap-16 items-center">
          <div className="flex-1 space-y-8">
            <h3 className="text-terra-lime font-accent text-xl">Nossa História</h3>
            <h2 className="text-4xl md:text-5xl font-bold text-terra-green leading-tight">
              Fazenda Ituau
            </h2>
            <p className="text-gray-600 text-lg leading-relaxed">
              A Fazenda Ituau é uma empresa da Família Abumussi que desde 1.972 vem contribuindo com
              a evolução da agricultura familiar. Começamos produzindo em campo aberto e com a
              evolução passamos a cultivar em estufas agrícolas para garantir maior sanidade e
              qualidade.
            </p>
            <div className="grid grid-cols-2 gap-8 py-4">
              <div className="border-l-4 border-terra-lime pl-6">
                <span className="block text-4xl font-bold text-terra-green">52+</span>
                <span className="text-gray-500 uppercase tracking-wider text-sm">
                  Anos de História
                </span>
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

      {/* Projeto de Agricultura & Relacionamento Acadêmico (from A Fazenda) */}
      <section className="py-20 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 space-y-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
            <div className="space-y-6">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-terra-lime">
                Tradição, Tecnologia e Educação
              </span>
              <h2 className="text-3xl font-bold text-terra-green">Projeto de Agricultura</h2>
              <p className="text-gray-600 leading-relaxed">
                O projeto das estufas começou em 1.991 com a construção de uma estufa de 200 m² e
                16 anos depois chegamos a 100 estufas, cobrindo uma área de 35.000 metros quadrados.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Com essa estrutura conseguimos produzir 8 cores de pimentão, 14 tipos de tomates,
                berinjelas coloridas, pepinos com e sem sementes, mini legumes e mini frutas como
                minimelão e minimelancia e uma grande coleção de pimentas ardidas com variedades de
                todo o mundo.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                {[
                  '8 cores de pimentão',
                  '14 tipos de tomates',
                  'Pimentas de todo o mundo',
                  'Mini legumes e frutas',
                  'Cultura sustentável',
                  'Tecnologia de estufas',
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 bg-white p-4 rounded-xl shadow-sm border border-gray-100"
                  >
                    <CheckCircle2 className="text-terra-lime" size={20} />
                    <span className="font-semibold text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <img
                src="https://scontent-lax3-2.xx.fbcdn.net/v/t1.6435-9/40257885_2003606949669564_3357053293044957184_n.jpg?_nc_cat=111&ccb=1-7&_nc_sid=f727a1&_nc_ohc=GMkCN-cco0AQ7kNvwHBKwm8&_nc_oc=AdkzMgwhNFAssqBH2EMeNjmDIYvkaroAo8O1M8FT1HSDS5Mtj4tos_YZdKW2iBmklMUpQ-P9Bbc-Davx-EFGfSZ0&_nc_zt=23&_nc_ht=scontent-lax3-2.xx&_nc_gid=ypzGOehVpw9JPZ2xP1UySg&oh=00_AfvDXBr-MAvg-HPIYIJX1nfNDH8umfGXXAPgjwH0Pvg1mQ&oe=69A5DE45"
                alt="Cultivo de Tomates na Fazenda Ituau"
                className="rounded-3xl shadow-2xl w-full object-cover"
              />
              <div className="absolute -bottom-8 -left-8 bg-white p-8 rounded-2xl shadow-xl max-w-xs hidden lg:block border border-gray-100">
                <p className="text-terra-green font-bold text-lg mb-2 italic">
                  Principais Clientes
                </p>
                <p className="text-gray-500 text-sm">
                  Empórios Santa Luzia e Santa Maria, Pão de Açúcar, hotéis como Unique e
                  Intercontinental.
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-terra-green mb-4">
                Relacionamento Acadêmico
              </h2>
              <div className="w-24 h-1 bg-terra-lime mx-auto"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <h3 className="text-xl font-bold text-terra-green mb-4">Universidades</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Excelente relacionamento com Unesp Jaboticabal e Botucatu, Ufscar, Embrapa, Iac,
                  Esalq entre outras.
                </p>
              </div>
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <h3 className="text-xl font-bold text-terra-green mb-4">Pesquisa</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Desenvolvemos trabalhos de pesquisas juntos, como enxertia de pimentão, divulgado
                  em congressos nacionais.
                </p>
              </div>
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <h3 className="text-xl font-bold text-terra-green mb-4">Formação</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Recebemos alunos de agronomia, nutrição, enfermagem, gastronomia e engenharia de
                  alimentos.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cardápio da Alimentação (from Cardápio) */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-terra-lime mb-2">
              Alimentação na Fazenda
            </span>
            <h2 className="text-terra-green text-4xl md:text-5xl font-bold mb-3 uppercase">
              Cardápio da Alimentação
            </h2>
            <p className="text-gray-600 text-lg md:text-xl font-accent italic">
              Sabor colhido direto da nossa terra
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Breakfast */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden hover:scale-105 transition-transform border border-gray-100">
              <div className="aspect-square w-full overflow-hidden">
                <img
                  src="https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/cafe%20da%20manha%20-%20terra%20de%20gigantes.jpg"
                  alt="Café da Manhã"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-terra-lime/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Coffee className="text-terra-lime" size={32} />
                </div>
                <h3 className="text-2xl font-bold text-terra-green mb-4">Café da Manhã</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Leite, achocolatado, suco natural de laranja, bisnaga com peito de peru, queijo e
                  requeijão, bolo de cenoura com cobertura de chocolate e frutas da época.
                </p>
              </div>
            </div>

            {/* Lunch */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden hover:scale-105 transition-transform border-2 border-terra-lime">
              <div className="aspect-square w-full overflow-hidden">
                <img
                  src="https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/almoco%20-%20terra%20de%20gigantes.png"
                  alt="Almoço"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-terra-green/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <UtensilsCrossed className="text-terra-green" size={32} />
                </div>
                <h3 className="text-2xl font-bold text-terra-green mb-4">Almoço</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Arroz, feijão, macarrão molho à bolonhesa, carne de panela com legumes, arroz com
                  brócolis, frango em cubos, purê de batatas, super salada (fazenda), suco de limão
                  e sorvete.
                </p>
              </div>
            </div>

            {/* Snack */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden hover:scale-105 transition-transform border border-gray-100">
              <div className="aspect-square w-full overflow-hidden">
                <img
                  src="https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/lanche%20da%20tarde%20-%20terra%20de%20gigantes.jpg"
                  alt="Lanche da Tarde"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-terra-lime/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Apple className="text-terra-lime" size={32} />
                </div>
                <h3 className="text-2xl font-bold text-terra-green mb-4">Lanche da Tarde</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Pão de queijo, bolo formigueiro, rosquinhas de coco, frutas da época e suco natural
                  de limão.
                </p>
              </div>
            </div>
          </div>

          {/* Dietary Restrictions */}
          <div className="mt-16 bg-amber-50 rounded-3xl p-8 border border-amber-200 flex flex-col md:flex-row gap-8 items-center">
            <div className="bg-amber-100 p-4 rounded-full">
              <Info className="text-amber-600" size={40} />
            </div>
            <div className="flex-1">
              <h4 className="text-2xl font-bold text-amber-900 mb-2">Restrições Alimentares</h4>
              <p className="text-amber-800 italic">
                Crianças com alergias e intolerâncias devem ser informadas com antecedência. Caso os
                pais optem por mandar as refeições, será concedido um{' '}
                <strong>desconto de 20%</strong> no valor do pacote.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Video Section - Google Drive Embed (from Início) */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-terra-green mb-12 flex items-center justify-center gap-3">
            <PlayCircle className="text-terra-lime" /> Experiência Imersiva
          </h2>
          <div className="flex justify-center">
            <div className="relative w-full max-w-3xl aspect-video rounded-2xl overflow-hidden shadow-2xl bg-terra-green/10 border border-gray-200">
              {videoStarted ? (
                <iframe
                  className="w-full h-full border-0 bg-black"
                  src={`${DRIVE_VIDEO_PREVIEW_URL}?autoplay=1`}
                  title="Terra de Gigantes Video"
                  allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                  referrerPolicy="origin"
                  allowFullScreen
                ></iframe>
              ) : (
                <button
                  type="button"
                  onClick={() => setVideoStarted(true)}
                  aria-label="Reproduzir vídeo Terra de Gigantes"
                  className="group relative w-full h-full block cursor-pointer focus:outline-none"
                >
                  <img
                    src={DRIVE_VIDEO_THUMB_URL}
                    alt="Vídeo Terra de Gigantes - Fazenda Ituaú"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex flex-col items-center justify-center gap-3">
                    <span className="w-20 h-20 rounded-full bg-terra-lime/95 group-hover:bg-terra-green text-white shadow-2xl flex items-center justify-center transition-all transform group-hover:scale-110">
                      <PlayCircle size={44} />
                    </span>
                    <span className="bg-black/60 text-white text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full backdrop-blur-sm">
                      Clique para assistir ao vídeo
                    </span>
                  </div>
                </button>
              )}
            </div>
          </div>
          <p className="mt-8 text-gray-500 italic">
            Veja um pouco do que preparamos para você e seus alunos!
          </p>
          <a
            href={DRIVE_VIDEO_VIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-terra-green hover:text-terra-lime transition-colors"
          >
            <ExternalLink size={14} /> Abrir vídeo em nova aba
          </a>
        </div>
      </section>
    </div>
  );
};

export default Fazenda;
