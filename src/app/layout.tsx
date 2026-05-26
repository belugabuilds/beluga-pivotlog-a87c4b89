import "./globals.css";
export const metadata = { title: "PivotLog", description: "A private journal and decision tracker for founders navigating a struggling or failing startup." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
