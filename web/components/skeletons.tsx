"use client";

import type { HTMLAttributes } from "react";
import {
  Box,
  Container,
  Grid,
  Inline,
  Region,
  Skeleton as AmetistaSkeleton,
  Stack,
} from "@opalacorp/ametista";

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  className?: string;
}

/** Accessible loading placeholder built on Ametista's Skeleton primitive. */
export function Skeleton({ className = "", ...props }: SkeletonProps) {
  return (
    <AmetistaSkeleton
      aria-hidden="true"
      className={`rounded-lg bg-am-surface-muted ${className}`}
      {...props}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <Box className="flex flex-col gap-3 rounded-2xl border border-am-border bg-am-surface p-4">
      <Skeleton className="aspect-square w-full rounded-xl" />
      <Skeleton className="h-4 w-20 rounded-full" />
      <Skeleton className="h-5 w-4/5" />
      <Skeleton className="h-4 w-3/5" />
      <Stack
        direction="row"
        justify="between"
        align="center"
        space={2}
        className="mt-2 pt-2"
      >
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-9 w-28 rounded-xl" />
      </Stack>
    </Box>
  );
}

export function LandingSkeleton() {
  return (
    <Box
      role="status"
      aria-busy="true"
      aria-label="Carregando página inicial"
      className="min-h-dvh bg-am-background"
    >
      {/* Header placeholder */}
      <Box className="border-b border-am-border bg-am-surface/90">
        <Box className="h-9 w-full animate-pulse bg-am-primary/15" />
        <Container
          maxWidth="full"
          className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6"
        >
          <Skeleton className="h-10 w-40 rounded-xl" />
          <Inline space={5} align="center" className="hidden md:flex">
            <Skeleton className="h-4 w-14" />
            <Skeleton className="h-4 w-14" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
          </Inline>
          <Inline space={2} align="center">
            <Skeleton className="hidden h-9 w-28 rounded-xl sm:block" />
            <Skeleton className="h-9 w-9 rounded-xl" />
          </Inline>
        </Container>
      </Box>

      {/* Hero placeholder */}
      <Region aria-label="Carregando destaque">
        <Container
          maxWidth="full"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20"
        >
          <Grid
            columns={{ mobile: 1, desktop: 2 }}
            space={10}
            className="items-center"
          >
            <Stack space={5}>
              <Skeleton className="h-7 w-56 rounded-full" />
              <Skeleton className="h-12 w-full max-w-xl" />
              <Skeleton className="h-12 w-4/5 max-w-md" />
              <Skeleton className="h-5 w-full max-w-lg" />
              <Skeleton className="h-5 w-3/4 max-w-md" />
              <Inline space={3} wrap className="mt-2">
                <Skeleton className="h-12 w-48 rounded-xl" />
                <Skeleton className="h-12 w-44 rounded-xl" />
              </Inline>
            </Stack>
            <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
          </Grid>
        </Container>
      </Region>

      {/* Highlights row */}
      <Region aria-label="Carregando diferenciais">
        <Container maxWidth="full" className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={4}>
            {Array.from({ length: 4 }).map((_, index) => (
              <Box
                key={index}
                className="flex flex-col gap-3 rounded-2xl border border-am-border bg-am-surface p-5"
              >
                <Skeleton className="size-10 rounded-xl" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </Box>
            ))}
          </Grid>
        </Container>
      </Region>

      {/* Featured products */}
      <Region aria-label="Carregando produtos em destaque">
        <Container maxWidth="full" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          <Stack
            direction="row"
            justify="between"
            align="end"
            space={4}
            className="mb-6"
          >
            <Stack space={2}>
              <Skeleton className="h-8 w-56" />
              <Skeleton className="h-4 w-72" />
            </Stack>
            <Skeleton className="h-9 w-28 rounded-xl" />
          </Stack>
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={5}>
            {Array.from({ length: 4 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </Grid>
        </Container>
      </Region>
    </Box>
  );
}

export function ShopSkeleton() {
  return (
    <Box
      role="status"
      aria-busy="true"
      aria-label="Carregando loja"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6"
    >
      <Stack space={3} className="mb-8">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </Stack>

      <Stack
        direction={{ mobile: "column", tablet: "row" }}
        justify="between"
        align="center"
        space={4}
        className="mb-8"
      >
        <Inline space={2} wrap>
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-24 rounded-full" />
          ))}
        </Inline>
        <Skeleton className="h-10 w-full rounded-xl sm:w-64" />
      </Stack>

      <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={5}>
        {Array.from({ length: 8 }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </Grid>
    </Box>
  );
}

export function PrescriptionSkeleton() {
  return (
    <Box
      role="status"
      aria-busy="true"
      aria-label="Carregando formulário de receita"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6"
    >
      <Stack space={3} className="mb-8">
        <Skeleton className="h-7 w-44 rounded-full" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="h-5 w-[32rem] max-w-full" />
      </Stack>

      <Grid columns={{ mobile: 1, desktop: 3 }} space={8}>
        <Stack
          space={5}
          className="rounded-2xl border border-am-border bg-am-surface p-6 lg:col-span-2"
        >
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </Grid>
          <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </Grid>
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </Stack>

        <Stack
          space={4}
          className="rounded-2xl border border-am-border bg-am-surface p-6"
        >
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
          <Skeleton className="mt-4 h-20 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </Stack>
      </Grid>
    </Box>
  );
}

export function CheckoutSkeleton() {
  return (
    <Box
      role="status"
      aria-busy="true"
      aria-label="Carregando finalização de pedido"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6"
    >
      <Stack space={3} className="mb-8">
        <Skeleton className="h-9 w-60" />
        <Skeleton className="h-5 w-80 max-w-full" />
      </Stack>

      <Grid columns={{ mobile: 1, desktop: 3 }} space={8}>
        <Stack
          space={5}
          className="rounded-2xl border border-am-border bg-am-surface p-6 lg:col-span-2"
        >
          <Skeleton className="h-6 w-48" />
          <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </Grid>
          <Skeleton className="h-12 w-full rounded-xl" />
          <Grid columns={{ mobile: 1, tablet: 3 }} space={4}>
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl sm:col-span-2" />
          </Grid>
          <Skeleton className="h-12 w-full rounded-xl" />
        </Stack>

        <Stack
          space={4}
          className="rounded-2xl border border-am-border bg-am-surface p-6"
        >
          <Skeleton className="h-6 w-40" />
          {Array.from({ length: 3 }).map((_, index) => (
            <Stack key={index} direction="row" align="center" space={3}>
              <Skeleton className="size-14 rounded-xl" />
              <Stack space={2} className="flex-1">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </Stack>
            </Stack>
          ))}
          <Skeleton className="mt-2 h-px w-full" />
          <Stack direction="row" justify="between">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-6 w-24" />
          </Stack>
          <Skeleton className="mt-2 h-12 w-full rounded-xl" />
        </Stack>
      </Grid>
    </Box>
  );
}
