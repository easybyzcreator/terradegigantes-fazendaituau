import React from 'react';
import { Target, Users, Clock, Gift, CalendarCheck, ChevronRight } from 'lucide-react';

interface ProgramsProps {
  onAgendeClick: () => void;
}

const Programs: React.FC<ProgramsProps> = ({ onAgendeClick }) => {
  return (
    <div className="animate-fadeIn">
      {/* Header */}
      <div className="bg-gradient-to-b from-lime-50/70 to-white border-b border-gray-200 py-14 md:py-16 text-center px-4">
        <span className="inline-block text-xs font-bold uppercase tracking-widest text-terra-lime mb-2">
          Projeto Educacional
        </span>
        <h1 className="text-terra-green text-4xl md:text-5xl font-bold mb-3">Turismo Pedagógico</h1>
        <p className="text-gray-600 text-lg md:text-xl font-accent">Terra de Gigantes: Onde os cinco sentidos despertam</p>
      </div>

      {/* Mission & Objectives */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl h-[400px]">
            <img 
              src="https://raw.githubusercontent.com/easybyzcreator/imagens/7dabb38becfc6034bb96074e9dbef1f21581b81f/pedagogico%20terra%20de%20gigantess.jpg" 
              alt="Crianças aprendendo na terra" 
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-terra-green/60 to-transparent flex items-end p-8">
              <p className="text-white text-xl font-bold italic">&quot;Sentir a natureza faz viajar neste mundo!&quot;</p>
            </div>
          </div>
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-bold text-terra-green mb-4 flex items-center gap-3">
                <Target className="text-terra-lime" /> Nossa Missão
              </h2>
              <p className="text-gray-600 italic text-lg border-l-4 border-terra-lime pl-4">
                &quot;Transmitir aos visitantes a importância de uma alimentação saudável.&quot;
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
                      <li>• Atividade &quot;Cozinha da Turminha Saudável&quot;</li>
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
                      <li className="flex items-center gap-2">💧 Roda d&apos;água</li>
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
            <h4 className="text-2xl font-bold">1 Cortesia</h4>
            <p className="text-sm text-terra-lime/80 uppercase tracking-widest">A cada 15 pagantes</p>
          </div>
          <div className="space-y-2">
            <Users className="mx-auto text-terra-lime mb-2" size={32} />
            <h4 className="text-2xl font-bold">1 Monitor</h4>
            <p className="text-sm text-terra-lime/80 uppercase tracking-widest">Cada 20/25 alunos</p>
          </div>
        </div>
      </section>

      {/* CTA Pré-Agendamento */}
      <section className="py-16 bg-white text-center px-4">
        <div className="max-w-2xl mx-auto bg-emerald-50/70 border border-emerald-200 rounded-3xl p-8 sm:p-10 shadow-sm space-y-5">
          <h3 className="text-2xl sm:text-3xl font-bold text-terra-green">
            Pronto para agendar sua visita escolar?
          </h3>
          <p className="text-gray-600 text-sm sm:text-base">
            Consulte as datas liberadas e preencha a ficha de pré-agendamento pedagógico online.
          </p>
          <button
            type="button"
            onClick={onAgendeClick}
            className="bg-terra-green hover:bg-terra-lime text-white px-8 py-4 rounded-full font-bold text-base shadow-xl transition-all inline-flex items-center gap-2 transform hover:scale-105"
          >
            <CalendarCheck size={20} /> PRÉ-AGENDAMENTO <ChevronRight size={18} />
          </button>
        </div>
      </section>
    </div>
  );
};

export default Programs;
