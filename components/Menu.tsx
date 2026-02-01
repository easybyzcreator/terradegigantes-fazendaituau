
import React from 'react';
import { Coffee, UtensilsCrossed, Apple, Info } from 'lucide-react';

const Menu: React.FC = () => {
  return (
    <div className="animate-fadeIn">
      {/* Header */}
      <div className="bg-terra-green py-20 text-center px-4">
        <h1 className="text-white text-5xl font-bold mb-4 uppercase">Cardápio da Alimentação</h1>
        <p className="text-terra-lime text-xl font-accent italic">Sabor colhido direto da nossa terra</p>
      </div>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Breakfast */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden hover:scale-105 transition-transform">
              <div className="h-48 overflow-hidden">
                <img 
                  src="https://scontent-lax7-1.xx.fbcdn.net/v/t39.30808-6/469825259_18078227416600556_8997905242956717458_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=127cfc&_nc_ohc=AZeKblWrroMQ7kNvwHCV0Bh&_nc_oc=AdmEWPdiY1-NKGRsRLXqjjNYd8Boqe9pbFWDEWNXBFUZ6idTSVgsMV0S5YpUvSLEuMz2KzBm_KIidhpT63S0k5Oh&_nc_zt=23&_nc_ht=scontent-lax7-1.xx&_nc_gid=7E2cDd-67NKY53d0gth2cw&oh=00_AfuRTQ-tuTMsh12mukya80c1ZZJj8ZAbgbIroJ7Q5NLVHw&oe=698443C7" 
                  alt="Café da Manhã" 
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
              <div className="h-48 overflow-hidden">
                <img 
                  src="https://scontent-lax3-1.xx.fbcdn.net/v/t39.30808-6/469676291_18078227575600556_594235863035117602_n.jpg?_nc_cat=104&ccb=1-7&_nc_sid=127cfc&_nc_ohc=2iNLBoXNP-sQ7kNvwEMfQ4i&_nc_oc=Adk9ttJNUfV6u1DIgSKc8VJQxRl8pshMNbFDnZx8d-Y-MPBvZYndj8uut2i6IWVoEX2a4zjmqHiNlhzqyhr4-ZAE&_nc_zt=23&_nc_ht=scontent-lax3-1.xx&_nc_gid=K895vJwORtoSrR72unof5A&oh=00_AftkYCLV9ifASBDo-7aKD4DVGvcnyizAeS8eYsuJc9S76g&oe=6984363C" 
                  alt="Almoço" 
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
              <div className="h-48 overflow-hidden">
                <img 
                  src="https://scontent-lax3-2.xx.fbcdn.net/v/t39.30808-6/470204312_3273857596086343_7687351883733318015_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=3a1ebe&_nc_ohc=FHsukvWOIfUQ7kNvwFpmrr4&_nc_oc=AdlEjk29BIOjcoSV_wDZdhRVkmZLSwKRTgg07opbkePjUkGk2vVWAXmaNp6lJjtmnx_dsOb3DXbkfhgTMpvRpBdv&_nc_zt=23&_nc_ht=scontent-lax3-2.xx&_nc_gid=o75Pgb5L1MVmM8SDATDdVw&oh=00_AfsfLOjxBEoJCrckRF58NppP66f9uIZQg_-E2QK8ooUM0Q&oe=698430EE" 
                  alt="Lanche da Tarde" 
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
