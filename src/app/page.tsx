import { redirect } from "next/navigation";
import { getUserEmail } from "../lib/session";
import LandingPage from "../components/LandingPage";

export default async function Home() {
    if (await getUserEmail()) redirect("/dashboard");
    return <LandingPage />;
}
