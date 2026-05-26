import * as React from "react";
import { Skeleton } from "./skeleton";
import { EmptyState, type EmptyStateProps } from "./empty-state";
import { Button } from "./button";
import { AlertTriangle } from "lucide-react";

/**
 * ThreeState — implements design.md §3.14 Empty/Loading/Full discipline.
 *
 * One wrapper for every list, every chart, every dashboard tile. Forces
 * you to think about all three states (plus error) at design time.
 *
 * Usage:
 *   <ThreeState
 *     state={state}
 *     loading={<TableSkeleton rows={5} />}
 *     empty={{ title: "No games this week", description: "Host one?", action: <Button>Create</Button> }}
 *     error={(err, retry) => <ErrorView err={err} onRetry={retry} />}
 *   >
 *     <RealList items={data} />
 *   </ThreeState>
 */
export type ListState<T> =
  | { kind: "loading" }
  | { kind: "empty" }
  | { kind: "error"; error: Error; retry?: () => void }
  | { kind: "data"; data: T };

export interface ThreeStateProps<T> {
  state: ListState<T>;
  loading?: React.ReactNode;
  empty: EmptyStateProps;
  error?: (err: Error, retry?: () => void) => React.ReactNode;
  children: React.ReactNode;
}

export function ThreeState<T>({
  state,
  loading,
  empty,
  error,
  children,
}: ThreeStateProps<T>) {
  if (state.kind === "loading") {
    return <>{loading ?? <DefaultLoading />}</>;
  }
  if (state.kind === "empty") {
    return <EmptyState {...empty} />;
  }
  if (state.kind === "error") {
    return <>{error ? error(state.error, state.retry) : <DefaultError err={state.error} retry={state.retry} />}</>;
  }
  return <>{children}</>;
}

function DefaultLoading() {
  return (
    <div className="space-y-2 p-2">
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-9 w-full" />
    </div>
  );
}

function DefaultError({
  err,
  retry,
}: {
  err: Error;
  retry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center"
    >
      <AlertTriangle className="h-5 w-5 text-danger" strokeWidth={1.75} />
      <div className="text-sm font-medium">Couldn't load this</div>
      <div className="text-xs text-text-muted max-w-xs">{err.message}</div>
      {retry && (
        <Button variant="secondary" size="sm" onClick={retry} className="mt-2">
          Try again
        </Button>
      )}
    </div>
  );
}
