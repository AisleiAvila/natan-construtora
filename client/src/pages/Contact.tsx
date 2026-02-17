import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Hammer, Mail, Phone, MapPin, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const createContact = trpc.contacts.create.useMutation({
    onSuccess: () => {
      toast.success("Mensagem enviada com sucesso! Entraremos em contacto em breve.");
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao enviar mensagem");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    setIsSubmitting(true);
    try {
      await createContact.mutateAsync({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <Link href="/services">
              <Button className="btn-outline text-sm">Serviços</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Header */}
      <section className="section-padding bg-pattern">
        <div className="container space-y-4">
          <h1 className="text-5xl font-bold">Entre em Contacto</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Tem dúvidas ou gostaria de solicitar um serviço? Contacte-nos diretamente.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="section-padding">
        <div className="container">
          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            {/* Contact Info */}
            <div className="lg:col-span-1 space-y-6">
              <Card className="card-minimal space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Phone className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Telefone</h4>
                    <p className="text-muted-foreground text-sm">+351 XXX XXX XXX</p>
                  </div>
                </div>
              </Card>

              <Card className="card-minimal space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Email</h4>
                    <p className="text-muted-foreground text-sm">info@natan.pt</p>
                  </div>
                </div>
              </Card>

              <Card className="card-minimal space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Regiões de Atendimento</h4>
                    <p className="text-muted-foreground text-sm">
                      Atendemos em toda Portugal, com foco em Lisboa, Porto e Algarve
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="card-minimal space-y-4 bg-primary/5 border-primary/20">
                <h4 className="font-bold">Horário de Atendimento</h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>Segunda a Sexta: 09:00 - 18:00</p>
                  <p>Sábado: 10:00 - 14:00</p>
                  <p>Domingo: Fechado</p>
                </div>
              </Card>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <Card className="card-minimal space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Envie-nos uma Mensagem</h2>
                  <p className="text-muted-foreground">
                    Preencha o formulário abaixo e responderemos o mais breve possível
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Nome Completo *</label>
                      <Input
                        type="text"
                        placeholder="Seu nome"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Email *</label>
                      <Input
                        type="email"
                        placeholder="seu@email.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Telefone</label>
                    <Input
                      type="tel"
                      placeholder="+351 XXX XXX XXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Assunto *</label>
                    <Input
                      type="text"
                      placeholder="Qual é o assunto da sua mensagem?"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Mensagem *</label>
                    <Textarea
                      placeholder="Descreva sua mensagem..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="min-h-32"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full btn-primary"
                    disabled={isSubmitting || createContact.isPending}
                  >
                    {isSubmitting || createContact.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Enviando...
                      </>
                    ) : (
                      "Enviar Mensagem"
                    )}
                  </Button>
                </form>
              </Card>
            </div>
          </div>

          {/* Map Section */}
          <Card className="card-minimal space-y-4">
            <h3 className="font-bold text-lg">Áreas de Atendimento</h3>
            <div className="w-full h-96 bg-muted rounded-lg flex items-center justify-center">
              <p className="text-muted-foreground">Mapa interativo em breve</p>
            </div>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-secondary text-secondary-foreground">
        <div className="container text-center space-y-6">
          <h2 className="text-4xl font-bold">Pronto para Começar?</h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Explore nossos serviços e solicite um orçamento personalizado hoje mesmo
          </p>
          <Link href="/services">
            <Button className="bg-secondary-foreground text-secondary hover:bg-opacity-90">
              Ver Todos os Serviços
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
