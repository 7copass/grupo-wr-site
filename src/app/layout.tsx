import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";

// Família única para texto e títulos, em fonte variável (pesos 300 a 900).
// `--font-display` aponta para `--font-body` em globals.css.
const figtree = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const titulo = "Grupo WR | Consórcio Fiat";
const descricao =
  "Compare opções de crédito e parcelas com o Grupo WR e planeje a compra do seu próximo Fiat por consórcio.";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: {
    title: titulo,
    description: descricao,
    type: "website",
    locale: "pt_BR",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // A variável da fonte fica no <html>: é onde o tema (:root) a resolve.
    <html lang="pt-BR" className={figtree.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
