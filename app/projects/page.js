import { Cinzel } from "next/font/google";
import { ProjectsModeRouter } from "@/components/portfolio/ModeViews";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-tomb-display",
});

export const metadata = {
  title: "Projects | Luv Agarwal",
  description:
    "Selected production websites, marketplaces, and AI mobile apps built by Luv Agarwal.",
};

export default function ProjectsPage() {
  return (
    <div className={cinzel.variable}>
      <ProjectsModeRouter displayFontFamily={cinzel.style.fontFamily} />
    </div>
  );
}
