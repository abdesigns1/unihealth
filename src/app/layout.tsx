import type { Metadata } from "next";
import "@fontsource-variable/montserrat";
import "./globals.css";

export const metadata: Metadata = {
  title: "UniHealth | One Health Record. Every Hospital. Anywhere.",
  description:
    "UniHealth gives patients a single health identity that participating hospitals can access with permission.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
