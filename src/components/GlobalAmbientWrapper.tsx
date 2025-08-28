import React from 'react';

interface GlobalAmbientWrapperProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Wrapper component that ensures proper styling for components
 * that need to work with the ambient environment background
 */
const GlobalAmbientWrapper: React.FC<GlobalAmbientWrapperProps> = ({ 
  children, 
  className = "" 
}) => {
  return (
    <div className={`relative z-20 min-h-screen w-full ${className}`}>
      {children}
    </div>
  );
};

export default GlobalAmbientWrapper;
