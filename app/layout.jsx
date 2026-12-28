import "@fontsource-variable/manrope";
import "./style.css";
const title = "BantuUsaha | Website dan kasir untuk UMKM";
const description =
  "Coba demo dan minta contoh gratis tanpa kewajiban pesan. Website mulai Rp500.000. Konsultasi langsung melalui WhatsApp.";
export const metadata = {
  icons: { icon: "/img/logo-bantusaha-icon", apple: "/img/logo-bantusaha-kotak" },
  title,
  description,
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://bantusaha.my.id",
  ),
  openGraph: {
    title,
    description,
    locale: "id_ID",
    type: "website",
    images: ["/share.jpg"],
  },
};
export default function Root({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
