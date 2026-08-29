import React from 'react';

// Zabbix Official Red-Background Stylized 'Z' Emblem
export const ZabbixLogo: React.FC<{ className?: string; size?: number }> = ({ 
  className = "w-6 h-6", 
  size = 24 
}) => {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="100" height="100" rx="18" fill="#D32F2F" />
      {/* Zabbix bold stylized Z */}
      <path
        d="M24 24H76V36L38 68H76V80H24V68L62 36H24V24Z"
        fill="white"
      />
    </svg>
  );
};

// Zabbix Full Brand Wordmark with Emblem
export const ZabbixFullLogo: React.FC<{ size?: number }> = ({ size = 26 }) => {
  return (
    <div className="flex items-center space-x-2">
      <ZabbixLogo size={size} className="rounded-md shadow-sm" />
      <span className="text-base font-black tracking-wider text-white">ZABBIX</span>
    </div>
  );
};
