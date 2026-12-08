import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/curiosidades")({
  staticData: { sitemap: false },
  component: () => <Outlet />,
});
