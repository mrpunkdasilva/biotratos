import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SkeletonImage } from "@/components/skeleton-image";

const meta: Meta<typeof SkeletonImage> = {
  title: "Biotratos/SkeletonImage",
  component: SkeletonImage,
  tags: ["autodocs"],
  argTypes: {
    fit: {
      control: "inline-radio",
      options: ["contain", "cover"],
    },
    priority: {
      control: "boolean",
    },
  },
};

export default meta;
type Story = StoryObj<typeof SkeletonImage>;

export const Product3D: Story = {
  args: {
    src: "/products/cabelo-tonico.webp",
    alt: "Frasco âmbar de Tônico Capilar Antiqueda Biotratos 100ml",
    fit: "cover",
    width: 320,
    height: 320,
    containerClassName: "h-64 w-64",
    roundedClassName: "rounded-2xl",
  },
};

export const MissingFallback: Story = {
  args: {
    src: null,
    alt: "Produto sem imagem disponível",
    containerClassName: "h-64 w-64",
    roundedClassName: "rounded-2xl",
  },
};
