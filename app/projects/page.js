import { Cinzel } from "next/font/google";
import ProjectsView from "@/components/horror/views/ProjectsView";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-tomb-display",
});

export const metadata = {
  title: "Projects | The Unknown Room",
  description:
    "Interactive 3D haunted graveyard showcasing Nutrifit, HITK Stationary, SR Creations, Multi Shop, and AI Assistant.",
};

export default function ProjectsPage() {
  return (
    <div className={cinzel.variable}>
      <ProjectsView displayFontFamily={cinzel.style.fontFamily} />
    </div>
  );
}
