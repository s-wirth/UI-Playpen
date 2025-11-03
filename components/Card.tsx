import React from 'react';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
}

export default function Card({ children, title, className = '' }: CardProps) {
  return (
    <div className={`bg-gray-800 rounded-xl shadow-md p-6 border border-gray-700 ${className}`}>
      {title && (
        <h3 className="text-xl font-semibold mb-4 text-gray-100">{title}</h3>
      )}
      <div className="text-gray-300">
        {children}
      </div>
    </div>
  );
}
