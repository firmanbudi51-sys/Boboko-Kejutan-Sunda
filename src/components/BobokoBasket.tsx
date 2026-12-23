interface BobokoBasketProps {
  ready: boolean;
  opening?: boolean;
}

export function BobokoBasket({ ready, opening = false }: BobokoBasketProps) {
  return (
    <div
      className={`boboko-scene mx-auto ${
        opening ? 'animate-boboko-opening' : ready ? 'animate-boboko-ready' : ''
      }`}
      aria-hidden="true"
    >
      {ready && !opening && (
        <div className="animate-pulse-ring absolute inset-1 rounded-full bg-amber-300/45" />
      )}
      <div className="boboko-shadow" />
      <div className="boboko-base" />
      <div className="boboko-body" />
      <div className="boboko-ribbon" />
      <div className="boboko-rim" />
      <div className="boboko-lid">
        <div className="boboko-knob" />
      </div>
    </div>
  );
}
