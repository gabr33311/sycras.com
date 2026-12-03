import { createFileRoute, redirect } from "@tanstack/react-router";

import { PLAY_STORE_URL } from "@/lib/app-store";

/** The closed beta is over: old /beta links open the app on Google Play. */
export const Route = createFileRoute("/beta")({
  beforeLoad: () => {
    throw redirect({ href: PLAY_STORE_URL });
  },
});
