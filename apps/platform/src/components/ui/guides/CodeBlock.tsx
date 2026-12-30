"use client";

import {
  CODE_LANGUAGES,
  PACKAGE_MANAGERS,
  type PackageManager,
} from "@/data/guides";
import { getFileIcon } from "@/lib/guides/fileIcons";
import { usePickedOption } from "@/lib/guides/usePickedOption";
import { CopyCodeButton } from "./CopyCodeButton";
import { GuideIcon } from "./GuideIcon";

function OptionSwitch<T extends string>({
  name,
  options,
  active,
  onPick,
}: {
  name: string;
  options: readonly T[];
  active: T;
  onPick: (option: T) => void;
}) {
  return (
    <div role="group" aria-label={name} className="flex shrink-0 gap-1">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onPick(option)}
          aria-pressed={option === active}
          className={[
            "rounded-md px-2 py-1 transition-opacity",
            option === active
              ? "bg-code-block-foreground/15"
              : "opacity-75 hover:opacity-100",
          ].join(" ")}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function CodeBlock({
  label,
  code,
  typescript,
  typescriptOnly = false,
}: {
  label: string;
  code: string | Record<PackageManager, string>;
  typescript?: { label: string; code: string };
  typescriptOnly?: boolean;
}) {
  const [packageManager, pickPackageManager] = usePickedOption(
    "package-manager",
    PACKAGE_MANAGERS,
  );
  const [language, pickLanguage] = usePickedOption(
    "code-language",
    CODE_LANGUAGES,
  );

  const isTypeScript = language === "TypeScript";
  if (typescriptOnly && !isTypeScript) return null;

  const block = typescript && isTypeScript ? typescript : { label, code };
  const shownCode =
    typeof block.code === "string" ? block.code : block.code[packageManager];

  return (
    <div className="mt-3 overflow-hidden rounded-xl bg-guide-code text-code-block-foreground shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-code-block-foreground/15 px-4 py-2">
        <div className="flex min-w-0 items-center gap-3 overflow-x-auto font-mono text-xs">
          <span className="flex shrink-0 items-center gap-1.5">
            <GuideIcon icon={getFileIcon(block.label)} className="size-4" />
            {block.label}
          </span>
          {typeof code !== "string" && (
            <OptionSwitch
              name="Package manager"
              options={PACKAGE_MANAGERS}
              active={packageManager}
              onPick={pickPackageManager}
            />
          )}
          {typescript && (
            <OptionSwitch
              name="Language"
              options={CODE_LANGUAGES}
              active={language}
              onPick={pickLanguage}
            />
          )}
        </div>
        <div className="shrink-0">
          <CopyCodeButton code={shownCode} />
        </div>
      </div>
      <pre className="max-h-[480px] overflow-auto p-4 text-sm">
        <code>{shownCode}</code>
      </pre>
    </div>
  );
}
