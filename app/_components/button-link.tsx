import type { ReactNode } from "react";

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
};

export function ButtonLink({ href, children }: ButtonLinkProps) {
  return (
    <a href={href} className="btn-solid micro-caps">
      {children}
    </a>
  );
}
