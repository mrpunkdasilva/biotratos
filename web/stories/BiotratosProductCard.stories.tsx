import { type ComponentProps, useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BiotratosProductCard } from "@/components/biotratos-product-card";
import { INITIAL_PRODUCTS } from "@/lib/catalog-seed";

const sampleProduct = INITIAL_PRODUCTS[0];
const prescriptionProduct =
  INITIAL_PRODUCTS.find((product) => product.requiresPrescription) ??
  INITIAL_PRODUCTS[INITIAL_PRODUCTS.length - 1];

const meta: Meta<typeof BiotratosProductCard> = {
  title: "Biotratos/BiotratosProductCard",
  component: BiotratosProductCard,
  tags: ["autodocs"],
  argTypes: {
    layout: {
      control: "inline-radio",
      options: ["list", "grid"],
    },
    isCompared: {
      control: "boolean",
    },
    onAddToCart: { action: "addToCart" },
    onQuickView: { action: "quickView" },
    onCompare: { action: "compare" },
  },
  args: {
    product: sampleProduct,
    layout: "list",
    isCompared: false,
  },
};

export default meta;
type Story = StoryObj<typeof BiotratosProductCard>;

export const ListDefault: Story = {
  render: (args) => (
    <div className="max-w-4xl">
      <BiotratosProductCard {...args} />
    </div>
  ),
};

export const GridDefault: Story = {
  args: {
    layout: "grid",
  },
  render: (args) => (
    <div className="max-w-sm">
      <BiotratosProductCard {...args} />
    </div>
  ),
};

export const PrescriptionItem: Story = {
  args: {
    product: prescriptionProduct,
    layout: "list",
  },
  render: (args) => (
    <div className="max-w-4xl">
      <BiotratosProductCard {...args} />
    </div>
  ),
};

function InteractiveComparedCard(
  props: ComponentProps<typeof BiotratosProductCard>,
) {
  const [compared, setCompared] = useState(props.isCompared ?? true);

  return (
    <div className="max-w-4xl">
      <BiotratosProductCard
        {...props}
        isCompared={compared}
        onCompare={(product) => {
          setCompared((prev) => !prev);
          props.onCompare?.(product);
        }}
      />
    </div>
  );
}

export const ComparedState: Story = {
  args: {
    product: sampleProduct,
    layout: "list",
    isCompared: true,
  },
  render: (args) => <InteractiveComparedCard {...args} />,
};
