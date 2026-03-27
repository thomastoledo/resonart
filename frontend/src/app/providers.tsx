import type { PropsWithChildren } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/app/query-client";
import { useAuthBootstrap } from "@/hooks/useAuthBootstrap";

function Bootstrapper({ children }: PropsWithChildren) {
  useAuthBootstrap();
  return children;
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={queryClient}>
      <Bootstrapper>{children}</Bootstrapper>
    </QueryClientProvider>
  );
}
