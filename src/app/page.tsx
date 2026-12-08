import { redirect } from "next/navigation";
import { TOP_100_FILTER_HREFS } from "@/lib/top-100";

export default function Home() {
  redirect(TOP_100_FILTER_HREFS.allTimeHref);
}