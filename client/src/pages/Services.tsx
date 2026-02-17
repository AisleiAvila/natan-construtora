import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Hammer, ArrowRight, Filter } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Services() {
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [selectedType, setSelectedType] = useState<string | undefined>();

  const { data: services = [], isLoading: servicesLoading } = trpc.services.list.useQuery({
    categoryId: selectedCategory,
    serviceType: selectedType as any,
  });

  const { data: categories = [] } = trpc.categories.list.useQuery();

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b border-border shadow-sm">
        <div className="container flex items-center justify-between py-4">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <Hammer className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold">Natan Construtora</span>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/contact">
              <Button className="btn-outline text-sm">Contato</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Header */}
      <section className="section-padding bg-pattern">
        <div className="container space-y-4">
          <h1 className="text-5xl font-bold">Nossos Serviços</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Explore nossa ampla gama de serviços residenciais profissionais
          </p>
        </div>
      </section>

      {/* Filters and Services */}
      <section className="section-padding">
        <div className="container">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar Filters */}
            <div className="lg:col-span-1">
              <div className="bg-card rounded-lg p-6 shadow-softer sticky top-24 space-y-6">
                <div className="flex items-center gap-2">
                  <Filter className="w-5 h-5 text-primary" />
                  <h3 className="font-bold text-lg">Filtros</h3>
                </div>

                {/* Type Filter */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">Tipo de Serviço</h4>
                  <div className="space-y-2">
                    <button
                      onClick={() => setSelectedType(undefined)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${
                        selectedType === undefined
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/30 text-foreground hover:bg-muted/50"
                      }`}
                    >
                      Todos
                    </button>
                    <button
                      onClick={() => setSelectedType("fixed_price")}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${
                        selectedType === "fixed_price"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/30 text-foreground hover:bg-muted/50"
                      }`}
                    >
                      Preço Fixo
                    </button>
                    <button
                      onClick={() => setSelectedType("custom_quote")}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${
                        selectedType === "custom_quote"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/30 text-foreground hover:bg-muted/50"
                      }`}
                    >
                      Orçamento
                    </button>
                  </div>
                </div>

                {/* Category Filter */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">Categorias</h4>
                  <div className="space-y-2">
                    <button
                      onClick={() => setSelectedCategory(undefined)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${
                        selectedCategory === undefined
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/30 text-foreground hover:bg-muted/50"
                      }`}
                    >
                      Todas
                    </button>
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${
                          selectedCategory === category.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted/30 text-foreground hover:bg-muted/50"
                        }`}
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedCategory(undefined);
                    setSelectedType(undefined);
                  }}
                  className="w-full px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-muted/30 transition-colors"
                >
                  Limpar Filtros
                </button>
              </div>
            </div>

            {/* Services Grid */}
            <div className="lg:col-span-3">
              {servicesLoading ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="bg-card rounded-lg p-6 animate-pulse">
                      <div className="bg-muted h-48 rounded-lg mb-4"></div>
                      <div className="bg-muted h-6 rounded w-3/4 mb-2"></div>
                      <div className="bg-muted h-4 rounded w-full"></div>
                    </div>
                  ))}
                </div>
              ) : services.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">Nenhum serviço encontrado com esses filtros</p>
                  <button
                    onClick={() => {
                      setSelectedCategory(undefined);
                      setSelectedType(undefined);
                    }}
                    className="btn-primary"
                  >
                    Ver Todos os Serviços
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {services.map((service) => (
                    <Link key={service.id} href={`/service/${service.slug}`}>
                      <Card className="card-minimal h-full flex flex-col cursor-pointer group">
                        {service.imageUrl && (
                          <div className="w-full h-48 bg-muted rounded-lg mb-4 overflow-hidden">
                            <img
                              src={service.imageUrl}
                              alt={service.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}

                        <div className="space-y-3 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                              {service.name}
                            </h3>
                            <Badge
                              className={
                                service.serviceType === "fixed_price"
                                  ? "bg-primary/20 text-primary"
                                  : "bg-secondary/20 text-secondary-foreground"
                              }
                            >
                              {service.serviceType === "fixed_price" ? "Preço Fixo" : "Orçamento"}
                            </Badge>
                          </div>

                          <p className="text-sm text-muted-foreground line-clamp-2">{service.description}</p>

                          {service.serviceType === "fixed_price" && service.price && (
                            <div className="pt-2 border-t border-border">
                              <p className="text-lg font-bold text-primary">
                                €{parseFloat(service.price as any).toFixed(2)}
                              </p>
                            </div>
                          )}

                          <div className="pt-4">
                            <Button className="w-full btn-outline gap-2 group-hover:bg-primary group-hover:text-primary-foreground">
                              Ver Detalhes
                              <ArrowRight className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-secondary text-secondary-foreground">
        <div className="container text-center space-y-6">
          <h2 className="text-4xl font-bold">Não Encontrou o Que Procura?</h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Oferecemos muitos outros serviços personalizados. Contacte-nos para discutir suas necessidades específicas.
          </p>
          <Link href="/contact">
            <Button className="bg-secondary-foreground text-secondary hover:bg-opacity-90 gap-2">
              Solicitar Orçamento Personalizado
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>&copy; 2026 Natan Construtora. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
