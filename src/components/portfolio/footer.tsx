import Link from "next/link";

export function Footer() {
  return (
    <footer className="vb-footer">
      <p>&copy; {new Date().getFullYear()} Mohammed Bin Shamlan</p>
      <Link href="/experiment" prefetch={false}>
        How this site was built
      </Link>
    </footer>
  );
}
