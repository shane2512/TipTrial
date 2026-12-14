import "@fontsource-variable/inter/index.css";
import "lenis/dist/lenis.css";
import "./style.css";

export const metadata = {
  title: "TipTrail — Solana tip tracker for Android",
  description:
    "Track a token tip from your group chat. Compare its paper peak with a current Jupiter sell quote.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
