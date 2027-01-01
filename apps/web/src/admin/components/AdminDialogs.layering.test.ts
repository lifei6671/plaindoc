import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function extractCssZIndex(css: string, selector: string): number {
  const escaped = selector.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escaped}\\s*\\{[^}]*z-index:\\s*(\\d+)`));
  if (!match) {
    throw new Error(`Missing z-index for ${selector}`);
  }
  return Number(match[1]);
}

function extractTailwindZIndex(source: string): number {
  const match = source.match(/z-\[(\d+)\]/);
  if (!match) {
    throw new Error("Missing Tailwind z-[N] class");
  }
  return Number(match[1]);
}

describe("AdminDialogs layering", () => {
  it("renders confirmation dialogs above AdminSpaceCategoriesDialog", () => {
    const stylesCss = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");
    const categoriesDialogTsx = readFileSync(
      resolve(process.cwd(), "src/admin/components/AdminSpaceCategoriesDialog.tsx"),
      "utf8"
    );
    const adminDialogsTsx = readFileSync(
      resolve(process.cwd(), "src/admin/components/AdminDialogs.tsx"),
      "utf8"
    );

    const confirmLayerZ = extractCssZIndex(stylesCss, ".admin-dialog-layer");
    const categoriesDialogZ = extractTailwindZIndex(categoriesDialogTsx);
    const selectContentZ = extractTailwindZIndex(adminDialogsTsx);

    expect(confirmLayerZ).toBeGreaterThan(categoriesDialogZ);
    expect(selectContentZ).toBeGreaterThan(confirmLayerZ);
  });
});
