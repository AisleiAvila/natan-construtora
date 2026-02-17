# Natan Construtora - TODO

## Fase 1: Análise e Configuração Base
- [ ] Criar schema do banco de dados (serviços, solicitações, regiões, pagamentos)
- [ ] Configurar Supabase e Drizzle ORM
- [ ] Definir temas e variáveis CSS para estética minimalista escandinava

## Fase 2: Backend - APIs e Lógica
- [ ] Criar procedures tRPC para gestão de serviços (CRUD)
- [ ] Criar procedures tRPC para gestão de regiões de atendimento
- [ ] Criar procedures tRPC para solicitações de serviço
- [ ] Implementar autenticação admin e proteção de rotas
- [ ] Integrar Stripe para pagamentos online
- [ ] Implementar sistema de notificação ao proprietário
- [ ] Criar helpers de validação de formulários

## Fase 3: Frontend - Páginas Públicas
- [ ] Criar layout base com navegação responsiva
- [ ] Desenvolver página inicial (Home) com apresentação institucional
- [ ] Criar página de listagem de serviços com filtros
- [ ] Desenvolver página de detalhes do serviço
- [ ] Criar formulário de solicitação de serviço com validação
- [ ] Implementar página de contato com formulário
- [ ] Adicionar metadados SEO em todas as páginas

## Fase 4: Frontend - Painel Administrativo
- [ ] Criar layout do painel administrativo
- [ ] Desenvolver página de gestão de serviços (CRUD)
- [ ] Criar página de visualização de solicitações recebidas
- [ ] Implementar página de gestão de regiões de atendimento
- [ ] Adicionar dashboard com estatísticas básicas

## Fase 5: Integrações Avançadas
- [ ] Integrar Google Maps para visualização de áreas de atendimento
- [ ] Implementar cálculo de distâncias e cobertura geográfica
- [ ] Configurar Stripe para pagamentos antecipados/depósitos
- [ ] Implementar notificações por email ao proprietário
- [ ] Testar fluxo completo de solicitação com pagamento

## Fase 6: Otimização e Deploy
- [x] Tema CSS minimalista escandinavo implementado
- [ ] Webhook Stripe para confirmação de pagamentos
- [ ] Integração Google Maps para áreas de atendimento
- [ ] Otimizar performance e lazy loading
- [ ] Implementar testes unitários com Vitest
- [ ] Validar SEO e metadados
- [ ] Configurar variáveis de ambiente para Vercel
- [ ] Preparar documentação de deploy
- [ ] Realizar testes de integração completos

## Funcionalidades Implementadas
- [x] Projeto inicializado com React + Node.js + Supabase
- [x] Sistema de gestão de serviços (preço fixo e orçamento)
- [x] Formulário de solicitação com validação
- [x] Gestão de regiões de atendimento
- [x] Página inicial institucional com estética minimalista escandinava
- [x] Listagem e filtro de serviços por categoria e tipo
- [x] Página de detalhes do serviço com formulário de solicitação
- [x] Página de contato com formulário geral
- [x] Painel administrativo protegido com dashboard
- [x] Notificações ao proprietário (integrado)
- [x] Schema de banco de dados com 7 tabelas
- [x] Procedures tRPC para todas as entidades
- [x] Integração Stripe (checkout session criada)
- [ ] Webhook Stripe para confirmação de pagamentos
- [ ] Integração Google Maps
- [ ] SEO otimizado com metadados
- [ ] Testes unitários com Vitest
