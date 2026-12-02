import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'header' | 'mobile' }> = ({
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'mobile'
            ? 'w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-terra-lime text-white text-sm font-bold shadow-md hover:opacity-95 transition'
            : 'flex items-center gap-1.5 rounded-full bg-terra-lime px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-white hover:text-terra-green transition-colors whitespace-nowrap'
        }
      >
        <Download size={15} />
        <span>Instalar App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'mobile'
              ? 'w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 text-white text-sm font-bold hover:bg-terra-lime transition'
              : 'flex items-center gap-1.5 rounded-full border border-white/40 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/15 transition-colors whitespace-nowrap'
          }
        >
          <Download size={14} />
          <span>Instalar App</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl text-gray-800">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-terra-green">
                  Instalar no iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                  aria-label="Fechar"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed space-y-2">
                <span className="block">
                  1. Toque no botão <strong className="inline-flex items-center gap-1">Compartilhar <Share size={13} /></strong> na barra do Safari.
                </span>
                <span className="block">
                  2. Role para baixo e toque em <strong>Adicionar à Tela de Início</strong>.
                </span>
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-terra-green py-2.5 text-sm font-bold text-white hover:bg-terra-lime transition-colors"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
