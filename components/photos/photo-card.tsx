type PhotoCardProps = {
  name: string;
  imageUrl: string | null;
  isSelectable?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (name: string) => void;
};

export default function PhotoCard({
  name,
  imageUrl,
  isSelectable = false,
  isSelected = false,
  onToggleSelect,
}: PhotoCardProps) {
  return (
    <div
      className={`group overflow-hidden rounded-3xl border-2 transition ${
        isSelectable && isSelected
          ? "border-zinc-900 bg-zinc-100"
          : "border-zinc-200 bg-zinc-50 hover:border-zinc-300"
      }`}
    >
      <div className="relative">
        {imageUrl ? (
          <img src={imageUrl} alt={name} className="h-64 w-full object-cover" />
        ) : (
          <div className="flex h-64 items-center justify-center bg-zinc-100 text-zinc-500">Unable to load</div>
        )}
        {isSelectable && (
          <button
            type="button"
            onClick={() => onToggleSelect?.(name)}
            className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/20"
          >
            <div
              className={`flex items-center justify-center h-6 w-6 rounded border-2 transition ${
                isSelected
                  ? "bg-zinc-900 border-zinc-900"
                  : "border-white bg-transparent group-hover:border-white"
              }`}
            >
              {isSelected && (
                <svg className="h-4 w-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </div>
          </button>
        )}
      </div>
      <div className="border-t border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-600 truncate">
        {name}
      </div>
    </div>
  );
}
