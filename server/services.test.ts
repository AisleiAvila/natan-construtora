import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock context for testing
function createMockContext(isAdmin = false): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "test",
      role: isAdmin ? "admin" : "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Services Router", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  describe("Public Procedures", () => {
    it("should list all services", async () => {
      const services = await caller.services.list({});
      expect(Array.isArray(services)).toBe(true);
    });

    it("should list categories", async () => {
      const categories = await caller.categories.list();
      expect(Array.isArray(categories)).toBe(true);
    });

    it("should list regions", async () => {
      const regions = await caller.regions.list();
      expect(Array.isArray(regions)).toBe(true);
    });

    it("should create a contact", async () => {
      const contact = await caller.contacts.create({
        name: "João Silva",
        email: "joao@example.com",
        phone: "+351 912345678",
        subject: "Teste de Contacto",
        message: "Esta é uma mensagem de teste",
      });

      expect(contact).toBeDefined();
    });

    it("should create a service request", async () => {
      const request = await caller.serviceRequests.create({
        serviceId: 1,
        regionId: 1,
        clientName: "Maria Santos",
        clientEmail: "maria@example.com",
        clientPhone: "+351 987654321",
        clientAddress: "Rua Teste, 123, Lisboa",
        details: "Solicitar serviço de teste",
      });

      expect(request).toBeDefined();
    });
  });

  describe("Admin Procedures", () => {
    let adminCaller: ReturnType<typeof appRouter.createCaller>;

    beforeAll(() => {
      const adminCtx = createMockContext(true);
      adminCaller = appRouter.createCaller(adminCtx);
    });

    it("should allow admin to list service requests", async () => {
      const requests = await adminCaller.serviceRequests.list({});
      expect(Array.isArray(requests)).toBe(true);
    });

    it("should allow admin to create a region", async () => {
      const region = await adminCaller.regions.create({
        name: "Lisboa",
        slug: "lisboa",
        description: "Região de Lisboa",
      });

      expect(region).toBeDefined();
    });

    it("should allow admin to create a category", async () => {
      const category = await adminCaller.categories.create({
        name: "Elétrica",
        slug: "eletrica",
        description: "Serviços elétricos",
      });

      expect(category).toBeDefined();
    });

    it("should allow admin to create a service", async () => {
      const service = await adminCaller.services.create({
        name: "Instalação Elétrica",
        slug: "instalacao-eletrica",
        description: "Serviço de instalação elétrica",
        categoryId: 1,
        serviceType: "fixed_price",
        price: "150.00",
      });

      expect(service).toBeDefined();
    });
  });

  describe("Auth Procedures", () => {
    it("should return current user info", async () => {
      const ctx = createMockContext();
      const authCaller = appRouter.createCaller(ctx);
      const user = await authCaller.auth.me();

      expect(user).toBeDefined();
      expect(user?.email).toBe("test@example.com");
    });

    it("should handle logout", async () => {
      const ctx = createMockContext();
      const cookieCleared: string[] = [];

      ctx.res.clearCookie = (name: string) => {
        cookieCleared.push(name);
      };

      const authCaller = appRouter.createCaller(ctx);
      const result = await authCaller.auth.logout();

      expect(result.success).toBe(true);
      expect(cookieCleared.length).toBeGreaterThan(0);
    });
  });

  describe("Authorization", () => {
    it("should deny non-admin access to admin procedures", async () => {
      const ctx = createMockContext(false); // Non-admin user
      const userCaller = appRouter.createCaller(ctx);

      try {
        await userCaller.serviceRequests.list({});
        expect.fail("Should have thrown FORBIDDEN error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });
});

describe("Stripe Integration", () => {
  it("should have Stripe module available", async () => {
    const { stripe } = await import("./stripe");
    expect(stripe).toBeDefined();
  });
});
