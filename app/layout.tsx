import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Newno — editor de páginas",
  description:
    "Editor de páginas estilo bloco, com hierarquia de páginas, comando slash e modo escuro.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark">
      <body>{children}</body>
    </html>
  );
}
