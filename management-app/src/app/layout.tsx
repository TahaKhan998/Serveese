import ClientLayout from "./ClientLayout";
import "./globals.css";

export const metadata = {
  title: "SERVEESE Management",
  description: "Manage your restaurant with ease",
  icons: {
    icon: "/logo_vertical_transparent.png",
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-[#EFF2FB] overflow-y-auto">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
