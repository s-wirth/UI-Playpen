import React from 'react';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="bg-gray-800 border border-gray-700 py-8 px-6 rounded-xl shadow-lg mb-8">
      <h1 className="text-4xl font-bold mb-2 text-gray-100">{title}</h1>
      {subtitle && (
        <p className="text-gray-400 text-lg">{subtitle}</p>
      )}
    </header>
  );
}
