import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SkeletonImage } from "@/components/skeleton-image";

describe("SkeletonImage", () => {
  it("renders img with loading='eager' while showing loading skeleton", () => {
    render(
      <SkeletonImage
        src="/products/cabelo-tonico.webp"
        alt="Tônico Capilar"
        width={160}
        height={160}
      />,
    );

    const img = screen.getByRole("img", { name: "Tônico Capilar" });
    expect(img).toHaveAttribute("src", "/products/cabelo-tonico.webp");
    expect(img).toHaveAttribute("loading", "eager");
    expect(img).toHaveAttribute("decoding", "async");
    expect(screen.getByTestId("img-skeleton")).toBeInTheDocument();
  });

  it("hides skeleton placeholder when onLoad fires", () => {
    render(
      <SkeletonImage src="/products/rosto-serum.webp" alt="Sérum Facial" />,
    );

    expect(screen.getByTestId("img-skeleton")).toBeInTheDocument();

    const img = screen.getByRole("img", { name: "Sérum Facial" });
    fireEvent.load(img);

    expect(screen.queryByTestId("img-skeleton")).not.toBeInTheDocument();
    expect(img).toBeInTheDocument();
  });

  it("switches to accessible fallback placeholder when onError fires", () => {
    const { container } = render(
      <SkeletonImage src="/products/broken.webp" alt="Imagem quebrada" />,
    );

    const img = screen.getByRole("img", { name: "Imagem quebrada" });
    fireEvent.error(img);

    const fallback = screen.getByRole("img", { name: "Imagem quebrada" });
    expect(fallback.tagName).toBe("DIV");
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });

  it("renders fallback placeholder without <img> when src is missing or blank", () => {
    const cases: Array<string | null | undefined> = [undefined, null, "", "   "];

    for (const src of cases) {
      const { container, unmount } = render(
        <SkeletonImage src={src} alt="Sem imagem" />,
      );

      expect(container.querySelector("img")).not.toBeInTheDocument();
      expect(screen.getByRole("img", { name: "Sem imagem" }).tagName).toBe("DIV");
      unmount();
    }
  });

  it("sets fetchPriority='high' and decoding='sync' when priority is true", () => {
    render(
      <SkeletonImage src="/hero-biotratos.webp" alt="Hero Biotratos" priority />,
    );

    const img = screen.getByRole("img", { name: "Hero Biotratos" });
    expect(img).toHaveAttribute("loading", "eager");
    expect(img).toHaveAttribute("fetchpriority", "high");
    expect(img).toHaveAttribute("decoding", "sync");
    expect(screen.queryByTestId("img-skeleton")).not.toBeInTheDocument();
  });
});
