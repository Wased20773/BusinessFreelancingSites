import { features } from "@/data/features";
import Image from "next/image";

export function FeatureShowcase() {
  return (
    <section className="max-w-[1200px] mx-auto px-3" id="features">
      <div>
        <h2 className="w-fit mx-auto">Features To Be Excited For</h2>

        <ol className="grid grid-cols-[1fr_1fr_1fr]">
          {features.map((feature) => (
            <li key={feature.name} className="flex flex-col items-center">
              {/* Image */}
              <Image src={feature.icon} alt="" aria-hidden="true" width={35} />

              {/* Heading */}
              <h3 className="text-cyan-800">{feature.name}</h3>

              {/* Body */}
              <p className="text-center">{feature.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
