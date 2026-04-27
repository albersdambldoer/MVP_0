import Link from "next/link";
import { buttonVariants } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <video
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
        autoPlay
        muted
        loop
        playsInline
        src="https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
      />
      <div className="relative z-[1] max-w-lg rounded-3xl border border-border-default bg-bg-base/90 p-10 backdrop-blur">
        <h1 className="font-display text-3xl font-light text-text-pri">This page doesn&apos;t exist</h1>
        <p className="mt-3 text-sm text-text-sec">
          The link may be old, or the scene was archived. Let&apos;s find calm elsewhere.
        </p>
        <Link href="/" className={`${buttonVariants({ variant: "primary", size: "lg" })} mt-8 inline-flex`}>
          Go home
        </Link>
      </div>
    </div>
  );
}
