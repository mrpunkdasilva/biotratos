import { expect, test } from "@playwright/test";

test.describe("Biotratos — End-to-End Smoke Flows", () => {
  test("landing page renders updated headline and hero 3D image", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "load" });

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Fórmulas manipuladas com rigor, acolhimento e preço justo.",
    );

    const heroImage = page.locator('img[src*="hero-biotratos"]');
    await expect(heroImage).toBeVisible();
    const heroNaturalWidth = await heroImage.evaluate(async (img) => {
      const el = img as HTMLImageElement;
      if (!el.complete) {
        await new Promise<void>((resolve) => {
          el.addEventListener("load", () => resolve(), { once: true });
          el.addEventListener("error", () => resolve(), { once: true });
        });
      }
      return el.naturalWidth;
    });

    expect(
      heroNaturalWidth,
      "Expected hero-biotratos image to finish loading with naturalWidth > 0",
    ).toBeGreaterThan(0);
  });

  test("shop removes legacy notices, loads product images, toggles view, filters, and adds item to checkout", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "load" });

    await page
      .getByRole("button", { name: /Explorar loja online/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/loja/);
    await expect(
      page.getByRole("heading", { name: /E-commerce Biotratos/i }),
    ).toBeVisible();

    // Removed technical / legacy copy must stay absent
    await expect(page.getByText("Compra orientada e segura")).toHaveCount(0);
    await expect(page.getByText("Sincronizado com MongoDB")).toHaveCount(0);

    // Every visible product image inside <main> must load cleanly
    const imageStatuses = await page.evaluate(async () => {
      const imgs = Array.from(
        document.querySelectorAll<HTMLImageElement>("main img"),
      ).filter((img) => img.offsetParent !== null);

      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                img.addEventListener("load", () => resolve(), { once: true });
                img.addEventListener("error", () => resolve(), { once: true });
              }),
        ),
      );

      return imgs.map((img) => ({
        src: img.getAttribute("src") ?? "",
        alt: img.alt,
        naturalWidth: img.naturalWidth,
      }));
    });

    expect(
      imageStatuses.length,
      "Expected at least one visible product image on /loja",
    ).toBeGreaterThan(0);
    const brokenImages = imageStatuses.filter((img) => img.naturalWidth <= 0);
    expect(
      brokenImages,
      `Found broken product images on /loja: ${JSON.stringify(brokenImages, null, 2)}`,
    ).toEqual([]);

    // Toggle list <-> grid view
    const gridButton = page.getByRole("button", {
      name: "Visualização em grade",
    });
    const listButton = page.getByRole("button", {
      name: "Visualização em lista",
    });
    await expect(listButton).toHaveAttribute("aria-pressed", "true");
    await gridButton.click();
    await expect(gridButton).toHaveAttribute("aria-pressed", "true");
    await listButton.click();
    await expect(listButton).toHaveAttribute("aria-pressed", "true");

    // Filter by category ("Cabelo")
    const catalogHeading = page.getByRole("heading", {
      name: /^Catálogo \(\d+ produtos\)$/,
    });
    const initialHeadingText = (await catalogHeading.textContent()) ?? "";
    const initialCountMatch = initialHeadingText.match(/\((\d+) produtos\)/);
    const initialCount = initialCountMatch ? Number(initialCountMatch[1]) : 0;

    const cabeloCheckbox = page.getByRole("checkbox", { name: /^Cabelo\b/i });
    if (await cabeloCheckbox.isVisible()) {
      await cabeloCheckbox.check();
    } else {
      const mobileFilterTrigger = page.getByRole("button", {
        name: /filtrar/i,
      });
      if (await mobileFilterTrigger.isVisible()) {
        await mobileFilterTrigger.click();
      }
      await cabeloCheckbox.check();
    }

    await expect(
      page.getByRole("button", { name: /Remover filtro Cabelo/i }),
    ).toBeVisible();
    const filteredHeadingText = (await catalogHeading.textContent()) ?? "";
    const filteredCountMatch = filteredHeadingText.match(/\((\d+) produtos\)/);
    const filteredCount = filteredCountMatch
      ? Number(filteredCountMatch[1])
      : 0;
    expect(filteredCount).toBeGreaterThan(0);
    if (initialCount > 0) {
      expect(filteredCount).toBeLessThan(initialCount);
    }

    // Clear filters so ready-to-buy products are guaranteed available
    await page.getByRole("button", { name: "Limpar todos" }).click();

    // Add the first ready-to-buy product to the cart
    const addButton = page
      .getByRole("button", { name: /Adicionar à sacola/i })
      .first();
    const productCard = addButton.locator("xpath=ancestor::article[1]");
    const addedTitle = (
      await productCard.getByRole("heading", { level: 3 }).textContent()
    )?.trim();
    expect(addedTitle, "Expected product title on card").toBeTruthy();

    await addButton.click();

    // Navigate client-side to /checkout via the header cart button (preserves cart context)
    await page.getByRole("button", { name: "Abrir carrinho" }).click();
    await page
      .getByRole("button", { name: /Finalizar pedido|Checkout/i })
      .first()
      .click();

    await expect(page).toHaveURL(/\/checkout/);
    await expect(
      page.getByRole("heading", { name: /Resumo da sacola/i }),
    ).toBeVisible();
    await expect(page.getByText(addedTitle!).first()).toBeVisible();
  });

  test("prescription page shows WhatsApp CTA, free pickup, and reveals CepAddressFields for delivery", async ({
    page,
  }) => {
    await page.goto("/receita", { waitUntil: "load" });

    await expect(
      page.getByRole("button", {
        name: /Confirmar e continuar no WhatsApp/i,
      }),
    ).toBeVisible();
    await expect(page.getByText(/Retirada sem taxa/i)).toBeVisible();

    // Delivery address fields should only appear after selecting "Receber em casa"
    await expect(page.getByLabel(/^CEP/i)).toHaveCount(0);

    await page.getByText(/Receber em casa/i).click();

    await expect(page.getByLabel(/^CEP/i)).toBeVisible();
    await expect(page.getByLabel(/^Número/i)).toBeVisible();
    await expect(page.getByLabel(/Rua \/ Avenida/i)).toBeVisible();
  });
});
