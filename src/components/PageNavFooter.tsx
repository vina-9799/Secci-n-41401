import { ArrowLeft, ArrowRight } from 'lucide-react';

interface PageNavFooterProps {
  prevLabel?: string;
  onPrev?: () => void;
  nextLabel?: string;
  onNext?: () => void;
}

export function PageNavFooter({
  prevLabel,
  onPrev,
  nextLabel,
  onNext,
}: PageNavFooterProps) {
  return (
    <div className="mt-10 pt-6 border-t border-tiffanyStone/60 flex flex-wrap items-center justify-between gap-3">
      {onPrev && prevLabel ? (
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-tiffanyStone bg-white hover:bg-yorkPlum/30 text-spaceAngel text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-breonneBlue" />
          <span>{prevLabel}</span>
        </button>
      ) : (
        <span />
      )}

      {onNext && nextLabel && (
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-breonneBlue hover:bg-spaceAngel text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          <span>{nextLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
