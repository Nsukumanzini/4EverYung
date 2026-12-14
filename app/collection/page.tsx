import type { Metadata } from "next";
import { ExhibitionStage } from "@/components/ExhibitionStage";

export const metadata: Metadata = {
  title: "The Collection",
  description: "Walk through 4Ever Yung’s scroll-driven 3D art exhibition, featuring paintings, custom footwear and murals by Percy Mathebula.",
};

export default function Collection() {
  return <ExhibitionStage/>;
}
