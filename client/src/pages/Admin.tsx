import { useState } from "react";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Hammer, LogOut, Plus, Edit2, Trash2, Eye } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

export default function Admin() {
  const { user, isAuthenticated, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");

  const { data: services = [] } = trpc.services.list.useQuery({});
  const { data: requests = [] } = trpc.serviceRequests.list.useQuery({});
  const { data: regions = [] } = trpc.regions.list.useQuery();
  const { data: categories = [] } = trpc.categories.list.useQuery();

  // Check if user is admin
  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="card-minimal max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold">Acesso Restrito</h1>
          <p className="text-muted-foreground">
            Você não tem permissão para acessar o painel administrativo.
          </p>
          <Link href="/">
            <Button className="w-full btn-primary">Voltar ao Início</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const pendingRequests = requests.filter((r) => r.status === "pending");
  const totalRequests = requests.length;

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b border-border shadow-sm">
        <div className="container flex items-center justify-between py-4">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <Hammer className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold">Natan Construtora - Admin</span>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.name}</span>
            <Button
              onClick={() => logout()}
              className="btn-outline text-sm gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="section-padding">
        <div className="container">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="services">Serviços</TabsTrigger>
              <TabsTrigger value="requests">Solicitações</TabsTrigger>
              <TabsTrigger value="regions">Regiões</TabsTrigger>
            </TabsList>

            {/* Dashboard Tab */}
            <TabsContent value="dashboard" className="space-y-6">
              <div className="grid md:grid-cols-4 gap-4">
                <Card className="card-minimal space-y-2">
                  <p className="text-sm text-muted-foreground">Total de Serviços</p>
                  <p className="text-3xl font-bold text-primary">{services.length}</p>
                </Card>
                <Card className="card-minimal space-y-2">
                  <p className="text-sm text-muted-foreground">Solicitações Pendentes</p>
                  <p className="text-3xl font-bold text-secondary">{pendingRequests.length}</p>
                </Card>
                <Card className="card-minimal space-y-2">
                  <p className="text-sm text-muted-foreground">Total de Solicitações</p>
                  <p className="text-3xl font-bold text-primary">{totalRequests}</p>
                </Card>
                <Card className="card-minimal space-y-2">
                  <p className="text-sm text-muted-foreground">Regiões Ativas</p>
                  <p className="text-3xl font-bold text-primary">{regions.length}</p>
                </Card>
              </div>

              <Card className="card-minimal space-y-4">
                <h3 className="font-bold text-lg">Solicitações Recentes</h3>
                <div className="space-y-3">
                  {requests.slice(0, 5).map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="space-y-1">
                        <p className="font-medium text-sm">{request.clientName}</p>
                        <p className="text-xs text-muted-foreground">{request.clientEmail}</p>
                      </div>
                      <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded">
                        {request.status}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            </TabsContent>

            {/* Services Tab */}
            <TabsContent value="services" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Gestão de Serviços</h2>
                <Button className="btn-primary gap-2">
                  <Plus className="w-4 h-4" />
                  Novo Serviço
                </Button>
              </div>

              <div className="space-y-3">
                {services.length === 0 ? (
                  <Card className="card-minimal text-center py-8">
                    <p className="text-muted-foreground mb-4">Nenhum serviço cadastrado</p>
                    <Button className="btn-primary gap-2">
                      <Plus className="w-4 h-4" />
                      Criar Primeiro Serviço
                    </Button>
                  </Card>
                ) : (
                  services.map((service) => (
                    <Card key={service.id} className="card-minimal">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1 flex-1">
                          <h4 className="font-bold">{service.name}</h4>
                          <p className="text-sm text-muted-foreground">{service.description}</p>
                          {service.serviceType === "fixed_price" && service.price && (
                            <p className="text-sm font-semibold text-primary">
                              €{parseFloat(service.price as any).toFixed(2)}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button className="btn-outline text-sm gap-1">
                            <Edit2 className="w-4 h-4" />
                            Editar
                          </Button>
                          <Button className="btn-outline text-sm gap-1 text-destructive">
                            <Trash2 className="w-4 h-4" />
                            Deletar
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            {/* Requests Tab */}
            <TabsContent value="requests" className="space-y-6">
              <h2 className="text-2xl font-bold">Solicitações de Serviço</h2>

              <div className="space-y-3">
                {requests.length === 0 ? (
                  <Card className="card-minimal text-center py-8">
                    <p className="text-muted-foreground">Nenhuma solicitação recebida</p>
                  </Card>
                ) : (
                  requests.map((request) => (
                    <Card key={request.id} className="card-minimal space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1 flex-1">
                          <h4 className="font-bold">{request.clientName}</h4>
                          <p className="text-sm text-muted-foreground">{request.clientEmail}</p>
                          <p className="text-sm text-muted-foreground">{request.clientPhone}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded ${
                          request.status === "pending"
                            ? "bg-secondary/20 text-secondary-foreground"
                            : "bg-primary/20 text-primary"
                        }`}>
                          {request.status}
                        </span>
                      </div>

                      <div className="text-sm text-muted-foreground">
                        <p><strong>Endereço:</strong> {request.clientAddress}</p>
                        <p><strong>Detalhes:</strong> {request.details || "N/A"}</p>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-border">
                        <Button className="btn-outline text-sm gap-1">
                          <Eye className="w-4 h-4" />
                          Ver Detalhes
                        </Button>
                        <Button className="btn-outline text-sm">Marcar como Contactado</Button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            {/* Regions Tab */}
            <TabsContent value="regions" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Gestão de Regiões</h2>
                <Button className="btn-primary gap-2">
                  <Plus className="w-4 h-4" />
                  Nova Região
                </Button>
              </div>

              <div className="space-y-3">
                {regions.length === 0 ? (
                  <Card className="card-minimal text-center py-8">
                    <p className="text-muted-foreground mb-4">Nenhuma região cadastrada</p>
                    <Button className="btn-primary gap-2">
                      <Plus className="w-4 h-4" />
                      Criar Primeira Região
                    </Button>
                  </Card>
                ) : (
                  regions.map((region) => (
                    <Card key={region.id} className="card-minimal">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1 flex-1">
                          <h4 className="font-bold">{region.name}</h4>
                          <p className="text-sm text-muted-foreground">{region.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button className="btn-outline text-sm gap-1">
                            <Edit2 className="w-4 h-4" />
                            Editar
                          </Button>
                          <Button className="btn-outline text-sm gap-1 text-destructive">
                            <Trash2 className="w-4 h-4" />
                            Deletar
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
