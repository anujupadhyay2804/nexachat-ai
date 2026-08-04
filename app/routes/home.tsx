import { redirect } from "react-router";

export function loader() {
  throw redirect("/chat");
}

export default function Home() {
  return null;
}
