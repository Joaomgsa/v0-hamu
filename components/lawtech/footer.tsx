'use client';

import { Mail, Phone, MapPin, Linkedin, Twitter, Github } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-foreground/5 border-t border-border">
      {/* CTA Section */}
      <div className="bg-primary py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-foreground mb-4 text-balance">
            Pronto para transformar sua gestão jurídica?
          </h2>
          <p className="text-primary-foreground/90 mb-8 text-lg">
            Comece com uma demonstração personalizada. Sem cartão de crédito necessário.
          </p>
          <button className="inline-flex items-center gap-2 bg-primary-foreground text-primary px-8 py-3 rounded-lg font-semibold hover:bg-primary-foreground/90 transition-colors">
            Agendar Demo
            <span>→</span>
          </button>
        </div>
      </div>

      {/* Main Footer */}
      <div className="bg-background px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
            {/* Brand */}
            <div className="md:col-span-1">
              <div className="font-bold text-xl text-primary mb-4">
                LawTech Brasil
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                Transformando a gestão jurídica com tecnologia inteligente.
              </p>
              <div className="flex gap-4">
                {[
                  { icon: Linkedin, href: '#', label: 'LinkedIn' },
                  { icon: Twitter, href: '#', label: 'Twitter' },
                  { icon: Github, href: '#', label: 'GitHub' }
                ].map((social, idx) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={idx}
                      href={social.href}
                      aria-label={social.label}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Icon className="w-5 h-5" />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Produto */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Produto</h4>
              <ul className="space-y-3 text-sm">
                {['Recursos', 'Preços', 'Integrações', 'Segurança'].map((item, idx) => (
                  <li key={idx}>
                    <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Empresa */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Empresa</h4>
              <ul className="space-y-3 text-sm">
                {['Sobre', 'Blog', 'Carreiras', 'Imprensa'].map((item, idx) => (
                  <li key={idx}>
                    <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recursos */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Recursos</h4>
              <ul className="space-y-3 text-sm">
                {['Documentação', 'API', 'Status', 'Suporte'].map((item, idx) => (
                  <li key={idx}>
                    <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contato */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Contato</h4>
              <ul className="space-y-4 text-sm">
                <li className="flex gap-3">
                  <Phone className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">(11) 3000-0000</span>
                </li>
                <li className="flex gap-3">
                  <Mail className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <a href="mailto:contato@lawtech.com.br" className="text-muted-foreground hover:text-primary transition-colors">
                    contato@lawtech.com.br
                  </a>
                </li>
                <li className="flex gap-3">
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">São Paulo, Brasil</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-border pt-8">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-sm text-muted-foreground">
                © {currentYear} LawTech Brasil. Todos os direitos reservados.
              </p>
              <div className="flex gap-6 text-sm">
                <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  Política de Privacidade
                </Link>
                <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  Termos de Serviço
                </Link>
                <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  Cookies
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
