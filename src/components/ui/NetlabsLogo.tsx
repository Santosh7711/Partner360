import React from 'react';

interface NetlabsLogoProps {
  collapsed?: boolean;
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
}

export const NetlabsLogo: React.FC<NetlabsLogoProps> = ({
  collapsed = false,
  size = 'md',
  inverted = false,
}) => {
  const iconDim = size === 'sm' ? 30 : size === 'lg' ? 40 : 34;

  return (
    <div className="flex items-center gap-2.5 min-w-0 select-none">
      {/* Preserved Netlabs geometric prism/node emblem */}
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_2px_6px_rgba(124,58,237,0.22)]"
        aria-hidden="true"
      >
        <rect
          width="36"
          height="36"
          rx="10"
          fill={inverted ? '#FFFFFF' : '#7C3AED'}
        />
        <path
          d="M10.5 25V11H14.1L21.9 20.6V11H25.5V25H21.9L14.1 15.4V25H10.5Z"
          fill={inverted ? '#7C3AED' : '#FFFFFF'}
        />
        <circle cx="25.5" cy="11" r="2.75" fill="#F97316" />
      </svg>

      {!collapsed && (
        <div className="flex flex-col leading-tight min-w-0">
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span
              className={`font-display font-extrabold tracking-tight ${
                size === 'lg' ? 'text-[17px]' : 'text-[15px]'
              } ${inverted ? 'text-white' : 'text-[#1E293B]'}`}
            >
              NETLABS
            </span>
            <span
              className={`font-display font-semibold ${
                size === 'lg' ? 'text-[15px]' : 'text-[13.5px]'
              } ${inverted ? 'text-[#E9D5FF]' : 'text-[#7C3AED]'}`}
            >
              Partner360
            </span>
          </div>
          {size === 'lg' && (
            <span
              className={`text-xs mt-0.5 truncate ${
                inverted ? 'text-white/80' : 'text-[#64748B]'
              }`}
            >
              Intelligent Partner &amp; Customer Management
            </span>
          )}
        </div>
      )}
    </div>
  );
};
