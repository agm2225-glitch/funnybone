import PopularCaptionsPageClient from "@/components/popular-captions-page-client";
import { fetchPopularCaptionsAction } from "@/app/actions/captions/fetch-popular-captions-action";
import { fetchUserCaptionVotesAction } from "@/app/actions/captions";
import { checkAuthStatusAction } from "@/app/actions/auth/check-auth-status";
import type { ComponentProps } from "react";

type Props = Pick<
  ComponentProps<typeof PopularCaptionsPageClient>,
  "initialFilter" | "pastWeekHref" | "pastMonthHref" | "pastYearHref" | "allTimeHref"
>;

export default async function PopularCaptionsPage({
  initialFilter = "week",
  ...hrefs
}: Props) {
  const initialCaptions = await fetchPopularCaptionsAction(100, initialFilter);

  console.log("SERVER first load:", initialFilter, initialCaptions.length);

  const auth = await checkAuthStatusAction();
  const isAuthenticated = auth.isAuthenticated && !auth.isAnonymous;

  let initialUserVotes: Record<string, 1 | -1 | null> = {};
  if (isAuthenticated && initialCaptions.length > 0) {
    initialUserVotes = await fetchUserCaptionVotesAction(initialCaptions.map((c) => c.id));
  }

  return (
    <PopularCaptionsPageClient
      initialFilter={initialFilter}
      initialCaptions={initialCaptions}
      initialUserVotes={initialUserVotes}
      initialIsAuthenticated={isAuthenticated}
      {...hrefs}
    />
  );
}
