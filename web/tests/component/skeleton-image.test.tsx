import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SkeletonImage } from "@/components/skeleton-image";

describe("SkeletonImage", () => {
  it("renders img with loading='eager' and z-10 class while showing loading skeleton", () => {
    const { container } = render(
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
    expect(img).toHaveClass("z-10");
    expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
  });

  it("hides skeleton placeholder when onLoad fires", () => {
    const { container } = render(
      <SkeletonImage
        src="/products/rosto-serum.webp"
        alt="Sérum Facial"
      />,
    );

    expect(container.querySelector(".animate-pulse")).toBeInTheDocument();

    const img = screen.getByRole("img", { name: "Sérum Facial" });
    fireEvent.load(img);

    expect(container.querySelector(".animate-pulse")).not.toBeInTheDocument();
    expect(img).toBeInTheDocument();
  });

  it("switches to fallback placeholder and removes img when onError fires", () => {
    const { container } = render(
      <SkeletonImage
        src="/products/broken.webp"
        alt="Imagem quebrada"
      />,
    );

    const img = screen.getByRole("img", { name: "Imagem quebrada" });
    fireEvent.error(img);

    expect(
      screen.queryByRole("img", { name: "Imagem quebrada" }),
    ).not.toBeInTheDocument();
    const fallback = container.querySelector('[aria-hidden="true"]');
    expect(fallback).toBeInTheDocument();
    expect(fallback).not.toHaveClass("animate-pulse");
  });

  it("renders fallback placeholder without img when src is missing or blank", () => {
    const cases: Array<string | null | undefined> = [undefined, null, "", "   "];

    for (const src of cases) {
      const { container, unmount } = render(
        <SkeletonImage src={src} alt="Sem imagem" />,
      );

      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
      unmount();
    }
  });

  it("sets fetchPriority='high' and decoding='sync' when priority is true", () => {
    const { container } = render(
      <SkeletonImage
        src="/hero-biotratos.webp"
        alt="Hero Biotratos"
        priority
      />,
    );

    const img = screen.getByRole("img", { name: "Hero Biotratos" });
    expect(img).toHaveAttribute("loading", "eager");
    expect(img).toHaveAttribute("fetchpriority", "high");
    expect(img).toHaveAttribute("decoding", "sync");
    expect(img).toHaveClass("z-10");
    expect(container.querySelector(".animate-pulse")).not.toBeInTheDocument();
  });
});
