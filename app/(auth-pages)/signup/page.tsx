import Link from "next/link";
import { SignupForm } from "../../../components/ui/signup-form"

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen font-sans">

      {/* ── Left panel ── */}
      <div className="relative hidden w-[44%] flex-shrink-0 flex-col justify-between overflow-hidden bg-[#0d1117] p-12 lg:flex">

        
        <div className="relative z-10 flex items-center gap-3">
         
          <span className="font-serif text-xl text-slate-100 tracking-tight">
            GRC<span className="text-sky-400">Compass</span>
          </span>
        </div>

        {/* Body copy */}
        <div className="relative z-10">
          <h2 className="mb-4 font-serif text-3xl italic leading-snug text-slate-200">
            Navigate compliance<br />
            with 
            <span className="not-italic text-sky-400">GRCCompass</span>
          </h2>
          <p className="max-w-[280px] text-sm leading-relaxed text-slate-500">
            The intelligent platform for compliance professionals navigating
            multi-jurisdictional regulatory requirements.
          </p>
          <ul className="mt-7 space-y-3">
            {[
              "AI-powered regulatory guidance",
              "Multi-jurisdiction framework search",
              "Automated compliance reporting",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 font-mono text-[11px] tracking-wide text-slate-500">
                <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-sky-400/60" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <p className="relative z-10 font-mono text-[11px] text-slate-700">
          © {new Date().getFullYear()} GRCCompass · Secured Approach
        </p>
      </div>

      {/* ── Right panel ── */}
     <div className="flex w-full items-center justify-center lg:w-[56%]">
        <SignupForm />
    </div>
      


    </div>
  );
}