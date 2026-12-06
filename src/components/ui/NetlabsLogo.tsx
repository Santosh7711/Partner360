import React from 'react';

interface NetlabsLogoProps {
  collapsed?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const NetlabsLogo: React.FC<NetlabsLogoProps> = ({ collapsed = false, size = 'md' }) => {
  const iconDim = size === 'sm' ? 28 : size === 'lg' ? 40 : 34;

  return (
    <div className="flex items-center gap-2.5 min-w-0 select-none">
      {/* Preserved Netlabs geometric prism/node emblem */}
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="10" fill="#7C3AED" />
        <path
          d="M10.5 25V11H14.1L21.9 20.6V11H25.5V25H21.9L14.1 15.4V25H10.5Z"
          fill="#FFFFFF"
        />
        <circle cx="25.5" cy="11" r="2.75" fill="#F97316" />
      </svg>

      {!collapsed && (
        <div className="flex flex-col leading-tight min-w-0">
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="font-display font-extrabold tracking-tight text-[#1E293B] text-[15px]">
              NETLABS
            </span>
            <span className="font-display font-semibold text-[#7C3AED] text-[13.5px]">
              Partner360
            </span>
          </div>
          {size === 'lg' && (
            <span className="text-xs text-[#64748B] mt-0.5 truncate">
              Intelligent Partner &amp; Customer Management
            </span>
          )}
        </div>
      )}
    </div>
  );
};
