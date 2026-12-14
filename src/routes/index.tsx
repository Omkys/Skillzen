import { createFileRoute } from "@tanstack/react-router";
import { DomainTrainWorkspace } from "@/components/domaintrain-workspace";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DomainTrain | Workforce Learning & Compliance" },
      { name: "description", content: "A unified workspace for workforce training, compliance, certification, and content lifecycle management." },
      { property: "og:title", content: "DomainTrain | Workforce Learning & Compliance" },
      { property: "og:description", content: "A unified workspace for workforce training, compliance, certification, and content lifecycle management." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <DomainTrainWorkspace />;
}
