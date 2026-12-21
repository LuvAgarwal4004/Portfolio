import { HomeModeRouter } from "@/components/portfolio/ModeViews";

export const metadata = {
  title: "Luv Agarwal | Software Developer Portfolio",
  description:
    "Full-Stack Web Developer, Cross-Platform App Builder, and Cybersecurity Explorer — switch anytime between lightweight reading mode and the 3D interactive showcase.",
};

export default function HomePage() {
  return <HomeModeRouter />;
}
