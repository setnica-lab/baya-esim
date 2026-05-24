import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const ADMIN_PACKAGES_API_URL = "https://connect-all-sparkle.lovable.app/api/public/v1/packages";

const AdminPackageSchema = z.object({
  id: z.string().optional(),
  slug: z.string().optional(),
  name: z.string().nullable().optional(),
  countries_label: z.string().nullable().optional(),
  data_label: z.string().nullable().optional(),
  duration_label: z.string().nullable().optional(),
  price: z.union([z.number(), z.string()]).nullable().optional(),
  currency: z.string().nullable().optional(),
  flag: z.string().nullable().optional(),
  features: z.array(z.string()).nullable().optional(),
  hero_tag: z.string().nullable().optional(),
  hero_headline: z.string().nullable().optional(),
  hero_sub: z.string().nullable().optional(),
  badge: z.string().nullable().optional(),
  price_from_label: z.string().nullable().optional(),
  sort_order: z.number().nullable().optional(),
});

const AdminPackagesResponseSchema = z.union([
  z.array(AdminPackageSchema),
  z.object({ packages: z.array(AdminPackageSchema) }),
]);

export type AdminPackage = z.infer<typeof AdminPackageSchema>;

export const getAdminPackages = createServerFn({ method: "GET" })
  .inputValidator((input: { category?: string } | undefined) =>
    z.object({ category: z.string().min(1).max(80).optional() }).parse(input ?? {}),
  )
  .handler(async ({ data }) => {
    const apiKey = process.env.ADMIN_PACKAGES_API_KEY;
    if (!apiKey) {
      console.error("ADMIN_PACKAGES_API_KEY is not configured");
      return [] satisfies AdminPackage[];
    }

    const url = new URL(ADMIN_PACKAGES_API_URL);
    if (data.category) url.searchParams.set("category", data.category);

    try {
      const response = await fetch(url, {
        headers: { "x-api-key": apiKey },
        cache: "no-store",
      });

      if (!response.ok) {
        console.error(`Admin packages API failed: ${response.status} ${await response.text()}`);
        return [] satisfies AdminPackage[];
      }

      const parsed = AdminPackagesResponseSchema.parse(await response.json());
      const packages = Array.isArray(parsed) ? parsed : parsed.packages;
      return packages.sort((a, b) => (a.sort_order ?? 999) - (b.sort_order ?? 999));
    } catch (error) {
      console.error("Admin packages API request failed", error);
      return [] satisfies AdminPackage[];
    }
  });