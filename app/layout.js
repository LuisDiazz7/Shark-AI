import "./globals.css";
import Mar from "./Mar";

export const metadata = {
  title: "Tiburón IA",
  description: "Haz tu pitch frente a 4 jurados con inteligencia artificial.",
};

export const viewport = {
  themeColor: "#06243f",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es-CL">
      <body>
        <Mar />
        <main className="contenido">{children}</main>
      </body>
    </html>
  );
}
