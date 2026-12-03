// Not in the nav and hidden from search engines. Only the admin Dashboard links here.
export const metadata = { title: "DropTheFire Music Awards", robots: { index: false, follow: false } };
// Page background matches the black of the banner image. Applies to the awards pages only.
export default function AwardsLayout({ children }: { children: React.ReactNode }) {
  return (<><style>{`body{background:#0B0B0C}`}</style>{children}</>);
}
