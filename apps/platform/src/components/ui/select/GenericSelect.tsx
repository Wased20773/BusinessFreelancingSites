import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dispatch, SetStateAction } from "react";

type GenericSelectProps = {
  placeholder: string;
  label?: string;
  items: { name: string; key: string }[] | null;
  defaultValue?: string;
  setSelected?: Dispatch<SetStateAction<string | null>>;
};

export function GenericSelect({
  placeholder,
  label,
  items,
  defaultValue,
  setSelected,
}: GenericSelectProps) {
  return (
    <Select defaultValue={defaultValue} onValueChange={setSelected}>
      {/* Same colors as .form-input in globals.css. Written out here because
          the shadcn trigger's own color classes would beat .form-input. */}
      <SelectTrigger
        className="w-full max-w-48 !h-[44px] border-form-input-border bg-form-background text-form-foreground focus-visible:border-input-focus-border focus-visible:ring-2 focus-visible:ring-input-focus-ring dark:bg-form-background dark:hover:bg-form-background"
        disabled={!items}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>

      <SelectContent>
        <SelectGroup>
          {label && <SelectLabel>{label}</SelectLabel>}

          {items?.map((item) => (
            <SelectItem key={item.key} value={item.key}>
              {item.name}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
