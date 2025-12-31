import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface SalesHeaderProps {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBack?: () => void;
}

const SalesHeader: React.FC<SalesHeaderProps> = ({
  title,
  subtitle,
  showBackButton = false,
  onBack
}) => {
  return (
    <div className="flex flex-col space-y-1 mb-8 animate-slide-down">
      <div className="flex items-center gap-2">
        {showBackButton && (
          <button
            onClick={onBack}
            className="p-1 rounded-full bg-secondary/80 hover:bg-secondary transition-colors duration-200"
            aria-label="Go back"
          >
            <ChevronLeft size={16} className="text-muted-foreground" />
          </button>
        )}
        {subtitle && <div className="chip bg-primary/10 text-primary">{subtitle}</div>}
      </div>
      <h1 className="title-large">{title}</h1>
    </div>
  );
};

export default SalesHeader;
