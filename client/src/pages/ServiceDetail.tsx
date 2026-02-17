import { useState } from "react";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Hammer, ArrowLeft, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function ServiceDetail() {
  const [, params] = useRoute("/service/:slug");
  const slug = params?.slug;

  const { data: service, isLoading: serviceLoading } = trpc.services.getBySlug.useQuery(
    { slug: slug || "" },
    { enabled: !!slug }
  );

  const { data: regions = [] } = trpc.regions.list.useQuery();

  const [formData, setFormData] = useState({
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    clientAddress: "",
    regionId: "",
    details: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const createRequest = trpc.serviceRequests.create.useMutation({
    onSuccess: () => {
      toast.success("Solicitação enviada com sucesso! Entraremos em contacto em breve.");
      setFormData({
        clientName: "",
        clientEmail: "",
        clientPhone: "",
        clientAddress: "",
        regionId: "",
        details: "",
      });
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao enviar solicitação");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!service) return;

    if (!formData.clientName || !formData.clientEmail || !formData.clientPhone || !formData.clientAddress || !formData.regionId) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    setIsSubmitting(true);
    try {
      await createRequest.mutateAsync({
        serviceId: service.id,
        regionId: parseInt(formData.regionId),
        clientName: formData.clientName,
        clientEmail: formData.clientEmail,
        clientPhone: formData.clientPhone,
        clientAddress: formData.clientAddress,
        details: formData.details,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (serviceLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-background">
        <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b border-border shadow-sm">
          <div className="container flex items-center justify-between py-4">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <Hammer className="w-6 h-6 text-primary" />
                <span className="text-xl font-bold">Natan Construtora</span>
              </div>
            </Link>
          </div>
        </nav>
        <div className="section-padding text-center">
          <h1 className="text-3xl font-bold mb-4">Serviço não encontrado</h1>
          <Link href="/services">
            <Button className="btn-primary">Voltar aos Serviços</Button>
          </Link>
        </div>
      </div>
    );
  }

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
          <Link href="/services">
            <Button className="btn-outline text-sm gap-2">
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </Button>
          </Link>
        </div>
      </nav>

      {/* Service Detail */}
      <section className="section-padding">
        <div className="container">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Service Info */}
            <div className="lg:col-span-2 space-y-6">
              {service.imageUrl && (
                <div className="w-full h-96 bg-muted rounded-lg overflow-hidden">
                  <img src={service.imageUrl} alt={service.name} className="w-full h-full object-cover" />
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <h1 className="text-4xl font-bold">{service.name}</h1>
                  <Badge
                    className={
                      service.serviceType === "fixed_price"
                        ? "bg-primary/20 text-primary"
                        : "bg-secondary/20 text-secondary-foreground"
                    }
                  >
                    {service.serviceType === "fixed_price" ? "Preço Fixo" : "Orçamento Personalizado"}
                  </Badge>
                </div>

                {service.serviceType === "fixed_price" && service.price && (
                  <div className="text-4xl font-bold text-primary">
                    €{parseFloat(service.price as any).toFixed(2)}
                  </div>
                )}

                <p className="text-lg text-muted-foreground leading-relaxed">{service.description}</p>
              </div>

              <Card className="card-minimal space-y-4">
                <h3 className="font-bold text-lg">Sobre Este Serviço</h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    Este serviço é oferecido por nossa equipe profissional e experiente. Garantimos qualidade, pontualidade e
                    satisfação em cada projeto.
                  </p>
                  {service.serviceType === "fixed_price" && (
                    <p>O preço apresentado é fixo e inclui todos os custos do serviço.</p>
                  )}
                  {service.serviceType === "custom_quote" && (
                    <p>O preço é personalizado de acordo com suas necessidades específicas. Solicite um orçamento detalhado.</p>
                  )}
                </div>
              </Card>
            </div>

            {/* Request Form */}
            <div className="lg:col-span-1">
              <Card className="card-minimal sticky top-24 space-y-6">
                <h3 className="font-bold text-lg">Solicitar Serviço</h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nome Completo *</label>
                    <Input
                      type="text"
                      placeholder="Seu nome"
                      value={formData.clientName}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email *</label>
                    <Input
                      type="email"
                      placeholder="seu@email.com"
                      value={formData.clientEmail}
                      onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Telefone *</label>
                    <Input
                      type="tel"
                      placeholder="+351 XXX XXX XXX"
                      value={formData.clientPhone}
                      onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Morada *</label>
                    <Input
                      type="text"
                      placeholder="Rua, número, cidade"
                      value={formData.clientAddress}
                      onChange={(e) => setFormData({ ...formData, clientAddress: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Região de Atendimento *</label>
                    <Select value={formData.regionId} onValueChange={(value) => setFormData({ ...formData, regionId: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma região" />
                      </SelectTrigger>
                      <SelectContent>
                        {regions.map((region) => (
                          <SelectItem key={region.id} value={region.id.toString()}>
                            {region.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Detalhes Adicionais</label>
                    <Textarea
                      placeholder="Descreva suas necessidades específicas..."
                      value={formData.details}
                      onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                      className="min-h-24"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full btn-primary"
                    disabled={isSubmitting || createRequest.isPending}
                  >
                    {isSubmitting || createRequest.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Enviando...
                      </>
                    ) : (
                      "Solicitar Serviço"
                    )}
                  </Button>
                </form>

                <div className="text-xs text-muted-foreground text-center">
                  Responderemos em até 24 horas úteis
                </div>
              </Card>
            </div>
          </div>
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
