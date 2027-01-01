import { MongoClient, type Collection, type Db } from "mongodb";
import type {
  AnalyticsEventRecord,
  BiotratosProduct,
  OrderRecord,
  PrescriptionQuoteRecord,
  UserRecord,
} from "./types";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27025/biotratos";
const MONGODB_DB = process.env.MONGODB_DB || "biotratos";
const SERVER_SELECTION_TIMEOUT_MS = 2000;
const RETRY_COOLDOWN_MS = 15_000;

declare global {
  var _biotratosMongoClientPromise: Promise<MongoClient> | undefined;
  var _biotratosMongoRetryAfter: number | undefined;
}

function getClientPromise(): Promise<MongoClient> {
  if (global._biotratosMongoClientPromise) {
    return global._biotratosMongoClientPromise;
  }

  if (
    global._biotratosMongoRetryAfter !== undefined &&
    Date.now() < global._biotratosMongoRetryAfter
  ) {
    return Promise.reject(
      new Error("MongoDB temporarily unavailable (reconnect cooldown active)."),
    );
  }

  const client = new MongoClient(MONGODB_URI, {
    serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
  });

  global._biotratosMongoClientPromise = client
    .connect()
    .then((connectedClient) => {
      global._biotratosMongoRetryAfter = undefined;
      return connectedClient;
    })
    .catch((err) => {
      global._biotratosMongoClientPromise = undefined;
      global._biotratosMongoRetryAfter = Date.now() + RETRY_COOLDOWN_MS;
      void client.close().catch(() => {});
      throw err;
    });

  return global._biotratosMongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(MONGODB_DB);
}

export async function getProductsCollection(): Promise<
  Collection<BiotratosProduct>
> {
  const db = await getDb();
  return db.collection<BiotratosProduct>("products");
}

export async function getOrdersCollection(): Promise<Collection<OrderRecord>> {
  const db = await getDb();
  return db.collection<OrderRecord>("orders");
}

export function isMongoUnavailableError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  const unavailableNames = new Set([
    "MongoServerSelectionError",
    "MongoNetworkTimeoutError",
    "MongoNetworkError",
    "MongoTopologyClosedError",
  ]);
  if (unavailableNames.has(error.name)) {
    return true;
  }
  return /unavailable|cooldown|MongoServerSelectionError|timed out|timeout|ECONNREFUSED|ENOTFOUND|topology.*closed/i.test(
    error.message,
  );
}

export async function getQuotesCollection(): Promise<
  Collection<PrescriptionQuoteRecord>
> {
  const db = await getDb();
  return db.collection<PrescriptionQuoteRecord>("prescription_quotes");
}

export async function getAnalyticsCollection(): Promise<
  Collection<AnalyticsEventRecord>
> {
  const db = await getDb();
  return db.collection<AnalyticsEventRecord>("analytics_events");
}

export async function getUsersCollection(): Promise<Collection<UserRecord>> {
  const db = await getDb();
  return db.collection<UserRecord>("users");
}
