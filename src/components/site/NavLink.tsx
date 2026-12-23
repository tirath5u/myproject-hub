import * as React from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { HUB } from "./nav";

/** Moves inside this site without a reload. Every other address is a normal link. */
export function NavLink({ href, children, ...rest }: { href: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const path = href.startsWith(HUB) ? href.slice(HUB.length) || "/" : null;
  const here = useRouterState({ select: (s) => s.location.pathname });
  if (!path) return <a href={href} {...rest}>{children}</a>;
  return <Link to={path as "/"} aria-current={path === here ? "page" : undefined} {...rest}>{children}</Link>;
}
