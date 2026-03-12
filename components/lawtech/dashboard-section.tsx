"use client"

import {
  TrendingUp,
  AlertTriangle,
  CalendarDays,
  DollarSign,
  CheckCircle2,
  Activity,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Bell,
  FileWarning,
  Scale,
} from "lucide-react"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"

// ─── Data ─────────────────────────────────────────────────────────────────────

const evolucaoData = [
  { mes: "Set", processos: 201 },
  { mes: "Out", processos: 212 },
  { mes: "Nov", processos: 219 },
  { mes: "Dez", processos: 228 },
  { mes: "Jan", processos: 235 },
  { mes: "Fev", processos: 241 },
  { mes: "Mar", processos: 248 },
]

const statusData = [
  { status: "Em andamento", total: 142 },
  { status: "Ag. prazo", total: 48 },
  { status: "Audiência", total: 27 },
  { status: "Em recurso", total: 19 },
  { status: "Acordo", total: 12 },
]

const proximosPrazos = [
  {
    id: 1,
    tipo: "Contestação",
    parte: "Bradesco S.A.",
    prazo: "Hoje 18h",
    status: "critical",
  },
  {
    id: 2,
    tipo: "Recurso Ordinário",
    parte: "Vale S.A.",
    prazo: "Amanhã",
    status: "warning",
  },
  {
    id: 3,
    tipo: "Contrarrazões",
    parte: "Petrobras",
    prazo: "15/03",
    status: "normal",
  },
  {
    id: 4,
    tipo: "Manifestação",
    parte: "Embraer S.A.",
    prazo: "18/03",
    status: "normal",
  },
  {
    id: 5,
    tipo: "Recurso Adesivo",
    parte: "BRF S.A.",
    prazo: "20/03",
    status: "warning",
  },
]

const processosRecentes = [
  {
    numero: "0001234-12.2024.5.02.0001",
    reclamante: "João M. Silva",
    vara: "3ª Vara Trab. SP",
    status: "Em andamento",
    prazo: "15/03",
    risco: "Alto",
  },
  {
    numero: "0002891-78.2024.5.02.0015",
    reclamante: "Maria A. Santos",
    vara: "8ª Vara Trab. SP",
    status: "Ag. audiência",
    prazo: "20/03",
    risco: "Médio",
  },
  {
    numero: "0003102-45.2023.5.04.0001",
    reclamante: "Carlos R. Lima",
    vara: "2ª Vara Trab. RJ",
    status: "Em recurso",
    prazo: "12/03",
    risco: "Baixo",
  },
  {
    numero: "0004567-90.2024.5.15.0003",
    reclamante: "Ana P. Costa",
    vara: "5ª Vara Trab. MG",
    status: "Acordo",
    prazo: "22/03",
    risco: "Médio",
  },
  {
    numero: "0005123-11.2024.5.02.0022",
    reclamante: "Pedro H. Nunes",
    vara: "12ª Vara Trab. SP",
    status: "Em andamento",
    prazo: "18/03",
    risco: "Alto",
  },
]

const alertas = [
  {
    id: 1,
    nivel: "critical",
    titulo: "2 prazos vencem hoje",
    desc: "Contestação e Recurso Ordinário",
    icon: FileWarning,
  },
  {
    id: 2,
    nivel: "warning",
    titulo: "3 audiências amanhã",
    desc: "1ª Vara SP, 3ª Vara RJ e 5ª Vara MG",
    icon: CalendarDays,
  },
  {
    id: 3,
    nivel: "warning",
    titulo: "8 processos com risco elevado",
    desc: "Score acima de 80/100",
    icon: AlertTriangle,
  },
  {
    id: 4,
    nivel: "normal",
    titulo: "12 documentos pendentes",
    desc: "Aguardando assinatura OAB",
    icon: Bell,
  },
]

// ─── Sub-components ────────────────────────────────────────────────────────────

interface KpiCardProps {
  title: string
  value: string
  subtitle: string
  trend?: string
  trendUp?: boolean
  icon: React.ElementType
  status?: "normal" | "warning" | "critical"
}

function KpiCard({ title, value, subtitle, trend, trendUp, icon: Icon, status = "normal" }: KpiCardProps) {
  const statusRing =
    status === "critical"
      ? "border-l-4 border-l-red-500"
      : status === "warning"
      ? "border-l-4 border-l-amber-500"
      : "border-l-4 border-l-primary"

  return (
    <div className={`bg-card rounded-xl border border-border p-5 card-hover ${statusRing}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        </div>
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
            status === "critical"
              ? "bg-red-500/15 text-red-400"
              : status === "warning"
              ? "bg-amber-500/15 text-amber-400"
              : "bg-secondary text-primary"
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>
      {trend && (
        <div
          className={`mt-3 flex items-center gap-1 text-xs font-medium ${
            trendUp ? "text-emerald-400" : "text-red-400"
          }`}
        >
          {trendUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
          {trend}
        </div>
      )}
    </div>
  )
}

const prazoStatusClasses: Record<string, string> = {
  critical: "bg-red-500/15 text-red-400 border border-red-500/30",
  warning: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  normal: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
}
const prazoStatusLabels: Record<string, string> = {
  critical: "Crítico",
  warning: "Atenção",
  normal: "Normal",
}

const riscoClasses: Record<string, string> = {
  Alto: "bg-red-500/15 text-red-400",
  Médio: "bg-amber-500/15 text-amber-400",
  Baixo: "bg-emerald-500/15 text-emerald-400",
}

const statusProcessoClasses: Record<string, string> = {
  "Em andamento": "bg-blue-500/15 text-blue-400",
  "Ag. audiência": "bg-amber-500/15 text-amber-400",
  "Em recurso": "bg-violet-500/15 text-violet-400",
  "Acordo": "bg-emerald-500/15 text-emerald-400",
}

// ─── Main component ────────────────────────────────────────────────────────────

export function DashboardSection() {
  return (
    <section id="dashboard" className="bg-muted/50 py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Scale className="w-4 h-4 text-primary" />
              <span className="text-xs font-semibold text-primary uppercase tracking-widest">
                Dashboard Executivo
              </span>
            </div>
            <h2 className="text-2xl lg:text-3xl font-bold text-foreground">
              Visão completa da sua carteira jurídica
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Dados em tempo real · Matriz SP · Atualizado há 2 minutos
            </p>
          </div>
          <button className="hidden sm:inline-flex items-center gap-1.5 text-sm text-primary font-medium hover:underline">
            Acessar dashboard completo
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* KPI Cards — 6 across */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          <KpiCard
            title="Processos Ativos"
            value="248"
            subtitle="carteira total"
            trend="+12 este mês"
            trendUp={true}
            icon={Activity}
            status="normal"
          />
          <KpiCard
            title="Prazos Críticos Hoje"
            value="7"
            subtitle="3 críticos · 4 atenção"
            trend="+2 vs ontem"
            trendUp={false}
            icon={AlertTriangle}
            status="critical"
          />
          <KpiCard
            title="Audiências na Semana"
            value="14"
            subtitle="próxima: amanhã 14h"
            trend="+3 vs semana ant."
            trendUp={true}
            icon={CalendarDays}
            status="warning"
          />
          <KpiCard
            title="Valor Total em Risco"
            value="R$ 3,4 mi"
            subtitle="carteira ativa"
            trend="+8% vs mês ant."
            trendUp={false}
            icon={DollarSign}
            status="warning"
          />
          <KpiCard
            title="Taxa de Êxito"
            value="82%"
            subtitle="meta: 85%"
            trend="+2pp vs trim. ant."
            trendUp={true}
            icon={CheckCircle2}
            status="normal"
          />
          <KpiCard
            title="Score Médio de Risco"
            value="74/100"
            subtitle="moderado"
            trend="–1 vs mês ant."
            trendUp={true}
            icon={TrendingUp}
            status="warning"
          />
        </div>

        {/* Charts row */}
        <div className="grid lg:grid-cols-5 gap-6">
          {/* Line chart */}
          <div className="lg:col-span-3 bg-card rounded-xl border border-border p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Evolução de Processos</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Set/2024 – Mar/2025</p>
              </div>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/15 px-2 py-1 rounded-full">
                +23% acumulado
              </span>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={evolucaoData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "#7a95ad" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#7a95ad" }} tickLine={false} axisLine={false} domain={[190, 260]} />
                <Tooltip
                  contentStyle={{
                    background: "#1a2a3a",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#e2eaf0",
                  }}
                  formatter={(v) => [`${v} processos`, "Ativos"]}
                />
                <Line
                  type="monotone"
                  dataKey="processos"
                  stroke="#5bafd4"
                  strokeWidth={2.5}
                  dot={{ fill: "#5bafd4", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bar chart */}
          <div className="lg:col-span-2 bg-card rounded-xl border border-border p-5">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-foreground">Processos por Status</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Distribuição atual da carteira</p>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={statusData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#7a95ad" }} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="status"
                  tick={{ fontSize: 11, fill: "#7a95ad" }}
                  tickLine={false}
                  axisLine={false}
                  width={78}
                />
                <Tooltip
                  contentStyle={{
                    background: "#1a2a3a",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#e2eaf0",
                  }}
                  formatter={(v) => [`${v} processos`, ""]}
                />
                <Bar dataKey="total" fill="#5bafd4" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom row: Prazos + Tabela + Alertas */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Próximos Prazos */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Próximos Prazos</h3>
              </div>
              <span className="text-[10px] font-semibold text-red-400 bg-red-500/15 px-2 py-0.5 rounded-full border border-red-500/30">
                2 críticos
              </span>
            </div>
            <div className="divide-y divide-border">
              {proximosPrazos.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-5 py-3 hover:bg-muted/50 transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{p.tipo}</p>
                    <p className="text-xs text-muted-foreground">{p.parte}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <span className="text-xs text-muted-foreground">{p.prazo}</span>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${prazoStatusClasses[p.status]}`}>
                      {prazoStatusLabels[p.status]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-5 py-3 border-t border-border">
              <button className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
                Ver todos os prazos <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Processos Recentes (tabela) */}
          <div className="lg:col-span-2 bg-card rounded-xl border border-border overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Processos Recentes</h3>
              </div>
              <button className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
                Ver todos <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="text-left px-5 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
                      Nº CNJ
                    </th>
                    <th className="text-left px-3 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
                      Reclamante
                    </th>
                    <th className="text-left px-3 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">
                      Vara / UF
                    </th>
                    <th className="text-left px-3 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
                      Status
                    </th>
                    <th className="text-left px-3 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
                      Prazo
                    </th>
                    <th className="text-left px-3 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
                      Risco
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {processosRecentes.map((p) => (
                    <tr key={p.numero} className="hover:bg-muted/30 transition-colors cursor-pointer">
                      <td className="px-5 py-3">
                        <span className="font-mono text-xs text-muted-foreground">
                          {p.numero.slice(0, 16)}…
                        </span>
                      </td>
                      <td className="px-3 py-3 text-sm text-foreground font-medium">{p.reclamante}</td>
                      <td className="px-3 py-3 text-xs text-muted-foreground hidden md:table-cell">{p.vara}</td>
                      <td className="px-3 py-3">
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                            statusProcessoClasses[p.status] || "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs text-muted-foreground">{p.prazo}</td>
                      <td className="px-3 py-3">
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                            riscoClasses[p.risco] || "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {p.risco}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Alertas prioritários */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Alertas Prioritários</h3>
            </div>
            <button className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
              Gerenciar alertas <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border">
            {alertas.map((a) => (
              <div key={a.id} className="flex items-start gap-3 px-5 py-4 hover:bg-muted/30 transition-colors">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    a.nivel === "critical"
                      ? "bg-red-500/15 text-red-400"
                      : a.nivel === "warning"
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-emerald-500/15 text-emerald-400"
                  }`}
                >
                  <a.icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-foreground">{a.titulo}</p>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide ${
                        a.nivel === "critical"
                          ? "bg-red-500/15 text-red-400"
                          : a.nivel === "warning"
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-emerald-500/15 text-emerald-400"
                      }`}
                    >
                      {a.nivel === "critical" ? "Crítico" : a.nivel === "warning" ? "Atenção" : "Normal"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
