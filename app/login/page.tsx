import { redirect } from "next/navigation";

// Ancienne page de connexion admin : il n'y a plus qu'une seule page de connexion.
export default function Login() {
  redirect("/connexion");
}
