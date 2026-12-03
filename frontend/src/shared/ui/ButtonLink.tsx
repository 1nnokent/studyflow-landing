import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface ButtonLinkProps {
  to: string;
  children: ReactNode;
  secondary?: boolean;
  className?: string;
}

export function ButtonLink({ to, children, secondary = false, className = '' }: ButtonLinkProps) {
  return (
    <Link to={to} className={`button button-${secondary ? 'secondary' : 'primary'} ${className}`}>
      {children}
    </Link>
  );
}
