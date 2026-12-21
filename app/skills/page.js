import { Cinzel, Cormorant } from "next/font/google";
import { SkillsModeRouter } from "@/components/portfolio/ModeViews";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-tarot-display",
});

const cormorant = Cormorant({
  subsets: ["latin"],
  variable: "--font-tarot-body",
});

export const metadata = {
  title: "Skills | Luv Agarwal",
  description:
    "Full-stack web development, cross-platform mobile apps, and cybersecurity capabilities.",
};

export default function SkillsPage() {
  return (
    <div className={`${cinzel.variable} ${cormorant.variable}`}>
      <SkillsModeRouter
        displayFontFamily={cinzel.style.fontFamily}
        bodyFontFamily={cormorant.style.fontFamily}
      />
    </div>
  );
}
