"use client";

import { useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";

import {
  projectQuerySchema,
  type ProjectStatus,
} from "../schemas/project.schema";
import type { ProjectFilters } from "../api/projects.api";

const allowedParameters = new Set(["page", "limit", "search", "status"]);
const searchValueSchema = z.string().trim().max(100);
const defaultFilters: ProjectFilters = { page: 1, limit: 10 };

function parseProjectFilters(search: string): {
  filters: ProjectFilters;
  valid: boolean;
} {
  const params = new URLSearchParams(search);
  const entries = Array.from(params.entries());
  const names = new Set<string>();

  for (const [name] of entries) {
    if (!allowedParameters.has(name) || names.has(name)) {
      return { filters: defaultFilters, valid: false };
    }

    names.add(name);
  }

  const parsed = projectQuerySchema.safeParse(Object.fromEntries(entries));

  return parsed.success
    ? { filters: parsed.data, valid: true }
    : { filters: defaultFilters, valid: false };
}

export function useProjectFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawSearch = searchParams.toString();
  const parsed = useMemo(() => parseProjectFilters(rawSearch), [rawSearch]);
  const [draftState, setDraftState] = useState({
    source: rawSearch,
    value: parsed.filters.search ?? "",
  });
  const [errorState, setErrorState] = useState<{
    source: string;
    message: string | null;
  }>({ source: rawSearch, message: null });
  const draftSearch =
    draftState.source === rawSearch
      ? draftState.value
      : (parsed.filters.search ?? "");
  const searchError =
    errorState.source === rawSearch ? errorState.message : null;

  const navigate = useCallback(
    (filters: ProjectFilters) => {
      const params = new URLSearchParams();
      params.set("page", String(filters.page));
      params.set("limit", String(filters.limit));

      if (filters.search) {
        params.set("search", filters.search);
      }

      if (filters.status) {
        params.set("status", filters.status);
      }

      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router],
  );

  function submitSearch() {
    const parsedSearch = searchValueSchema.safeParse(draftSearch);

    if (!parsedSearch.success) {
      setErrorState({
        source: rawSearch,
        message: "Search must be 100 characters or fewer.",
      });
      return;
    }

    setErrorState({ source: rawSearch, message: null });
    navigate({
      ...parsed.filters,
      page: 1,
      search: parsedSearch.data || undefined,
    });
  }

  function setStatus(status: ProjectStatus | undefined) {
    navigate({ ...parsed.filters, page: 1, status });
  }

  function setPage(page: number) {
    if (Number.isInteger(page) && page >= 1 && page <= 1_000_000) {
      navigate({ ...parsed.filters, page });
    }
  }

  function setPageSize(limit: number) {
    const valid = projectQuerySchema.safeParse({ ...parsed.filters, limit });

    if (valid.success) {
      navigate({ ...valid.data, page: 1 });
    }
  }

  function reset() {
    setDraftState({ source: rawSearch, value: "" });
    setErrorState({ source: rawSearch, message: null });
    navigate({ page: 1, limit: 10 });
  }

  return {
    filters: parsed.filters,
    isValid: parsed.valid,
    draftSearch,
    searchError,
    setDraftSearch: (value: string) => {
      setDraftState({ source: rawSearch, value });
      setErrorState({ source: rawSearch, message: null });
    },
    submitSearch,
    setStatus,
    setPage,
    setPageSize,
    reset,
    hasFilters: Boolean(parsed.filters.search || parsed.filters.status),
  };
}
