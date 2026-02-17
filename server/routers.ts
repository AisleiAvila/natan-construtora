import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  getRegions,
  getRegionById,
  createRegion,
  updateRegion,
  getServiceCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  getServices,
  getServiceById,
  getServiceBySlug,
  createService,
  updateService,
  getServiceRequests,
  getServiceRequestById,
  createServiceRequest,
  updateServiceRequest,
  getContacts,
  getContactById,
  createContact,
  updateContact,
  getPaymentByStripeId,
  createPayment,
  updatePayment,
} from "./db";
import { notifyOwner } from "./_core/notification";
import { TRPCError } from "@trpc/server";

const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user?.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============ REGIONS ============
  regions: router({
    list: publicProcedure.query(() => getRegions()),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getRegionById(input.id)),
    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          slug: z.string().min(1),
          description: z.string().optional(),
          coordinates: z.object({ lat: z.number(), lng: z.number() }).optional(),
        })
      )
      .mutation(({ input }) =>
        createRegion({
          name: input.name,
          slug: input.slug,
          description: input.description,
          coordinates: input.coordinates,
          isActive: true,
        })
      ),
    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          slug: z.string().optional(),
          description: z.string().optional(),
          coordinates: z.object({ lat: z.number(), lng: z.number() }).optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return updateRegion(id, data);
      }),
  }),

  // ============ SERVICE CATEGORIES ============
  categories: router({
    list: publicProcedure.query(() => getServiceCategories()),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getCategoryById(input.id)),
    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          slug: z.string().min(1),
          description: z.string().optional(),
          icon: z.string().optional(),
        })
      )
      .mutation(({ input }) =>
        createCategory({
          name: input.name,
          slug: input.slug,
          description: input.description,
          icon: input.icon,
          isActive: true,
        })
      ),
    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          slug: z.string().optional(),
          description: z.string().optional(),
          icon: z.string().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return updateCategory(id, data);
      }),
  }),

  // ============ SERVICES ============
  services: router({
    list: publicProcedure
      .input(
        z.object({
          categoryId: z.number().optional(),
          serviceType: z.enum(["fixed_price", "custom_quote"]).optional(),
        })
      )
      .query(({ input }) => getServices(input)),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getServiceById(input.id)),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(({ input }) => getServiceBySlug(input.slug)),
    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(1),
          slug: z.string().min(1),
          description: z.string().optional(),
          categoryId: z.number(),
          serviceType: z.enum(["fixed_price", "custom_quote"]),
          price: z.string().optional(),
          imageUrl: z.string().optional(),
        })
      )
      .mutation(({ input }) =>
        createService({
          name: input.name,
          slug: input.slug,
          description: input.description,
          categoryId: input.categoryId,
          serviceType: input.serviceType,
          price: input.price ? (parseFloat(input.price) as any) : null,
          imageUrl: input.imageUrl,
          isActive: true,
        })
      ),
    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          slug: z.string().optional(),
          description: z.string().optional(),
          categoryId: z.number().optional(),
          serviceType: z.enum(["fixed_price", "custom_quote"]).optional(),
          price: z.string().optional(),
          imageUrl: z.string().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(({ input }) => {
        const { id, price, ...data } = input;
        return updateService(id, {
          ...data,
          price: price ? (parseFloat(price) as any) : undefined,
        });
      }),
  }),

  // ============ SERVICE REQUESTS ============
  serviceRequests: router({
    list: adminProcedure
      .input(
        z.object({
          status: z.string().optional(),
          regionId: z.number().optional(),
        })
      )
      .query(({ input }) => getServiceRequests(input)),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const request = await getServiceRequestById(input.id);
        if (!request) return null;
        if (ctx.user?.role !== "admin" && request.clientEmail !== ctx.user?.email) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return request;
      }),
    create: publicProcedure
      .input(
        z.object({
          serviceId: z.number(),
          regionId: z.number(),
          clientName: z.string().min(1),
          clientEmail: z.string().email(),
          clientPhone: z.string().min(1),
          clientAddress: z.string().min(1),
          details: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const result = await createServiceRequest({
          serviceId: input.serviceId,
          regionId: input.regionId,
          clientName: input.clientName,
          clientEmail: input.clientEmail,
          clientPhone: input.clientPhone,
          clientAddress: input.clientAddress,
          details: input.details,
          status: "pending",
          paymentStatus: "not_required",
        });

        try {
          await notifyOwner({
            title: "Nova Solicitação de Serviço",
            content: `Novo pedido de ${input.clientName} para o serviço ID ${input.serviceId}. Email: ${input.clientEmail}`,
          });
        } catch (error) {
          console.error("Failed to notify owner:", error);
        }

        return result;
      }),
    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "contacted", "scheduled", "completed", "cancelled"]).optional(),
          notes: z.string().optional(),
          paymentStatus: z.enum(["not_required", "pending", "completed", "failed"]).optional(),
        })
      )
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return updateServiceRequest(id, data);
      }),
  }),

  // ============ CONTACTS ============
  contacts: router({
    list: adminProcedure
      .input(
        z.object({
          status: z.string().optional(),
        })
      )
      .query(({ input }) => getContacts(input)),
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getContactById(input.id)),
    create: publicProcedure
      .input(
        z.object({
          name: z.string().min(1),
          email: z.string().email(),
          phone: z.string().optional(),
          subject: z.string().min(1),
          message: z.string().min(1),
        })
      )
      .mutation(async ({ input }) => {
        const result = await createContact({
          name: input.name,
          email: input.email,
          phone: input.phone,
          subject: input.subject,
          message: input.message,
          status: "new",
        });

        try {
          await notifyOwner({
            title: "Novo Contacto",
            content: `${input.name} enviou uma mensagem: "${input.subject}". Email: ${input.email}`,
          });
        } catch (error) {
          console.error("Failed to notify owner:", error);
        }

        return result;
      }),
    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["new", "read", "responded"]).optional(),
        })
      )
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return updateContact(id, data);
      }),
  }),

  // ============ PAYMENTS ============
  payments: router({
    getByStripeId: publicProcedure
      .input(z.object({ stripePaymentIntentId: z.string() }))
      .query(({ input }) => getPaymentByStripeId(input.stripePaymentIntentId)),
    create: publicProcedure
      .input(
        z.object({
          serviceRequestId: z.number(),
          amount: z.string(),
          currency: z.string().default("EUR"),
          stripePaymentIntentId: z.string(),
        })
      )
      .mutation(({ input }) =>
        createPayment({
          serviceRequestId: input.serviceRequestId,
          amount: parseFloat(input.amount) as any,
          currency: input.currency,
          stripePaymentIntentId: input.stripePaymentIntentId,
          status: "pending",
        })
      ),
    update: publicProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "succeeded", "failed", "canceled"]).optional(),
          paymentMethod: z.string().optional(),
          receiptUrl: z.string().optional(),
        })
      )
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return updatePayment(id, data);
      }),
    createCheckoutSession: publicProcedure
      .input(
        z.object({
          serviceRequestId: z.number(),
          amount: z.string(),
          currency: z.string().default("EUR"),
          clientEmail: z.string().email(),
          clientName: z.string(),
          origin: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const { createCheckoutSession } = await import("./stripe");
        const successUrl = `${input.origin}/service-request/${input.serviceRequestId}?payment=success`;
        const cancelUrl = `${input.origin}/service-request/${input.serviceRequestId}?payment=canceled`;

        const session = await createCheckoutSession({
          serviceRequestId: input.serviceRequestId,
          amount: parseFloat(input.amount),
          currency: input.currency,
          successUrl,
          cancelUrl,
          clientEmail: input.clientEmail,
          clientName: input.clientName,
        });

        return { url: session.url };
      }),
  }),
});

export type AppRouter = typeof appRouter;
