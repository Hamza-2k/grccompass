import Link from "next/link";
import { duplexPair } from "stream";
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/login");
}
