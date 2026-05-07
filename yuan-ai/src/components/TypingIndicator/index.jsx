const TypingIndicator = () => (
  <div className="flex gap-3 mb-6 items-start">
    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600
                    flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
      <span className="text-white text-xs font-bold">Y</span>
    </div>
    <div className="flex gap-1 items-center pt-2">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  </div>
);

export default TypingIndicator;
