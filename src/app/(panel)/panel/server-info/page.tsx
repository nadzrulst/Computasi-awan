import type { Metadata } from "next";
import { SERVER_INFO_DATA } from "./server-info-utils";
import { ServerInfoContent } from "./server-info-content";

export const metadata: Metadata = {
  title: "Server Information — Panel",
  description:
    "Telemetri sistem realtime, konsumsi resource fisik, dan spesifikasi runtime environment.",
};

export default function ServerInfoPage() {
  return <ServerInfoContent data={SERVER_INFO_DATA} />;
}
