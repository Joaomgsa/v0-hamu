import {
  FolderOpen,
  Clock,
  CalendarDays,
  FileSearch,
  Handshake,
  BarChart2,
  TrendingUp,
  Plug,
  ArrowRight,
} from "lucide-react"

const features = [
  {
    icon: FolderOpen,
    title: "Gestão de Processos",
    desc: "Cadastro completo com timeline de andamentos, partes, advogados responsáveis e histórico de movimentações por número CNJ.",
    badge: "Core",
    color: "bg-blue-500/15 text-blue-400",
    iconBg: "bg-blue-500/15 text-blue-400",
  },
  {
    icon: Clock,
    title: "Gestão de Prazos",
    desc: "Controle automatizado com alertas multi-canal, calendário judicial por UF e integração com TJSP, TRT e demais tribunais.",
    badge: "Core",
    color: "bg-blue-500/15 text-blue-400",
    iconBg: "bg-blue-500/15 text-blue-400",
  },
  {
    icon: CalendarDays,
    title: "Audiências",
    desc: "Agendamento de audiências, pauta de preparação, registro de resultado, ata e acompanhamento pós-audiência.",
    badge: "Novo",
    color: "bg-emerald-500/15 text-emerald-400",
    iconBg: "bg-emerald-500/15 text-emerald-400",
  },
  {
    icon: FileSearch,
    title: "Peças e Documentos com OCR",
    desc: "Upload e extração automática de dados via OCR. Organização por processo, tipo de peça e data com busca full-text.",
    badge: "IA",
    color: "bg-violet-500/15 text-violet-400",
    iconBg: "bg-violet-500/15 text-violet-400",
  },
  {
    icon: Handshake,
    title: "Acordos e Aprovações",
    desc: "Fluxo de homologação de acordos com alçadas de aprovação, cálculos de provisão e registro de pagamentos.",
    badge: "Core",
    color: "bg-blue-500/15 text-blue-400",
    iconBg: "bg-blue-500/15 text-blue-400",
  },
  {
    icon: TrendingUp,
    title: "Score de Risco Trabalhista",
    desc: "IA preditiva calcula score de risco por processo com base em jurisprudência regional, histórico e complexidade.",
    badge: "IA",
    color: "bg-violet-500/15 text-violet-400",
    iconBg: "bg-violet-500/15 text-violet-400",
  },
  {
    icon: BarChart2,
    title: "Relatórios e Exportação",
    desc: "Relatórios executivos, de provisão, de exposição financeira e exportação para Excel, PDF e PowerPoint.",
    badge: "Analytics",
    color: "bg-amber-500/15 text-amber-400",
    iconBg: "bg-amber-500/15 text-amber-400",
  },
  {
    icon: Plug,
    title: "Integrações",
    desc: "Conexão nativa com eSocial, sistemas ERP (SAP, TOTVS), sistemas de folha e APIs de tribunais via webhook.",
    badge: "API",
    color: "bg-slate-500/15 text-slate-400",
    iconBg: "bg-slate-500/15 text-slate-400",
  },
]

export function FeaturesGrid() {
  return (
    <section id="funcionalidades" className="bg-background py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 mb-3 px-3 py-1.5 rounded-full bg-secondary border border-border text-xs font-semibold text-primary uppercase tracking-widest">
            Módulos do produto
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground text-balance">
            Tudo que sua equipe jurídica precisa, em um só lugar
          </h2>
          <p className="text-muted-foreground mt-3 leading-relaxed text-pretty">
            Oito módulos integrados que cobrem do cadastro de processos ao relatório executivo,
            com inteligência artificial e automação em cada etapa.
          </p>
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className="group bg-card rounded-xl border border-border p-6 card-hover cursor-pointer"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${f.iconBg}`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${f.color}`}>
                  {f.badge}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-foreground mb-2">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              <div className="mt-4 flex items-center gap-1 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                Saiba mais <ArrowRight className="w-3 h-3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
