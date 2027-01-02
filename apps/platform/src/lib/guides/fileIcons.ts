import type { StaticImageData } from "next/image";
import {
  CodeXml,
  File,
  Globe,
  Settings,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import CSharpIcon from "@/components/icons/csharp.svg";
import DotenvIcon from "@/components/icons/dotenv.svg";
import HtmlIcon from "@/components/icons/html5.svg";
import JavaIcon from "@/components/icons/java.svg";
import JavaScriptIcon from "@/components/icons/javascript.svg";
import JsonIcon from "@/components/icons/json.svg";
import PhpIcon from "@/components/icons/php.svg";
import PythonIcon from "@/components/icons/python.svg";
import ReactIcon from "@/components/icons/react.svg";
import SvelteIcon from "@/components/icons/svelte.svg";
import TypeScriptIcon from "@/components/icons/typescript.svg";
import VueIcon from "@/components/icons/vuedotjs.svg";

const ICONS_BY_EXTENSION: Record<string, StaticImageData | LucideIcon> = {
  js: JavaScriptIcon,
  mjs: JavaScriptIcon,
  jsx: ReactIcon,
  tsx: ReactIcon,
  ts: TypeScriptIcon,
  mts: TypeScriptIcon,
  vue: VueIcon,
  svelte: SvelteIcon,
  html: HtmlIcon,
  py: PythonIcon,
  java: JavaIcon,
  cs: CSharpIcon,
  php: PhpIcon,
  env: DotenvIcon,
  json: JsonIcon,
  xml: CodeXml,
  properties: Settings,
};

/** The icon for a code block's label, such as "server.mjs" or "Terminal". */
export function getFileIcon(label: string): StaticImageData | LucideIcon {
  if (label.startsWith("Terminal")) return Terminal;
  if (label === "Browser") return Globe;
  if (label === "Your Application class") return JavaIcon;

  return ICONS_BY_EXTENSION[label.split(".").pop() ?? ""] ?? File;
}
