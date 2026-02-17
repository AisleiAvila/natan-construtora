import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Hammer, Wrench, Zap, Droplets, PaintBucket, Sofa, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

const serviceHighlights = [
  {
    icon: Zap,
    title: "Serviços Elétricos",
    description: "Instalações, reparações e manutenção de sistemas elétricos residenciais",
  },
  {
    icon: Droplets,
    title: "Serviços Hidráulicos",
    description: "Canalizações, reparos e instalações de sistemas de água",
  },
  {
    icon: Hammer,
    title: "Reformas",
    description: "Projetos completos de reforma e modernização de espaços",
  },
  {
    icon: PaintBucket,
    title: "Pinturas",
    description: "Acabamentos profissionais em interiores e exteriores",
  },
  {
    icon: Wrench,
    title: "Instalações",
    description: "Montagem e instalação de diversos tipos de equipamentos",
  },
  {
    icon: Sofa,
    title: "Montagem de Móveis",
    description: "Montagem profissional de móveis e estruturas",
  },
];

const values = [
  {
    title: "Qualidade",
    description: "Trabalho de excelência em cada projeto realizado",
  },
  {
    title: "Confiabilidade",
    description: "Prazos cumpridos e compromisso com o cliente",
  },
  {
    title: "Profissionalismo",
    description: "Equipe experiente e certificada",
  },
  {
    title: "Transparência",
    description: "Orçamentos claros e sem surpresas",
  },
];

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b border-border shadow-sm">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <Hammer className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold">Natan Construtora</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <Link href="/services" className="text-sm font-medium hover:text-primary transition-colors">
              Serviços
            </Link>
            <Link href="/contact" className="text-sm font-medium hover:text-primary transition-colors">
              Contato
            </Link>
            {isAuthenticated && (
              <Link href="/admin" className="text-sm font-medium hover:text-primary transition-colors">
                Admin
              </Link>
            )}
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <span className="text-sm text-muted-foreground">{user?.name}</span>
            ) : (
              <a href={getLoginUrl()} className="btn-primary text-sm">
                Entrar
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="section-padding bg-pattern relative overflow-hidden">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="space-y-2">
                <h1 className="text-5xl md:text-6xl font-bold-display text-foreground leading-tight">
                  Soluções Profissionais para Sua Casa
                </h1>
                <p className="text-lg text-muted-foreground font-light-subtitle">
                  Serviços residenciais de qualidade em toda Portugal. Da eletricidade à reforma completa, estamos aqui para transformar seu espaço.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link href="/services">
                  <Button className="btn-primary gap-2">
                    Ver Serviços
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button className="btn-outline">
                    Solicitar Orçamento
                  </Button>
                </Link>
              </div>

              <div className="pt-4 space-y-2">
                <p className="text-sm text-muted-foreground">Atendemos em:</p>
                <div className="flex flex-wrap gap-2">
                  {["Lisboa", "Porto", "Algarve", "Covilhã", "Aveiro"].map((region) => (
                    <span key={region} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                      {region}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Decorative element */}
            <div className="hidden md:flex items-center justify-center">
              <div className="relative w-80 h-80">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-3xl shape-blob"></div>
                <div className="absolute inset-8 bg-gradient-to-tr from-secondary/30 to-primary/30 rounded-3xl shape-blob"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Highlight */}
      <section className="section-padding bg-card">
        <div className="container space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold">Nossos Serviços</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Uma ampla gama de soluções para todas as suas necessidades residenciais
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {serviceHighlights.map((service, index) => {
              const Icon = service.icon;
              return (
                <Card key={index} className="card-minimal space-y-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-lg">{service.title}</h3>
                    <p className="text-sm text-muted-foreground">{service.description}</p>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="text-center pt-8">
            <Link href="/services">
              <Button className="btn-primary gap-2">
                Explorar Todos os Serviços
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="section-padding bg-background">
        <div className="container space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold">Por Que Nos Escolher</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprometidos com excelência em cada detalhe
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <div key={index} className="space-y-3 p-6 rounded-lg bg-card shadow-softer">
                <h3 className="font-bold text-lg text-primary">{value.title}</h3>
                <p className="text-sm text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-primary text-primary-foreground">
        <div className="container text-center space-y-6">
          <h2 className="text-4xl font-bold">Pronto para Começar?</h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Solicite um orçamento personalizado para seu projeto. Responderemos em até 24 horas.
          </p>
          <Link href="/services">
            <Button className="bg-primary-foreground text-primary hover:bg-opacity-90 gap-2">
              Solicitar Serviço
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="container">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Hammer className="w-5 h-5 text-primary" />
                <span className="font-bold">Natan Construtora</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Serviços residenciais profissionais em Portugal
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold">Navegação</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/services" className="text-muted-foreground hover:text-primary transition-colors">
                    Serviços
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-muted-foreground hover:text-primary transition-colors">
                    Contato
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold">Regiões</h4>
              <ul className="space-y-2 text-sm">
                <li className="text-muted-foreground">Lisboa</li>
                <li className="text-muted-foreground">Porto</li>
                <li className="text-muted-foreground">Algarve</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold">Contacto</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>Email: info@natan.pt</p>
                <p>Telefone: +351 XXX XXX XXX</p>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2026 Natan Construtora. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
