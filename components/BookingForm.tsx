
import React, { useState, useEffect } from 'react';
// Added Utensils to the lucide-react imports
import { Send, Calculator, BookOpen, UserCircle, CheckCircle, Info, Leaf, Utensils } from 'lucide-react';
import { BookingData } from '../types';
import SignaturePad from './SignaturePad';

const BookingForm: React.FC = () => {
  const [formData, setFormData] = useState<Partial<BookingData>>({
    agenciaOuDireto: 'Agência',
    numPrevistos: { alunos: 0, professores: 0, monitores: 0, motoristas: 0 },
    numReais: { alunos: 0, WHprofessores: 0, monitores: 0, motoristas: 0 },
    valoresCombinados: { alunos: 0, professores: 0, monitores: 0, motoristas: 0 },
    valoresPagos: { alunos: 0, professores: 0, total: 0 },
    formaPagamento: 'Depósito',
    bandejaLegumes: 'NÃO'
  });
  const [submitted, setSubmitted] = useState(false);

  // Auto-calculate Total in Valores Pagos
  useEffect(() => {
    const total = (formData.valoresPagos?.alunos || 0) + (formData.valoresPagos?.professores || 0);
    setFormData(prev => ({
      ...prev,
      valoresPagos: {
        ...prev.valoresPagos!,
        total
      }
    }));
  }, [formData.valoresPagos?.alunos, formData.valoresPagos?.professores]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNestedChange = (category: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [category]: {
        ...(prev[category as keyof typeof prev] as any),
        [field]: Number(value)
      }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form Submitted:", formData);
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const logoUrl = "https://fazendaituau.com.br/wp-content/uploads/2025/01/logotipo-terra.jpg";

  if (submitted) {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 text-center animate-fadeIn">
        <div className="w-24 h-24 bg-terra-lime/20 rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle className="text-terra-lime" size={60} />
        </div>
        <h2 className="text-4xl font-bold text-terra-green mb-4">Solicitação Enviada!</h2>
        <p className="text-gray-600 text-lg mb-8 max-w-lg mx-auto">
          Obrigado, {formData.responsavel}! Recebemos sua solicitação de pré-agendamento completa. 
          Entraremos em contato em breve para confirmar os detalhes.
        </p>
        <button 
          onClick={() => setSubmitted(false)}
          className="bg-terra-green text-white px-8 py-3 rounded-full font-bold hover:bg-terra-lime transition-colors"
        >
          Enviar Outra Solicitação
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        {/* Form Header */}
        <div className="bg-terra-green p-8 text-white text-center">
          <div className="bg-white p-3 rounded-2xl inline-block mb-4 shadow-xl">
            <img src={logoUrl} alt="Logo" className="h-20 mx-auto" />
          </div>
          <h1 className="text-3xl font-bold uppercase tracking-wider">VOUCHER - Solicitação de Pré-Agendamento</h1>
          <p className="text-terra-lime font-accent mt-2">Fazenda Ituau - Terra de Gigantes</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-12">
          
          {/* Section 1: Basic Info */}
          <div className="space-y-6">
            <h3 className="flex items-center gap-2 text-xl font-bold text-terra-green border-b pb-2">
              <UserCircle size={24} className="text-terra-lime" /> Informações Básicas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Data do Agendamento</label>
                <input required type="date" name="dataAgendamento" onChange={handleInputChange} className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors" />
              </div>
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Origem</label>
                <div className="flex gap-6 py-2">
                   <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="agenciaOuDireto" value="Agência" checked={formData.agenciaOuDireto === 'Agência'} onChange={handleInputChange} className="text-terra-lime focus:ring-terra-lime" />
                      <span className="text-sm text-gray-600">Agência</span>
                   </label>
                   <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="agenciaOuDireto" value="Direto" checked={formData.agenciaOuDireto === 'Direto'} onChange={handleInputChange} className="text-terra-lime focus:ring-terra-lime" />
                      <span className="text-sm text-gray-600">Direto</span>
                   </label>
                </div>
              </div>
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Nome do Responsável</label>
                <input required type="text" name="responsavel" onChange={handleInputChange} placeholder="Nome completo" className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors" />
              </div>
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Telefone</label>
                <input required type="tel" name="telefone" onChange={handleInputChange} placeholder="(00) 00000-0000" className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors" />
              </div>
              <div className="flex flex-col md:col-span-2">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">E-mail</label>
                <input required type="email" name="email" onChange={handleInputChange} placeholder="email@exemplo.com" className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors" />
              </div>
              <div className="flex flex-col md:col-span-2">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Nome da Escola</label>
                <input required type="text" name="nomeEscola" onChange={handleInputChange} className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors" />
              </div>
            </div>
          </div>

          {/* Section 2: Package & Numbers */}
          <div className="space-y-6">
            <h3 className="flex items-center gap-2 text-xl font-bold text-terra-green border-b pb-2">
              <BookOpen size={24} className="text-terra-lime" /> Pacote e Quantidades
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Pacote Escolhido</label>
                <select name="pacoteEscolhido" onChange={handleInputChange} className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors">
                  <option value="">Selecione...</option>
                  <option value="Fundamental - Meio Período">Fundamental - Meio Período</option>
                  <option value="Fundamental - Integral">Fundamental - Integral</option>
                  <option value="Infantil - Meio Período">Infantil - Meio Período</option>
                  <option value="Infantil - Integral">Infantil - Integral</option>
                </select>
              </div>
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Horário</label>
                <input type="text" name="horario" onChange={handleInputChange} placeholder="ex: 08:30 às 16:30" className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors" />
              </div>
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Faixa Etária</label>
                <input type="text" name="faixaEtaria" onChange={handleInputChange} placeholder="ex: 4 a 6 anos" className="border-b-2 border-gray-200 focus:border-terra-lime outline-none py-2 transition-colors" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                <h4 className="text-sm font-bold text-gray-700 uppercase mb-4 text-center">Números Previstos</h4>
                <div className="grid grid-cols-2 gap-4">
                  {['alunos', 'professores', 'monitores', 'motoristas'].map(field => (
                    <div key={field} className="flex flex-col">
                      <label className="text-[10px] font-bold text-gray-400 uppercase mb-1">{field}</label>
                      <input 
                        type="number" 
                        onChange={(e) => handleNestedChange('numPrevistos', field, e.target.value)}
                        className="bg-white border border-gray-200 rounded-lg p-2 text-center focus:border-terra-lime outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-100/50 p-6 rounded-2xl border border-gray-200">
                <h4 className="text-sm font-bold text-gray-400 uppercase mb-4 text-center">Números Reais (No dia)</h4>
                <div className="grid grid-cols-2 gap-4">
                  {['alunos', 'professores', 'monitores', 'motoristas'].map(field => (
                    <div key={field} className="flex flex-col">
                      <label className="text-[10px] font-bold text-gray-300 uppercase mb-1">{field}</label>
                      <input 
                        type="number" 
                        onChange={(e) => handleNestedChange('numReais', field, e.target.value)}
                        className="bg-white/50 border border-gray-200 rounded-lg p-2 text-center focus:border-terra-lime outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Financials */}
          <div className="space-y-6">
            <h3 className="flex items-center gap-2 text-xl font-bold text-terra-green border-b pb-2">
              <Calculator size={24} className="text-terra-lime" /> Valores e Pagamento
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               <div className="bg-terra-green/5 p-6 rounded-2xl border border-terra-green/10 col-span-1 md:col-span-2">
                  <h4 className="text-xs font-bold text-gray-400 uppercase mb-4">Valores Combinados (Unitário R$)</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {['alunos', 'professores', 'monitores', 'motoristas'].map(field => (
                      <div key={field} className="flex flex-col">
                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-1">{field}</label>
                        <input 
                          type="number" 
                          onChange={(e) => handleNestedChange('valoresCombinados', field, e.target.value)}
                          className="border-b-2 border-terra-green/20 p-2 text-terra-green font-bold focus:border-terra-lime outline-none bg-transparent"
                          placeholder="0.00"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 flex flex-col">
                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-1">Cortesias Combinadas</label>
                    <input type="text" name="cortesias" onChange={handleInputChange} className="border-b-2 border-terra-green/20 p-2 outline-none focus:border-terra-lime bg-transparent" placeholder="ex: 1 a cada 15 pagantes" />
                  </div>
               </div>

               <div className="bg-gray-100 p-6 rounded-2xl border border-gray-200">
                  <h4 className="text-xs font-bold text-gray-400 uppercase mb-4 text-center">Valores Pagos (No dia)</h4>
                  <div className="space-y-4">
                    {['alunos', 'professores'].map(field => (
                      <div key={field} className="flex flex-col">
                        <label className="text-[10px] font-bold text-gray-300 uppercase mb-1">{field}</label>
                        <input 
                          type="number" 
                          onChange={(e) => handleNestedChange('valoresPagos', field, e.target.value)}
                          className="bg-white/50 border border-gray-200 rounded-lg p-2 text-center focus:border-terra-lime outline-none"
                          placeholder="0.00"
                        />
                      </div>
                    ))}
                    <div className="pt-4 border-t border-gray-300">
                       <label className="text-[10px] font-bold text-terra-green uppercase mb-1">TOTAL</label>
                       <div className="text-xl font-black text-terra-green text-center">
                          R$ {formData.valoresPagos?.total?.toFixed(2) || "0.00"}
                       </div>
                    </div>
                  </div>
               </div>
            </div>

            <div className="flex flex-col">
              <label className="text-xs font-bold text-gray-500 uppercase mb-3">Forma de Pagamento</label>
              <div className="flex flex-wrap gap-6">
                {['Dinheiro', 'Cheque', 'Depósito'].map(method => (
                  <label key={method} className="flex items-center gap-2 cursor-pointer bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 hover:border-terra-lime transition-colors">
                    <input 
                      type="radio" 
                      name="formaPagamento" 
                      value={method} 
                      checked={formData.formaPagamento === method}
                      onChange={handleInputChange}
                      className="text-terra-lime focus:ring-terra-lime"
                    />
                    <span className="text-sm font-bold text-gray-600">{method}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Section 4: Services Combined */}
          <div className="space-y-6">
             <h3 className="flex items-center gap-2 text-xl font-bold text-terra-green border-b pb-2">
              <Leaf size={24} className="text-terra-lime" /> Serviços Combinados
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
                  <h4 className="text-sm font-bold text-amber-900 mb-2 uppercase flex items-center gap-2">
                     <Info size={16} /> Atividades
                  </h4>
                  <p className="text-xs text-amber-800 italic leading-relaxed">
                    As atividades variam de acordo com o pacote escolhido. <br/>
                    Essas informações encontram-se nos arquivos anexos ao e-mail enviado.
                  </p>
               </div>

               <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                  <h4 className="text-sm font-bold text-blue-900 mb-2 uppercase flex items-center gap-2">
                     <Utensils size={16} /> Bandeja de Legumes
                  </h4>
                  <div className="flex gap-4">
                     <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="bandejaLegumes" value="SIM" checked={formData.bandejaLegumes === 'SIM'} onChange={handleInputChange} className="text-blue-600 focus:ring-blue-500" />
                        <span className="text-sm font-bold text-blue-800">SIM</span>
                     </label>
                     <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="bandejaLegumes" value="NÃO" checked={formData.bandejaLegumes === 'NÃO'} onChange={handleInputChange} className="text-blue-600 focus:ring-blue-500" />
                        <span className="text-sm font-bold text-blue-800">NÃO</span>
                     </label>
                  </div>
               </div>
            </div>

            <div className="flex flex-col">
              <label className="text-xs font-bold text-gray-500 uppercase mb-2">Observações</label>
              <textarea name="observacoes" onChange={handleInputChange} rows={3} className="bg-gray-50 border border-gray-200 rounded-xl p-4 focus:border-terra-lime outline-none resize-none"></textarea>
            </div>

            <div className="flex flex-col">
              <label className="text-xs font-bold text-red-500 uppercase mb-2">Informações dos alunos com restrições alimentares ou alergias</label>
              <textarea name="restricoesAlimentares" onChange={handleInputChange} rows={4} className="bg-red-50 border border-red-100 rounded-xl p-4 focus:border-red-400 outline-none resize-none placeholder:text-red-300" placeholder="Descreva aqui nomes e tipos de restrições conforme destacado na planilha..."></textarea>
            </div>
          </div>

          {/* Section 5: Signatures */}
          <div className="space-y-12 pt-8 border-t">
            <SignaturePad 
              label="ASSINATURA (Confirmação da data e aceite dos termos)" 
              onSave={(data) => setFormData(prev => ({ ...prev, assinaturaConfirmacao: data }))} 
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <SignaturePad 
                label="ASSINATURA (Na data do evento)" 
                onSave={(data) => setFormData(prev => ({ ...prev, assinaturaEvento: data }))} 
              />
              <div className="flex flex-col justify-end items-center pb-8 border-b-2 border-gray-300">
                 <p className="text-sm font-black text-terra-green uppercase">TERRA DE GIGANTES</p>
                 <p className="text-[10px] text-gray-400">Assinatura do Responsável Local</p>
              </div>
            </div>
          </div>

          <div className="text-center bg-gray-50 p-6 rounded-2xl">
            <p className="text-sm text-gray-500 mb-6 italic">
              Por gentileza, confirmar as informações acima e enviar para o e-mail fazendaituau@uol.com.br. 
              Os quadros destacados em cinza serão revisados no dia da visita.
            </p>
            <button 
              type="submit"
              className="bg-terra-green hover:bg-terra-lime text-white px-12 py-4 rounded-full font-bold text-lg shadow-xl transition-all flex items-center gap-2 mx-auto transform hover:scale-105"
            >
              ENVIAR FORMULÁRIO COMPLETO <Send size={20} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;
