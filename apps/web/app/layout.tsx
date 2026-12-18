import {
  Inter,
  Bricolage_Grotesque,
  IBM_Plex_Mono,
  EB_Garamond,
} from "next/font/google";
import "./globals.css";
import { Navigation } from "../components/Navigation";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const garamond = EB_Garamond({
  subsets: ["latin"],
  variable: "--font-garamond",
});
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-bricolage",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-plex-mono",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${bricolage.variable} ${plexMono.variable} ${garamond.variable} mx-auto`}
    >
      <body className="px-8">
        <Navigation />
        <div className="mx-auto">{children}</div>
      </body>
    </html>
  );
}
