import Desk from "./Desk";
import "./desk.css";
export const metadata = {
  title: "Artist dashboard",
  robots: { index: false, follow: false },
};
export default function Admin() {
  return <Desk />;
}
