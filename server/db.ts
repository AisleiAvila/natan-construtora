import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import {
  InsertUser,
  users,
  regions,
  serviceCategories,
  services,
  serviceRequests,
  contacts,
  payments,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      const client = postgres(process.env.DATABASE_URL);
      _db = drizzle(client);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ REGIONS ============
export async function getRegions() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(regions).where(eq(regions.isActive, true));
}

export async function getRegionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(regions).where(eq(regions.id, id));
  return result[0];
}

export async function createRegion(data: typeof regions.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(regions).values(data);
  return result;
}

export async function updateRegion(id: number, data: Partial<typeof regions.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(regions).set(data).where(eq(regions.id, id));
}

// ============ SERVICE CATEGORIES ============
export async function getServiceCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(serviceCategories).where(eq(serviceCategories.isActive, true));
}

export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(serviceCategories).where(eq(serviceCategories.id, id));
  return result[0];
}

export async function createCategory(data: typeof serviceCategories.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(serviceCategories).values(data);
  return result;
}

export async function updateCategory(id: number, data: Partial<typeof serviceCategories.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(serviceCategories).set(data).where(eq(serviceCategories.id, id));
}

// ============ SERVICES ============
export async function getServices(filters?: { categoryId?: number; serviceType?: string }) {
  const db = await getDb();
  if (!db) return [];

  let conditions = [eq(services.isActive, true)];

  if (filters?.categoryId) {
    conditions.push(eq(services.categoryId, filters.categoryId));
  }
  if (filters?.serviceType) {
    conditions.push(eq(services.serviceType, filters.serviceType as any));
  }

  return db.select().from(services).where(and(...conditions));
}

export async function getServiceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(services).where(eq(services.id, id));
  return result[0];
}

export async function getServiceBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(services).where(eq(services.slug, slug));
  return result[0];
}

export async function createService(data: typeof services.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(services).values(data);
  return result;
}

export async function updateService(id: number, data: Partial<typeof services.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(services).set(data).where(eq(services.id, id));
}

// ============ SERVICE REQUESTS ============
export async function getServiceRequests(filters?: { status?: string; regionId?: number }) {
  const db = await getDb();
  if (!db) return [];

  let conditions = [];
  if (filters?.status) {
    conditions.push(eq(serviceRequests.status, filters.status as any));
  }
  if (filters?.regionId) {
    conditions.push(eq(serviceRequests.regionId, filters.regionId));
  }

  if (conditions.length > 0) {
    return db
      .select()
      .from(serviceRequests)
      .where(and(...conditions))
      .orderBy(desc(serviceRequests.createdAt));
  }
  return db
    .select()
    .from(serviceRequests)
    .orderBy(desc(serviceRequests.createdAt));
}

export async function getServiceRequestById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(serviceRequests).where(eq(serviceRequests.id, id));
  return result[0];
}

export async function createServiceRequest(data: typeof serviceRequests.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(serviceRequests).values(data);
  return result;
}

export async function updateServiceRequest(id: number, data: Partial<typeof serviceRequests.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(serviceRequests).set(data).where(eq(serviceRequests.id, id));
}

// ============ CONTACTS ============
export async function getContacts(filters?: { status?: string }) {
  const db = await getDb();
  if (!db) return [];

  if (filters?.status) {
    return db
      .select()
      .from(contacts)
      .where(eq(contacts.status, filters.status as any))
      .orderBy(desc(contacts.createdAt));
  }

  return db.select().from(contacts).orderBy(desc(contacts.createdAt));
}

export async function getContactById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(contacts).where(eq(contacts.id, id));
  return result[0];
}

export async function createContact(data: typeof contacts.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(contacts).values(data);
  return result;
}

export async function updateContact(id: number, data: Partial<typeof contacts.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(contacts).set(data).where(eq(contacts.id, id));
}

// ============ PAYMENTS ============
export async function getPaymentByStripeId(stripePaymentIntentId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(payments)
    .where(eq(payments.stripePaymentIntentId, stripePaymentIntentId));
  return result[0];
}

export async function createPayment(data: typeof payments.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(payments).values(data);
  return result;
}

export async function updatePayment(id: number, data: Partial<typeof payments.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(payments).set(data).where(eq(payments.id, id));
}
