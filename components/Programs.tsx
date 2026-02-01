
import React from 'react';
import { Target, Users, Clock, Gift } from 'lucide-react';

const Programs: React.FC = () => {
  return (
    <div className="animate-fadeIn">
      {/* Header */}
      <div className="bg-terra-green py-20 text-center px-4">
        <h1 className="text-white text-5xl font-bold mb-4">Turismo Pedagógico</h1>
        <p className="text-terra-lime text-xl font-accent">Terra de Gigantes: Onde os cinco sentidos despertam</p>
      </div>

      {/* Mission & Objectives */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl h-[400px]">
            <img 
              src="https://scontent-lax7-1.xx.fbcdn.net/v/t39.30808-6/494456748_9996553273708185_8843686113753809155_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=f727a1&_nc_ohc=Uxh3fyWB1LAQ7kNvwHVkA72&_nc_oc=AdkHdupDV4iVVaXYs3ouLWkcc54SJZRCzLNOegYmTJ8eXSBBdTfUencvIrmt15CGBi3y-Cl6bAbI_KnL4vqDoNpT&_nc_zt=23&_nc_ht=scontent-lax7-1.xx&_nc_gid=zd2V5h1UL_xDJsNkf3i0Gg&oh=00_AftWreSJPSk6YWU2lx5vO9IyRdxii4cTJvbRpBiNEEyxYQ&oe=6984554F" 
              alt="Crianças aprendendo na terra" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-terra-green/60 to-transparent flex items-end p-8">
              <p className="text-white text-xl font-bold italic">"Sentir a natureza faz viajar neste mundo!"</p>
            </div>
          </div>
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-bold text-terra-green mb-4 flex items-center gap-3">
                <Target className="text-terra-lime" /> Nossa Missão
              </h2>
              <p className="text-gray-600 italic text-lg border-l-4 border-terra-lime pl-4">
                "Transmitir aos visitantes a importância de uma alimentação saudável."
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold text-terra-green mb-4">Objetivos</h3>
              <ul className="space-y-3 text-gray-600">
                <li className="flex gap-2"><span>•</span> Vivenciar formas de cultivos em campo aberto e estufas.</li>
                <li className="flex gap-2"><span>•</span> Entender a importância da água e manejo correto de irrigação.</li>
                <li className="flex gap-2"><span>•</span> Demonstração da importância do solo e novas técnicas (hidroponia).</li>
                <li className="flex gap-2"><span>•</span> Abordar questões ambientais e preservação.</li>
                <li className="flex gap-2"><span>•</span> Alimentação balanceada por meio de atividades lúdicas.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Programs Detail */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Elementary School */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border-t-8 border-terra-green">
              <div className="p-8">
                <span className="text-terra-lime font-bold uppercase tracking-widest text-xs">Ensino Fundamental - 1º ao 9º Ano</span>
                <h3 className="text-2xl font-bold text-terra-green mt-2 mb-6 uppercase">Projeto Educacional</h3>
                
                <div className="space-y-6">
                  <div>
                    <h4 className="font-bold text-terra-lime mb-2">Meio Período</h4>
                    <p className="text-sm text-gray-500">Roda do conhecimento, visita produção/estufas, alimentação animais, minhocário, painel de fotos e lojinha.</p>
                  </div>
                  <div className="bg-terra-green/5 p-4 rounded-xl">
                    <h4 className="font-bold text-terra-green mb-2 flex items-center gap-2">
                      <Gift size={18} /> Período Integral (Destaque)
                    </h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Todos os itens do meio período</li>
                      <li>• Atividade "Cozinha da Turminha Saudável"</li>
                      <li>• Teatro do Professor Abobrinha</li>
                      <li>• Labirinto e Passeio de Trator</li>
                      <li>• Mini Tirolesa</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Early Childhood */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border-t-8 border-terra-lime">
              <div className="p-8">
                <span className="text-terra-green font-bold uppercase tracking-widest text-xs">Educação Infantil</span>
                <h3 className="text-2xl font-bold text-terra-green mt-2 mb-6 uppercase">Turma do Reipolho</h3>
                
                <div className="space-y-6">
                  <p className="text-gray-600 italic">
                    Criado para aproximar a criança da natureza e criar o hábito de uma alimentação mais saudável, de maneira natural e lúdica.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-2xl text-center">
                      <h5 className="font-bold text-terra-green text-sm mb-1">Animais</h5>
                      <p className="text-xs text-gray-400">Minifazendinha interativa</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-2xl text-center">
                      <h5 className="font-bold text-terra-green text-sm mb-1">Monitoria</h5>
                      <p className="text-xs text-gray-400">1 para cada 20 crianças</p>
                    </div>
                  </div>
                  <div className="bg-terra-lime/10 p-6 rounded-2xl">
                    <h4 className="font-bold text-terra-green mb-3">Novidades Tecnológicas</h4>
                    <ul className="text-sm text-gray-700 space-y-2">
                      <li className="flex items-center gap-2">⚡ Energia Fotovoltaica</li>
                      <li className="flex items-center gap-2">💧 Roda d'água</li>
                      <li className="flex items-center gap-2">🐂 Moenda com tração animal</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats / Info */}
      <section className="py-16 bg-terra-green text-white">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
          <div className="space-y-2">
            <Users className="mx-auto text-terra-lime mb-2" size={32} />
            <h4 className="text-2xl font-bold">30/40 Pessoas</h4>
            <p className="text-sm text-terra-lime/80 uppercase tracking-widest">Mínimo Pagantes</p>
          </div>
          <div className="space-y-2">
            <Clock className="mx-auto text-terra-lime mb-2" size={32} />
            <h4 className="text-2xl font-bold">8:30 - 16:30</h4>
            <p className="text-sm text-terra-lime/80 uppercase tracking-widest">Horário Integral</p>
          </div>
          <div className="space-y-2">
            <Gift className="mx-auto text-terra-lime mb-2" size={32} />
            <h4 className="text-2xl font-bold">1 Cortesias</h4>
            <p className="text-sm text-terra-lime/80 uppercase tracking-widest">A cada 15 pagantes</p>
          </div>
          <div className="space-y-2">
            <Users className="mx-auto text-terra-lime mb-2" size={32} />
            <h4 className="text-2xl font-bold">1 Monitor</h4>
            <p className="text-sm text-terra-lime/80 uppercase tracking-widest">Cada 20/25 alunos</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Programs;
