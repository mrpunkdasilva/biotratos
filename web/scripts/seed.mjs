import { MongoClient } from "mongodb";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27025/biotratos";
const MONGODB_DB = process.env.MONGODB_DB || "biotratos";

function loadProductsFromTs() {
  const raw = readFileSync(
    resolve(process.cwd(), "lib/catalog-seed.ts"),
    "utf-8",
  );
  const start = raw.indexOf("[");
  const end = raw.lastIndexOf("];");
  if (start === -1 || end === -1) {
    throw new Error("Could not parse INITIAL_PRODUCTS from lib/catalog-seed.ts");
  }
  const arrayLiteral = raw.slice(start, end + 1);
  return new Function(`return ${arrayLiteral}`)();
}

async function main() {
  const products = loadProductsFromTs();
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(MONGODB_DB);
    const productsCol = db.collection("products");
    const ordersCol = db.collection("orders");
    const quotesCol = db.collection("prescription_quotes");

    await productsCol.createIndex({ id: 1 }, { unique: true });
    await productsCol.createIndex({ slug: 1 }, { unique: true });
    await productsCol.createIndex({ categorySlug: 1 });
    await ordersCol.createIndex({ orderNumber: 1 }, { unique: true });
    await quotesCol.createIndex({ protocol: 1 }, { unique: true });

    let upserted = 0;
    for (const product of products) {
      await productsCol.updateOne(
        { id: product.id },
        { $set: product },
        { upsert: true },
      );
      upserted += 1;
    }

    console.log(
      `Seed concluído com sucesso no banco "${MONGODB_DB}": ${upserted} produtos sincronizados.`,
    );
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error("Erro ao executar seed do MongoDB:", err);
  process.exit(1);
});
