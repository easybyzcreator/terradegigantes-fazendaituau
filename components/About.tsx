
import React from 'react';
import { CheckCircle2 } from 'lucide-react';

const About: React.FC = () => {
  return (
    <div className="animate-fadeIn">
      {/* Page Header */}
      <div className="bg-gradient-to-b from-lime-50/70 to-white border-b border-gray-200 py-14 md:py-16 text-center px-4">
        <span className="inline-block text-xs font-bold uppercase tracking-widest text-terra-lime mb-2">
          Fazenda Ituau
        </span>
        <h1 className="text-terra-green text-4xl md:text-5xl font-bold mb-3">A Fazenda</h1>
        <p className="text-gray-600 text-lg md:text-xl font-accent">Tradição, Tecnologia e Educação</p>
      </div>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-terra-green">Projeto de Agricultura</h2>
              <p className="text-gray-600 leading-relaxed">
                O projeto das estufas começou em 1.991 com a construção de uma estufa de 200 m² e 16 anos depois chegamos a 100 estufas, cobrindo uma área de 35.000 metros quadrados. 
              </p>
              <p className="text-gray-600 leading-relaxed">
                Com essa estrutura conseguimos produzir 8 cores de pimentão, 14 tipos de tomates, berinjelas coloridas, pepinos com e sem sementes, mini legumes e mini frutas como minimelão e minimelancia e uma grande coleção de pimentas ardidas com variedades de todo o mundo.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                {[
                  "8 cores de pimentão",
                  "14 tipos de tomates",
                  "Pimentas de todo o mundo",
                  "Mini legumes e frutas",
                  "Cultura sustentável",
                  "Tecnologia de estufas"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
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
                <p className="text-terra-green font-bold text-lg mb-2 italic">Principais Clientes</p>
                <p className="text-gray-500 text-sm">
                  Empórios Santa Luzia e Santa Maria, Pão de Açúcar, hotéis como Unique e Intercontinental.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Partners/Education */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-terra-green mb-4">Relacionamento Acadêmico</h2>
            <div className="w-24 h-1 bg-terra-lime mx-auto"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <h3 className="text-xl font-bold text-terra-green mb-4">Universidades</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Excelente relacionamento com Unesp Jaboticabal e Botucatu, Ufscar, Embrapa, Iac, Esalq entre outras.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <h3 className="text-xl font-bold text-terra-green mb-4">Pesquisa</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Desenvolvemos trabalhos de pesquisas juntos, como enxertia de pimentão, divulgado em congressos nacionais.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <h3 className="text-xl font-bold text-terra-green mb-4">Formação</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Recebemos alunos de agronomia, nutrição, enfermagem, gastronomia e engenharia de alimentos.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
