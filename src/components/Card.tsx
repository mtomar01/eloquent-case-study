import type { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  noPadding?: boolean;
}

export function Card({ children, className = '', noPadding = false, ...rest }: CardProps) {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-100/50 overflow-hidden ${noPadding ? '' : 'p-6'} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
