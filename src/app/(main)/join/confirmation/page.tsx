import type { Metadata } from "next";
import ConfirmationClient from "./ConfirmationClient";

export const metadata: Metadata = {
  title: "Registration Complete | New World Alliances",
  description: "Welcome to the Peace Ambassador community!",
};

export const dynamic = "force-dynamic";

export default function ConfirmationPage() {
  return <ConfirmationClient />;
}
