'use client';

import { Shield, Lock, Eye, BarChart4, Users, Clock, FileCheck, Server } from 'lucide-react';
import { Card } from '@/components/ui/card';

export function ComplianceSection() {
  const features = [
    {
      icon: Shield,
      title: 'LGPD Compliant',
      description: 'Conformidade total com Lei Geral de Proteção de Dados. Criptografia de dados em trânsito e em repouso.'
    },
    {
      icon: Lock,
      title: 'Sigilo Profissional',
      description: 'Dados dos processos protegidos por segredo profissional. Acesso baseado em roles e permissões granulares.'
    },
    {
      icon: Eye,
      title: 'Auditoria Completa',
      description: 'Trilha de auditoria de todas as ações. Logs imutáveis por até 7 anos para conformidade regulatória.'
    },
    {
      icon: BarChart4,
      title: 'Relatórios Regulatórios',
      description: 'Geração automática de relatórios para órgãos reguladores, CNJ e conforme solicitações do INSS/TRT.'
    },
    {
      icon: Users,
      title: 'Controle de Acesso',
      description: 'Gestão centralizada de permissões. Suporte para SSO, 2FA e integração com servidores LDAP corporativos.'
    },
    {
      icon: Clock,
      title: 'Backup Automático',
      description: 'Backups redundantes em múltiplas regiões. RPO < 1 hora, RTO < 15 minutos. Retenção por lei.'
    },
    {
      icon: FileCheck,
      title: 'Documentação Automática',
      description: 'Assinatura digital qualificada. Geração de documentos assinados conforme CNJ e OAB.'
    },
    {
      icon: Server,
      title: 'Hospedagem Segura',
      description: 'Servidores no Brasil (Lei de Localização). Infraestrutura SOC 2 Type II certificada.'
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-background to-background">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-balance mb-4 text-foreground">
            Conformidade & Segurança
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Atender a regulamentações complexas de dados jurídicos é crítico. Nós levamos a sério cada aspecto de conformidade e proteção
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <Card key={idx} className="p-6 border border-border bg-card hover:border-primary/50 transition-colors card-hover">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-accent/15 mb-4">
                  <Icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-semibold text-foreground text-lg mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </div>

        {/* Certificações */}
        <div className="mt-16 bg-secondary/40 rounded-lg border border-border p-8">
          <h3 className="text-lg font-semibold text-foreground mb-6 text-center">
            Certificações & Conformidades
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {['ISO 27001', 'SOC 2 Type II', 'LGPD', 'CNJ'].map((cert, idx) => (
              <div key={idx} className="py-3 px-4 rounded-md bg-background border border-border">
                <p className="font-medium text-foreground text-sm">{cert}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
