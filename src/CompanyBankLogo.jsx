import React from 'react';

export default function CompanyBankLogo({ className }) {
  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 48 48" focusable="false">
        <path d="M24 4 5 14h38L24 4Z" fill="#176345" />
        <path d="M8 17h32v3H8zM7 39h34v3H7z" fill="#176345" />
        <path d="M12 23v12m8-12v12m8-12v12" fill="none" stroke="#176345" strokeLinecap="round" strokeWidth="3" />
        <circle cx="36" cy="33" r="9" fill="#f1c75b" stroke="#f4fff7" strokeWidth="2" />
        <text x="36" y="37" fill="#654b0c" fontFamily="Arial, sans-serif" fontSize="12" fontWeight="700" textAnchor="middle">₹</text>
      </svg>
    </span>
  );
}
