import { useEffect, useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  CepAddressFields,
  EMPTY_ADDRESS,
  type CepAddressValue,
} from "@/components/cep-address-fields";

const RESOLVED_ADDRESS: CepAddressValue = {
  cep: "07700-170",
  street: "Av. Quatorze de Dezembro",
  number: "226",
  complement: "",
  neighborhood: "Centro",
  city: "Caieiras",
  state: "SP",
};

const meta: Meta<typeof CepAddressFields> = {
  title: "Biotratos/CepAddressFields",
  component: CepAddressFields,
  tags: ["autodocs"],
  argTypes: {
    required: {
      control: "boolean",
    },
    compact: {
      control: "boolean",
    },
  },
};

export default meta;
type Story = StoryObj<typeof CepAddressFields>;

function InteractiveAddressFields({
  initialValue,
  required = true,
  compact = false,
}: {
  initialValue: CepAddressValue;
  required?: boolean;
  compact?: boolean;
}) {
  const [value, setValue] = useState<CepAddressValue>(initialValue);

  return (
    <div className="max-w-xl">
      <CepAddressFields
        value={value}
        onChange={setValue}
        required={required}
        compact={compact}
      />
    </div>
  );
}

function MockedCepLookup({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = async (input, init) => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;

      if (url.startsWith("/api/cep/")) {
        return new Response(
          JSON.stringify({
            cep: RESOLVED_ADDRESS.cep,
            street: RESOLVED_ADDRESS.street,
            neighborhood: RESOLVED_ADDRESS.neighborhood,
            city: RESOLVED_ADDRESS.city,
            state: RESOLVED_ADDRESS.state,
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        );
      }

      return originalFetch(input, init);
    };
    setReady(true);

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  if (!ready) return null;
  return <>{children}</>;
}

export const Expanded: Story = {
  args: {
    required: true,
    compact: false,
  },
  render: (args) => (
    <InteractiveAddressFields
      initialValue={EMPTY_ADDRESS}
      required={args.required}
      compact={args.compact}
    />
  ),
};

export const CompactResolved: Story = {
  args: {
    required: true,
    compact: true,
  },
  render: (args) => (
    <MockedCepLookup>
      <InteractiveAddressFields
        initialValue={RESOLVED_ADDRESS}
        required={args.required}
        compact={args.compact}
      />
    </MockedCepLookup>
  ),
};
