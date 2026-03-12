'use client';

import { ArrowRight, FileText, Clock, CheckCircle2, BarChart3 } from 'lucide-react';
import { Card } from '@/components/ui/card';

export function WorkflowSection() {
  const steps = [
    {
      number: '01',
      title: 'Ingesta de Processos',
      description: 'Importe automaticamente dados de tribunais via API integrada ou upload em lote. Sincronize processos cadastrados.',
      icon: FileText,
      details: 'OCR + IA para extração de dados'
    },
    {
      number: '02',
      title: 'Análise & Priorização',
      description: 'Análise automática de risco, identificação de prazos críticos, priorização por impacto financeiro e urgência.',
      icon: BarChart3,
      details: 'ML para risk scoring'
    },
    {
      number: '03',
      title: 'Gestão de Prazos',
      description: 'Alertas configuráveis, timeline visual de cada processo, automação de notificações via email/SMS/Slack.',
      icon: Clock,
      details: '24h antes de prazos críticos'
    },
    {
      number: '04',
      title: 'Compliance & Auditoria',
      description: 'Documentação automática, trilha de auditoria completa, conformidade com LGPD, sigilo profissional garantido.',
      icon: CheckCircle2,
      details: 'Encriptação end-to-end'
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-background via-background to-secondary/20">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-balance mb-4 text-foreground">
            Fluxo de Trabalho Inteligente
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Do ingresso do processo até a resolução: automação, inteligência e conformidade em cada etapa
          </p>
        </div>

        <div className="relative">
          {/* Conexão visual entre steps */}
          <div className="hidden lg:block absolute left-0 right-0 top-1/2 h-1 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 transform -translate-y-1/2" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="flex flex-col">
                  <Card className="flex-1 p-6 border border-border hover:border-primary/50 transition-colors card-hover bg-card">
                    <div className="flex items-start justify-between mb-4">
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/15 text-primary font-bold text-sm">
                        {step.number}
                      </div>
                      <Icon className="w-6 h-6 text-primary opacity-60" />
                    </div>

                    <h3 className="text-xl font-semibold text-foreground mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      {step.description}
                    </p>

                    <div className="inline-block px-3 py-1.5 rounded-md bg-primary/10 text-primary text-xs font-medium">
                      {step.details}
                    </div>
                  </Card>

                  {idx < steps.length - 1 && (
                    <div className="hidden lg:flex justify-center py-4">
                      <ArrowRight className="w-5 h-5 text-primary/40 rotate-90" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <p className="text-muted-foreground mb-4">
            Todos os dados criptografados e sincronizados em tempo real
          </p>
          <div className="inline-flex items-center gap-2 text-sm font-medium text-primary">
            Integração com Tribunais, CNJ e Jus
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </section>
  );
}
