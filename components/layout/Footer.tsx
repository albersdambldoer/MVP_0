import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border-default bg-bg-subtle py-16">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-6 md:grid-cols-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-text-ter">
            About
          </p>
          <p className="mt-3 max-w-xs text-sm text-text-sec">
            Ambient Life is slow, intentional video — window light, kitchens, rain,
            and city walks. Built for real rooms and real attention.
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-text-ter">
            Categories
          </p>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-text-sec">
            <li>
              <Link className="hover:text-text-pri" href="/watch?category=rain">
                Rain
              </Link>
            </li>
            <li>
              <Link
                className="hover:text-text-pri"
                href="/watch?category=fireplace"
              >
                Fireplace
              </Link>
            </li>
            <li>
              <Link className="hover:text-text-pri" href="/watch?category=walks">
                City walks
              </Link>
            </li>
            <li>
              <Link
                className="hover:text-text-pri"
                href="/watch?category=cooking"
              >
                Cooking
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-text-ter">
            Legal
          </p>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-text-sec">
            <li>
              <span className="text-text-ter">Terms</span>
            </li>
            <li>
              <span className="text-text-ter">Privacy</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-[1400px] flex-col gap-2 px-6 text-center md:flex-row md:items-center md:justify-between md:text-left">
        <p className="text-xs text-text-ter">© 2025 Ambient Life</p>
        <p className="font-display text-sm italic text-text-ter">
          Made for those who slow down
        </p>
      </div>
    </footer>
  );
}
