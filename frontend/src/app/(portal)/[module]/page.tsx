import { moduleSlugs } from "@/lib/module-metadata";
import ModuleClient from "./module-client";

export const dynamicParams = false;

export function generateStaticParams() {
  return moduleSlugs.map((module) => ({ module }));
}

export default function ModulePage() {
  return <ModuleClient />;
}
