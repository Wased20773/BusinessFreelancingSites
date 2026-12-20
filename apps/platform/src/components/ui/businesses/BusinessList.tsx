import ArrowIcon from "@/components/icons/arrow";
import { BusinessOwnerShip } from "@/types/types";
import { motion } from "motion/react";
import { cardMotion } from "@/components/motion/listMotion";

type BusinessListProps = {
  businesses: BusinessOwnerShip[];
  handleBusinessSelect(businessId: string): Promise<void>;
};

export default function BusinessList({
  businesses,
  handleBusinessSelect,
}: BusinessListProps) {
  return (
    <>
      {/* ######################## */}
      {/* ##### Empty State ##### */}
      {/* ######################## */}
      {businesses.length === 0 ? (
        <section className="border-[0.15rem] border-dashed border-panel-divider rounded-lg px-8 py-5 text-center">
          <h2 className="text-lg font-semibold">None Found</h2>

          <p className="text-muted-foreground">
            You are not currently connected to any business. Create your own or
            wait to be added to an existing business.
          </p>
        </section>
      ) : (
        /* ########################### */
        /* ##### Business List ####### */
        /* ########################### */
        <section>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {businesses.map((businessUser, index) => (
              <motion.li
                key={businessUser.id}
                layout="position"
                {...cardMotion(index)}
              >
                <button
                  type="button"
                  onClick={() =>
                    void handleBusinessSelect(businessUser.business.id)
                  }
                  className="block w-full h-full text-left border border-panel-border rounded-lg shadow-md px-4 py-4 hover:bg-muted transition-colors"
                >
                  <div className="flex flex-col h-full">
                    <h2 className="font-semibold text-lg">
                      {businessUser.business.name}
                    </h2>

                    <p className="text-sm text-muted-foreground capitalize">
                      {businessUser.role.accessLevel}
                    </p>

                    {businessUser.business.domain && (
                      <p className="text-sm text-muted-foreground">
                        {businessUser.business.domain}
                      </p>
                    )}

                    <p className="flex items-center gap-2 text-business-card-link mt-auto pt-5">
                      <span>View locations</span>
                      <ArrowIcon size={15} />
                    </p>
                  </div>
                </button>
              </motion.li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
