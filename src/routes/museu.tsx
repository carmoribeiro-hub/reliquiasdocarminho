import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/museu")({
  staticData: { sitemap: false },
  component: () => <Outlet />,
});