import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App.jsx";
import "./index.css";

/**
 * QueryClient configuration
 *
 * defaultOptions.queries:
 *   - staleTime: 0  (default) – data is considered stale immediately, so
 *     invalidateQueries always triggers a real network request.
 *   - gcTime: 5 min – keep unused cache entries for 5 minutes before GC.
 *
 * defaultOptions.mutations:
 *   - retry: false – don't auto-retry failed mutations (e.g. 409 Conflict
 *     should surface immediately, not be retried).
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 5 * 60 * 1000,
      retry: 1,
    },
    mutations: {
      retry: false,
    },
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/*
      QueryClientProvider makes the queryClient instance available to every
      component in the tree via React context.  All useQuery / useMutation
      calls resolve against this single shared cache.
    */}
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
);
