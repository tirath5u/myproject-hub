import { createFileRoute, redirect } from "@tanstack/react-router";

/** The old name. Saved and shared links keep working. */
export const Route = createFileRoute("/ask-regs")({
  beforeLoad: ({ location }) => {
    throw redirect({ to: "/query-reg", hash: location.hash, statusCode: 301 });
  },
});
