import { z } from "zod";

function requiredText(label: string) {
  return z
    .string({ error: `Isi ${label}.` })
    .trim()
    .min(1, `Isi ${label}.`);
}

export function numberInput(
  label: string,
  min: number,
  max = Number.MAX_SAFE_INTEGER,
  integer = true,
) {
  return requiredText(label).refine((text) => {
    const value = Number(text);
    return (
      Number.isFinite(value) &&
      value >= min &&
      value <= max &&
      (!integer || Number.isInteger(value))
    );
  }, `${label} tidak valid.`);
}

const status = z.enum(["active", "noactive"], { error: "Pilih status." });
const email = z.email({ error: "Masukkan email akun yang valid." });
const features = z
  .string()
  .refine(
    (text) => text.split(/\r?\n/).filter((line) => line.trim()).length <= 20,
    "Masukkan maksimal 20 fitur.",
  );

export const productFormSchema = z.object({
  name: requiredText("nama produk").max(
    200,
    "Nama produk maksimal 200 karakter.",
  ),
  code: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z0-9-]*$/,
      "Kode produk hanya boleh berisi huruf, angka, atau strip.",
    ),
  description: z.string().max(2000, "Deskripsi maksimal 2000 karakter."),
  status,
});

export const catalogPlanFormSchema = z.object({
  product_id: numberInput("produk", 1),
  name: requiredText("nama paket").max(
    100,
    "Nama paket maksimal 100 karakter.",
  ),
  price: numberInput("Harga per akun", 0, Number.MAX_SAFE_INTEGER, false),
  duration_months: numberInput("Durasi", 1, 120),
  user_limit: numberInput("Kuota akun owner", 1).optional(),
  sort_order: z.union([
    z.literal(""),
    numberInput("Urutan tampil", Number.MIN_SAFE_INTEGER),
  ]),
  badge: z.string().max(30, "Label paket maksimal 30 karakter."),
  features,
  status,
});

export const demoPlanFormSchema = z.object({
  name: requiredText("nama paket"),
  code: requiredText("kode paket").regex(
    /^[A-Za-z0-9-]+$/,
    "Kode paket hanya boleh berisi huruf, angka, atau strip.",
  ),
  planType: z.string().max(48, "Jenis paket maksimal 48 karakter."),
  months: numberInput("Durasi", 1, 120),
  price: numberInput("Harga total", 0),
  users: numberInput("Batas user", 1),
  order: numberInput("Urutan", 1),
  enabled: z.enum(["yes", "no"], { error: "Pilih status." }),
});

export const changePlanFormSchema = z.object({
  plan: requiredText("paket"),
});

export const demoLicenseFormSchema = changePlanFormSchema.extend({
  account: requiredText("nama akun").max(
    100,
    "Nama akun maksimal 100 karakter.",
  ),
  email,
});

export const dashboardLicenseFormSchema = z
  .object({
    customer_id: numberInput("pelanggan", 1),
    plan: numberInput("paket", 1),
    account_role: z.enum(["owner", "staff"], { error: "Pilih jenis akun." }),
    store: z.string().trim(),
    account_ref: z.string().trim().max(100, "ID akun maksimal 100 karakter."),
    account: z.string().trim().max(100, "Nama akun maksimal 100 karakter."),
    email: z
      .string()
      .trim()
      .pipe(z.literal("").or(email)),
    auto_renew: z.literal("1").optional(),
    notes: z.string().max(5000, "Catatan maksimal 5000 karakter."),
  })
  .refine(
    ({ account_role, store }) =>
      account_role !== "staff" || store.trim().length > 0,
    { message: "Isi kode toko untuk akun staf.", path: ["store"] },
  );
