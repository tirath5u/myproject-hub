import { createFileRoute } from "@tanstack/react-router";

// GET /api/ed-source-desk/export?after=<id>[&kind=feedback]: the owner's weekly download (404 without the key).
export const Route = createFileRoute("/api/ed-source-desk/export")({
  server: {
    handlers: {
      GET: async ({ request }) => (await import("@/lib/question-export.server")).handleQuestionExport(request),
    },
  },
});
