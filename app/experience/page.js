import { Cinzel, Cormorant } from "next/font/google";
import { ExperienceModeRouter } from "@/components/portfolio/ModeViews";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-experience-display",
});

const cormorant = Cormorant({
  subsets: ["latin"],
  variable: "--font-experience-body",
});

export const metadata = {
  title: "Experience | Luv Agarwal",
  description:
    "Full-stack web deployments, freelance client work, CollegeBuddies startup role, and Statutide engineering internship.",
};

export default function ExperiencePage() {
  return (
    <div className={`${cinzel.variable} ${cormorant.variable}`}>
      <ExperienceModeRouter
        displayFontFamily={cinzel.style.fontFamily}
        bodyFontFamily={cormorant.style.fontFamily}
      />
    </div>
  );
}
