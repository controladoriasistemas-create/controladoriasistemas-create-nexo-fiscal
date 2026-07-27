import React from 'react';

interface CondonalLogoProps {
  className?: string;
  height?: number | string;
}

export const CondonalLogo: React.FC<CondonalLogoProps> = ({ className = '', height = 36 }) => {
  return (
    <svg
      viewBox="0 0 340 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ height: height, width: 'auto' }}
      className={`inline-block align-middle shrink-0 ${className}`}
      aria-label="Logo Oficial Grupo Condonal"
    >
      {/* Condonal Orange: #FB6F08 */}
      
      {/* Outer C Emblem in Orange */}
      <path
        d="M 115 0 
           C 40 0, 0 16, 0 44 
           C 0 72, 40 88, 115 88 
           L 115 57 
           C 65 57, 50 52, 50 44 
           C 50 36, 65 31, 115 31 
           Z"
        fill="#FB6F08"
      />

      {/* Inner White Box Cutout inside C emblem */}
      <rect x="42" y="16" width="71" height="56" fill="#FFFFFF" />

      {/* Top Slanted Banner (Parallelogram) for "GRUPO" */}
      <path d="M 98 0 L 212 0 L 187 29 L 73 29 Z" fill="#FB6F08" />

      {/* Text "GRUPO" in White Bold Italic */}
      <text
        x="142"
        y="22"
        fill="#FFFFFF"
        fontSize="21"
        fontWeight="900"
        fontStyle="italic"
        fontFamily="Trebuchet MS, Arial Black, Arial, sans-serif"
        textAnchor="middle"
        letterSpacing="3"
      >
        GRUPO
      </text>

      {/* Text "CONDONAL" in Orange #FB6F08 Bold Italic */}
      <text
        x="66"
        y="70"
        fill="#FB6F08"
        fontSize="48"
        fontWeight="900"
        fontStyle="italic"
        fontFamily="Trebuchet MS, Arial Black, Arial, sans-serif"
        letterSpacing="2.5"
      >
        CONDONAL
      </text>
    </svg>
  );
};
