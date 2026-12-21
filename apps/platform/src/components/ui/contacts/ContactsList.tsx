import type { ContactJson } from "@/types/types";
import { Building2, UserRound } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import ListCard from "../ListCard";

type ContactsListParams = {
  isLoading: boolean;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
  contactData: ContactJson[];
  errorMessage: string | null;
  canManage: boolean;
};

export default function ContactsList({
  isLoading,
  setIsLoading,
  contactData,
  errorMessage,
  canManage,
}: ContactsListParams) {
  return (
    <ListCard
      columns={["Phone", "Email", "Type"]}
      rows={contactData.map((contact) => {
        const Icon = contact.isPersonal ? UserRound : Building2;

        return {
          id: contact.id,
          title: contact.phoneNumber,
          subtitle: contact.email,
          icon: (
            <span className="flex size-9 items-center justify-center">
              <Icon
                size={26}
                strokeWidth={1.75}
                role="img"
                aria-label={contact.isPersonal ? "Personal" : "Business"}
              />
            </span>
          ),
          href: canManage ? `contacts/${contact.id}` : undefined,
        };
      })}
      canManage={canManage}
      onOpen={() => setIsLoading(true)}
      isLoading={isLoading}
      loadingLabel="Loading contacts"
      errorMessage={errorMessage}
      emptyTitle="You have no contacts"
      emptyMessage={
        canManage
          ? "Add a contact to help customers know who to contact."
          : "No contacts have been added to this location."
      }
    />
  );
}
