import "./globals.css";
import type { Metadata } from "next";
import { Raleway } from "next/font/google";
import { Providers } from "@/components/providers";
import { ReduxProvider } from "@/components/redux-provider";

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Engiunity - Tự học tiếng Anh với AI",
  description: "Nền tảng tự học tiếng Anh thông minh tích hợp công nghệ AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={`${raleway.variable} antialiased`} suppressHydrationWarning>
        <ReduxProvider>
          <Providers>
            {children}
          </Providers>
        </ReduxProvider>
      </body>
    </html>
  );
}
