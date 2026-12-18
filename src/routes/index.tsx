import { createFileRoute } from "@tanstack/react-router";
import { Kronmark } from "@/components/Kronmark";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <Kronmark />;
}
