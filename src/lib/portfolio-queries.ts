import { queryOptions } from "@tanstack/react-query";

import { getAdminState } from "./admin.functions";
import { getPortfolioContent } from "./portfolio.functions";

export const portfolioContentQuery = queryOptions({
  queryKey: ["portfolio-content"],
  queryFn: () => getPortfolioContent(),
});

export const adminStateQuery = queryOptions({
  queryKey: ["admin-state"],
  queryFn: () => getAdminState(),
  staleTime: 0,
});
