import {
  ArrowRight,
  Play,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  Shield,
  ChevronRight,
} from "lucide-react"

const miniKpis = [
  { label: "Processos ativos", value: "248", trend: "+12", icon: TrendingUp, color: "text-emerald-400" },
  { label: "Prazos críticos", value: "7", trend: "hoje", icon: AlertTriangle, color: "text-red-400" },
  { label: "Taxa de êxito", value: "82%", trend: "meta: 85%", icon: CheckCircle2, color: "text-emerald-400" },
  { label: "Valor em risco", value: "R$ 3,4 mi", trend: "+8%", icon: DollarSign, color: "text-amber-400" },
]

const miniProcesses = [
  { numero: "0001234-12.2024.5.02", parte: "Bradesco S.A.", prazo: "Hoje 18h", status: "critical" },
  { numero: "0002891-78.2024.5.02", parte: "Vale S.A.", prazo: "Amanhã", status: "warning" },
  { numero: "0003102-45.2023.5.04", parte: "Petrobras", prazo: "15/03", status: "normal" },
]

const statusColors: Record<string, string> = {
  critical: "bg-red-500/20 text-red-300 border-red-500/30",
  warning: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  normal: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
}

const statusLabels: Record<string, string> = {
  critical: "Crítico",
  warning: "Atenção",
  normal: "Normal",
}

export function HeroSection() {
  return (
    <section className="hero-gradient hero-pattern relative overflow-hidden pt-16">
      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — copy & CTAs */}
          <div className="space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/20 bg-white/10 text-white/80 text-xs font-medium">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              Plataforma certificada LGPD · Numeração CNJ
              <ChevronRight className="w-3 h-3" />
            </div>

            {/* Headline */}
            <div className="space-y-4">
              <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-white leading-tight text-balance">
                Automação e controle total em
                <span className="block text-[#7ec8e3] mt-1">
                  compliance trabalhista
                </span>
              </h1>
              <p className="text-lg text-white/70 leading-relaxed max-w-lg text-pretty">
                Centralize processos judiciais, prazos, documentos, audiências, acordos e analytics
                preditivos. Do cadastro ao relatório executivo — tudo em uma única plataforma.
              </p>
            </div>

            {/* Stats inline */}
            <div className="flex flex-wrap gap-6">
              <div>
                <div className="text-2xl font-bold text-white">+2.400</div>
                <div className="text-xs text-white/60 mt-0.5">processos gerenciados</div>
              </div>
              <div className="w-px bg-white/20 self-stretch" />
              <div>
                <div className="text-2xl font-bold text-white">R$ 28 mi</div>
                <div className="text-xs text-white/60 mt-0.5">em risco monitorado</div>
              </div>
              <div className="w-px bg-white/20 self-stretch" />
              <div>
                <div className="text-2xl font-bold text-white">Zero</div>
                <div className="text-xs text-white/60 mt-0.5">prazo perdido</div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-primary font-semibold text-sm rounded-lg hover:bg-white/90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5">
                Agendar demonstração
                <ArrowRight className="w-4 h-4" />
              </button>
              <button className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white/10 border border-white/20 text-white font-semibold text-sm rounded-lg hover:bg-white/15 transition-all">
                <Play className="w-4 h-4 fill-white" />
                Ver dashboard ao vivo
              </button>
            </div>

            <p className="text-xs text-white/40">
              Sem cartão de crédito · 14 dias grátis · Suporte especializado em jurídico
            </p>
          </div>

          {/* Right — Dashboard preview card */}
          <div className="relative">
            {/* Glow effect */}
            <div className="absolute -inset-4 bg-white/5 rounded-2xl blur-xl" />

            <div className="relative bg-white/[0.07] border border-white/15 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm">
              {/* Dashboard header bar */}
              <div className="flex items-center justify-between px-4 py-3 bg-white/[0.08] border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400/70" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/70" />
                  </div>
                  <span className="text-xs text-white/50 ml-2">Dashboard · Matriz SP</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[10px] text-white/50">Ao vivo</span>
                </div>
              </div>

              {/* Mini KPI grid */}
              <div className="grid grid-cols-2 gap-px bg-white/10 border-b border-white/10">
                {miniKpis.map((kpi) => (
                  <div key={kpi.label} className="bg-white/[0.04] px-4 py-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-white/50">{kpi.label}</span>
                      <kpi.icon className={`w-3 h-3 ${kpi.color}`} />
                    </div>
                    <div className="text-xl font-bold text-white">{kpi.value}</div>
                    <div className={`text-[10px] ${kpi.color}`}>{kpi.trend}</div>
                  </div>
                ))}
              </div>

              {/* Mini chart area */}
              <div className="px-4 py-3 border-b border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-white/50 font-medium">Evolução de processos — últimos 7 meses</span>
                  <span className="text-[10px] text-emerald-400">+23% acumulado</span>
                </div>
                <div className="flex items-end gap-1.5 h-12">
                  {[201, 212, 219, 228, 235, 241, 248].map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                      <div
                        className="w-full rounded-sm bg-[#7ec8e3]/60 hover:bg-[#7ec8e3] transition-colors"
                        style={{ height: `${((val - 195) / 60) * 48}px` }}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-1">
                  {["Set", "Out", "Nov", "Dez", "Jan", "Fev", "Mar"].map((m) => (
                    <span key={m} className="text-[9px] text-white/30 flex-1 text-center">{m}</span>
                  ))}
                </div>
              </div>

              {/* Mini processes list */}
              <div className="px-4 py-3 space-y-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-white/50 font-medium uppercase tracking-wide">Próximos prazos</span>
                  <span className="text-[10px] text-primary-foreground/40">ver todos →</span>
                </div>
                {miniProcesses.map((p) => (
                  <div key={p.numero} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Clock className="w-3 h-3 text-white/30 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[10px] text-white/70 truncate font-mono">{p.numero.slice(0, 18)}…</div>
                        <div className="text-[10px] text-white/40 truncate">{p.parte}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-white/50">{p.prazo}</span>
                      <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full border ${statusColors[p.status]}`}>
                        {statusLabels[p.status]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="h-12 bg-gradient-to-b from-transparent to-background" />
    </section>
  )
}
