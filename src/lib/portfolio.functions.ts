import { createServerFn } from "@tanstack/react-start";

import { createPublicClient, fetchPortfolioContent } from "./portfolio.server";

export const getPortfolioContent = createServerFn({ method: "GET" }).handler(async () => {
  return fetchPortfolioContent(createPublicClient());
});
