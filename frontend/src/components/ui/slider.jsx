export default function Slider({
  value = [0],
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  fillClassName = 'bg-fs-green',
}) {
  const current = value?.[0] ?? min
  const pct = ((current - min) / (max - min)) * 100

  return (
    <div className="relative h-6 flex items-center">
      <div className="absolute left-0 right-0 h-1.5 rounded-full bg-[#E2E8F0]" />
      <div
        className={`absolute left-0 h-1.5 rounded-full ${fillClassName}`}
        style={{ width: `${pct}%` }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(e) => onValueChange?.([Number(e.target.value)])}
        className="relative w-full h-6 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-fs-green"
      />
    </div>
  )
}
