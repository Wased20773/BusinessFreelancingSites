import { features } from "@/data/features";

export function FeatureShowcase() {
  return (
    <section className="max-w-[1200px] mx-auto px-3" id="features">
      <div>
        <h2 className="w-fit mx-auto">Features To Be Excited For</h2>

        <ol className="grid grid-cols-[1fr_1fr_1fr] text-center">
          {features.map((feature) => (
            <li key={feature.name}>
              {/* Heading */}
              <h3>{feature.name}</h3>

              {/* Body */}
              <p>{feature.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
