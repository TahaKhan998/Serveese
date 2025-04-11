import ClientLayout from "./ClientLayout";
import "./globals.css";

export const metadata = {
  title: "Serveese",
  description: "Your Service Assistant",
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
