import type { Metadata } from "next";
import Header from "../components/Header.jsx";
import "./globals.css";
import { ToastContainer, Slide } from "react-toastify";
import ThemeProvidah from "../components/ThemeProvidah.jsx";
import SmoothScroll from "../components/SmoothScroll.jsx";
import PageTransitionAnimation from "../components/PageTransitionAnimation.jsx";

export const metadata: Metadata = {
  title: "Solve it",
  description:
    "It's a website for students to get PYQs for the examinations they are preparing for. It's free unlike some other websites that force users to upload a few documents in order to download a PDF or smthng",
  icons: {
    icon: "/icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <body
        className="min-h-screen flex flex-col p-5 gap-5 overflow-x-hidden overflow-y-auto"
        suppressHydrationWarning
      >
        <svg
          className="sketch-filter-svg hidden"
          aria-hidden="true"
          focusable="false"
        >
          <filter
            id="sketch-filter"
            x="-5%"
            y="-10%"
            width="110%"
            height="120%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.05"
              numOctaves="1"
              result="noise"
            />

            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="4"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
        <SmoothScroll>
          <ThemeProvidah>
            <Header />
            <PageTransitionAnimation>{children}</PageTransitionAnimation>
          </ThemeProvidah>
        </SmoothScroll>

        <ToastContainer
          position="top-right"
          autoClose={2000}
          hideProgressBar
          newestOnTop
          draggable
          pauseOnHover
          transition={Slide}
          style={{
            top: "20px",
            right: "20px",
          }}
          toastClassName={
            "bg-white! border-2! border-black! rounded-xl! shadow-none! text-black! sketchy-border"
          }
        />
      </body>
    </html>
  );
}
