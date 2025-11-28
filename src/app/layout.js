import "./globals.css";

export const metadata = {
  title: "Digital first media",
  description: "Where innovation meets precision.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}