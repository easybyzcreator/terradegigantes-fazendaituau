
import React from 'react';
import { Coffee, UtensilsCrossed, Apple, Info } from 'lucide-react';

const Menu: React.FC = () => {
  return (
    <div className="animate-fadeIn">
      {/* Header */}
      <div className="bg-gradient-to-b from-lime-50/70 to-white border-b border-gray-200 py-14 md:py-16 text-center px-4">
        <span className="inline-block text-xs font-bold uppercase tracking-widest text-terra-lime mb-2">
          Alimentação na Fazenda
        </span>
        <h1 className="text-terra-green text-4xl md:text-5xl font-bold mb-3 uppercase">Cardápio da Alimentação</h1>
        <p className="text-gray-600 text-lg md:text-xl font-accent italic">Sabor colhido direto da nossa terra</p>
      </div>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Breakfast */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden hover:scale-105 transition-transform">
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
                  Leite, achocolatado, suco natural de laranja, bisnaga com peito de peru, queijo e requeijão, bolo de cenoura com cobertura de chocolate e frutas da época.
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
                  Arroz, feijão, macarrão molho à bolonhesa, carne de panela com legumes, arroz com brócolis, frango em cubos, purê de batatas, super salada (fazenda), suco de limão e sorvete.
                </p>
              </div>
            </div>

            {/* Snack */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden hover:scale-105 transition-transform">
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
                  Pão de queijo, bolo formigueiro, rosquinhas de coco, frutas da época e suco natural de limão.
                </p>
              </div>
            </div>

          </div>

          {/* Important Info */}
          <div className="mt-20 bg-amber-50 rounded-3xl p-8 border border-amber-200 flex flex-col md:flex-row gap-8 items-center">
            <div className="bg-amber-100 p-4 rounded-full">
              <Info className="text-amber-600" size={40} />
            </div>
            <div className="flex-1">
              <h4 className="text-2xl font-bold text-amber-900 mb-2">Restrições Alimentares</h4>
              <p className="text-amber-800 italic">
                Crianças com alergias e intolerâncias devem ser informadas com antecedência. 
                Caso os pais optem por mandar as refeições, será concedido um <strong>desconto de 20%</strong> no valor do pacote.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Menu;
