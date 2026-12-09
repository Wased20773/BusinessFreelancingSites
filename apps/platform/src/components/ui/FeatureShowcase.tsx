import { features } from "@/data/features";

export function FeatureShowcase() {
  return (
    <section className="max-w-[1200px] mx-auto px-3" id="features">
      <div>
        <h2 className="w-fit mx-auto text-center mb-5">
          Features To Be Excited For
        </h2>

        <ol className="grid grid-cols-[1fr] md:grid-cols-[1fr_1fr] lg:grid-cols-[1fr_1fr_1fr] gap-10">
          {features.map((feature) => (
            <li
              key={feature.name}
              className="flex flex-col items-center text-center"
            >
              {/* Icon */}
              <feature.icon
                aria-hidden="true"
                className="size-[35px] text-feature-heading"
              />

              {/* Heading */}
              <h3 className="text-feature-heading">{feature.name}</h3>

              {/* Body */}
              <p>{feature.description}</p>
            </li>
          ))}
        </ol>

        {/* TODO: Add button to redirect to full features list */}
      </div>
    </section>
  );
}
