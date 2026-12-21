import { Cinzel } from "next/font/google";
import { ContactModeRouter } from "@/components/portfolio/ModeViews";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-contact-serif",
});

export const metadata = {
  title: "Contact | Luv Agarwal",
  description: "Direct contact channels — WhatsApp, phone, GitHub, and LinkedIn.",
};

export default function ContactPage() {
  return (
    <div className={cinzel.variable}>
      <ContactModeRouter displayFontFamily={cinzel.style.fontFamily} />
    </div>
  );
}
