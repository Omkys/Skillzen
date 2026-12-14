import { createFileRoute } from "@tanstack/react-router";
import { DomainTrainScissorsDemo } from "@/components/domaintrain-scissors-demo";

const pageTitle = "Safe handling of medical scissors | DomainTrain course demo";
const pageDescription = "A short hospital training demo on selecting, carrying, passing, and caring for medical scissors, with a final knowledge check.";

export const Route = createFileRoute("/medical-scissors-demo")({
  head: () => ({
    meta: [
      { title: pageTitle },
      { name: "description", content: pageDescription },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: pageDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DomainTrainScissorsDemo,
});