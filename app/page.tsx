import { redirect } from "next/navigation";

// Mock mode: skip auth, go straight to the app.
export default function HomePage() {
  redirect("/discover");
}
