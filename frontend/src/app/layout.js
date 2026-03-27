import "./globals.css";
import { Fira_Sans } from "next/font/google"

export const metadata = {
  title: "Mini Sales App",
  description: "Registro y evaluación de ventas",
};

const firasans = Fira_Sans({
  subsets: ["latin"],
   weight: ["400", "700"]
})

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={`min-h-screen bg-background antialiased ${firasans.className}`}>
        {children}
      </body>
    </html>
  );
}
