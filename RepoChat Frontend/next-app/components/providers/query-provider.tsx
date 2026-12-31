"use client"

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import React from "react";

import { ApiError } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

function createQueryClient() {

  // If any request says 401, the session has ended. Ask /me again, and
  // RequireAuth then sees the 401 and sends the user to /login.
  const recheckLogin = (error: Error) => {
    if (error instanceof ApiError && error.status === 401) {
      client.invalidateQueries({ queryKey: queryKeys.me });
    }
  };


  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        // /me itself failing must not trigger another /me (endless loop).
        if (query.queryKey[0] !== queryKeys.me[0]) recheckLogin(error);
      },
    }),
    
    mutationCache: new MutationCache({ onError: recheckLogin }),
  });

  return client;
}

const QueryProvider = ({ children }: { children: React.ReactNode }) => {
  const [client] = React.useState(createQueryClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

export default QueryProvider;
