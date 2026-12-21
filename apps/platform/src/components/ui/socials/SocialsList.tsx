import type { SocialJson } from "@/types/types";
import Image from "next/image";
import type { Dispatch, SetStateAction } from "react";
import ListCard from "../ListCard";

type SocialListParams = {
  socialsData: SocialJson[];
  isLoading: boolean;
  errorMessage: string | null;
  canManage: boolean;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
};

export default function SocialsList({
  socialsData,
  isLoading,
  errorMessage,
  canManage,
  setIsLoading,
}: SocialListParams) {
  return (
    <ListCard
      columns={["Profile name", "Domain", "Platform"]}
      rows={socialsData.map((social) => ({
        id: social.id,
        title: social.profileName,
        subtitle: social.domain,
        icon: (
          <Image
            className="size-9 rounded-lg bg-social-icon object-contain p-1"
            src={social.icon}
            alt=""
            width={36}
            height={36}
          />
        ),
        href: canManage ? `socials/${social.id}` : undefined,
      }))}
      canManage={canManage}
      onOpen={() => setIsLoading(true)}
      isLoading={isLoading}
      loadingLabel="Loading socials"
      errorMessage={errorMessage}
      emptyTitle="You have no socials"
      emptyMessage={
        canManage
          ? "Add a social to help customers know where else they can find you."
          : "No socials have been added to this location."
      }
    />
  );
}
