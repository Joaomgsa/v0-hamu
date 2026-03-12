import { Timer, ShieldCheck, Zap, BookOpen, Brain } from "lucide-react"

const highlights = [
  {
    icon: Timer,
    stat: "–60%",
    title: "Redução de tempo operacional",
    desc: "Fim do controle manual de prazos em planilhas. Automação de alertas, registros e relatórios libera sua equipe para trabalho estratégico.",
    color: "text-primary",
    bg: "bg-secondary",
  },
  {
    icon: ShieldCheck,
    stat: "Zero",
    title: "Perda de prazo",
    desc: "Alertas multi-canal por e-mail, SMS e push com antecedência configurável por tipo de ato e por perfil de usuário.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/15",
  },
  {
    icon: Zap,
    stat: "< 3s",
    title: "Carregamento do dashboard",
    desc: "Performance garantida para até 500 processos ativos simultâneos. Arquitetura otimizada para operações de grande volume.",
    color: "text-amber-400",
    bg: "bg-amber-500/15",
  },
  {
    icon: BookOpen,
    stat: "Sempre",
    title: "Jurisprudência atualizada",
    desc: "Base de decisões do TST, TRTs e varas trabalhistas atualizada diariamente, integrada ao score de risco preditivo.",
    color: "text-blue-400",
    bg: "bg-blue-500/15",
  },
  {
    icon: Brain,
    stat: "IA",
    title: "Score preditivo de risco",
    desc: "Modelo de IA treinado com mais de 200 mil decisões trabalhistas para prever o risco e o valor provável de cada processo.",
    color: "text-violet-400",
    bg: "bg-violet-500/15",
  },
]

export function ValueHighlights() {
  return (
    <section id="beneficios" className="bg-muted/50 py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 mb-3 px-3 py-1.5 rounded-full bg-card border border-border text-xs font-semibold text-primary uppercase tracking-widest">
              Resultados comprovados
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground text-balance">
              Impacto real para equipes jurídicas
            </h2>
            <p className="text-muted-foreground mt-3 leading-relaxed text-pretty">
              LawTech Brasil foi construída por advogados para advogados. Cada funcionalidade nasceu
              de um problema real de operações jurídicas em empresas brasileiras.
            </p>
          </div>
          <div className="flex gap-8 shrink-0">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">+180</div>
              <div className="text-xs text-muted-foreground mt-0.5">empresas ativas</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">98%</div>
              <div className="text-xs text-muted-foreground mt-0.5">satisfação dos clientes</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">R$ 2 bi</div>
              <div className="text-xs text-muted-foreground mt-0.5">em risco gerenciado</div>
            </div>
          </div>
        </div>

        {/* Cards — 5 columns on lg */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {highlights.map((h) => (
            <div key={h.title} className="bg-card rounded-xl border border-border p-6 card-hover">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${h.bg} mb-4`}>
                <h.icon className={`w-5 h-5 ${h.color}`} />
              </div>
              <div className={`text-3xl font-bold mb-1 ${h.color}`}>{h.stat}</div>
              <h3 className="text-sm font-semibold text-foreground mb-2">{h.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{h.desc}</p>
            </div>
          ))}
        </div>

        {/* Testimonial strip */}
        <div className="mt-10 bg-card rounded-xl border border-border p-6 lg:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center gap-6">
            <div className="lg:border-r lg:border-border lg:pr-8 lg:mr-2 shrink-0">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                CF
              </div>
            </div>
            <div>
              <p className="text-foreground font-medium leading-relaxed text-pretty">
                &ldquo;Antes perdíamos horas toda semana atualizando planilhas e ligando para escritórios. Com a LawTech
                Brasil, toda a carteira está na tela em segundos. Reduzimos 65% do trabalho operacional no primeiro trimestre.&rdquo;
              </p>
              <div className="mt-3 flex items-center gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">Dra. Cristiane Fontes</p>
                  <p className="text-xs text-muted-foreground">Gerente Jurídico · Grupo Marfrig</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
