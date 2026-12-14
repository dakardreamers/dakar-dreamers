import { redirect } from "next/navigation";

// Les adresses se gèrent dans la page Profil.
export default function Adresses() {
  redirect("/compte/profil");
}
