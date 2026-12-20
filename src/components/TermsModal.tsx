import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ShieldAlert, FileText, MapPin, Database, Scale } from 'lucide-react';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
    >
      <div
        className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-soft-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 sm:px-6 sm:py-5 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="p-2 rounded-xl bg-white/10 text-indigo-200 shrink-0">
              <Scale className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="terms-modal-title"
                className="text-base sm:text-lg font-extrabold font-display tracking-tight leading-tight"
              >
                Termos de Uso e Isenção de Responsabilidade
              </h2>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Observatório de Contratos Públicos · Última atualização: dezembro de 2026
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar termos de uso"
            className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-[13px] text-slate-600 leading-relaxed font-sans">
          <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3.5 sm:p-4 flex items-start gap-3 text-amber-900">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed">
              Ao aceder e utilizar esta aplicação, declara que leu, compreendeu e aceita integralmente estes Termos de Uso. O autor e responsável pelo projeto <strong>não assume qualquer responsabilidade</strong> pelo uso que cada utilizador faça da aplicação ou da informação apresentada.
            </p>
          </div>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
              1. Natureza Informativa e Sem Garantias
            </h3>
            <p>
              Esta aplicação é uma ferramenta independente de visualização e consulta de dados públicos, disponibilizada <strong>&ldquo;tal como está&rdquo; (&ldquo;as is&rdquo;)</strong>, sem garantias expressas ou implícitas de exatidão, atualidade, integralidade, disponibilidade contínua ou adequação a qualquer finalidade específica.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
              <Database className="w-4 h-4 text-teal-600 shrink-0" />
              2. Origem dos Dados e Classificações Automáticas
            </h3>
            <p>
              Os contratos apresentados provêm de fontes públicas externas — nomeadamente a <strong>API Aberta</strong> (<code>apiaberta.pt</code>), que sincroniza informação do <strong>Portal BASE</strong> (<code>base.gov.pt</code> / IMPIC) — ou de ficheiros CSV carregados diretamente pelo próprio utilizador.
            </p>
            <p>
              A segmentação por <strong>áreas de investimento</strong>, bem como os indicadores de conformidade (CCP) e métricas estatísticas, são calculados automaticamente através de heurísticas sobre o objeto do contrato e o código CPV. Podem conter omissões ou imprecisões, não substituindo a consulta dos documentos oficiais no Portal BASE nem aconselhamento jurídico, financeiro ou de auditoria.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
              3. Exclusão Total de Responsabilidade
            </h3>
            <p>
              Na máxima extensão permitida por lei, o autor do projeto não poderá ser responsabilizado por quaisquer danos diretos, indiretos, incidentais, consequenciais, financeiros, reputacionais ou jurídicos resultantes de:
            </p>
            <ul className="list-disc list-inside space-y-1 pl-1 text-slate-600">
              <li>Utilização, interpretação, publicação, partilha ou redistribuição dos dados ou exportações efetuadas por terceiros ou utilizadores;</li>
              <li>Decisões administrativas, comerciais, jornalísticas, legais ou pessoais baseadas na informação exibida;</li>
              <li>Erros, atrasos, falhas ou dados incompletos oriundos das fontes externas (Portal BASE / API Aberta) ou de ficheiros CSV importados;</li>
              <li>Indisponibilidade temporária, limites de pedidos (rate limits) ou descontinuação do serviço ou das APIs de terceiros.</li>
            </ul>
            <p>
              Cada utilizador é integralmente e exclusivamente responsável pelo cumprimento da legislação aplicável e pela utilização que fizer dos dados obtidos através desta aplicação.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
              4. Localização e Privacidade
            </h3>
            <p>
              A permissão de <strong>localização do dispositivo</strong> é totalmente opcional. Caso o utilizador autorize o acesso, as coordenadas aproximadas são utilizadas apenas no momento do pedido para identificar o município/distrito mais próximo e sugerir entidades públicas dessa região. Esta aplicação <strong>não guarda, não regista nem comercializa</strong> a localização ou dados pessoais do utilizador.
            </p>
            <p>
              Os ficheiros CSV importados manualmente são processados localmente no navegador. Apenas as entidades visitadas recentemente são guardadas no armazenamento local (<code>localStorage</code>) do próprio dispositivo para conveniência do utilizador.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 font-display">
              5. Alterações e Afiliação
            </h3>
            <p>
              Este projeto <strong>não possui qualquer afiliação oficial</strong> com o Governo de Portugal, IMPIC, Portal BASE, API Aberta ou qualquer entidade adjudicante. Os presentes Termos de Uso podem ser atualizados a qualquer momento sem aviso prévio.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 sm:px-6 sm:py-4 bg-slate-50 border-t border-slate-200/80 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-indigo-600 transition-colors cursor-pointer"
          >
            Compreendi e Fechar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
