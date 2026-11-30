import { redirect } from "next/navigation";

export default function HospitalRegisterPage() {
  redirect("/sign-up?role=personnel");
}
