import { localTransport } from "./localTransport";
import { SupabaseTransport } from "./supabaseTransport";
import type { Transport } from "./types";

/** Settes til «lokal» i tester. */
const STORAGE = "shotterud-transport";

let shared: Transport | null = null;

/** På mobilen ser noen på og venter. TV-en står en hel kveld og skal ikke fylle konsollen når tjenesten er nede. */
const PHONE_DELAYS = [1_000, 2_000, 5_000, 10_000, 15_000];

/** Én felles kobling for hele siden. */
export function getTransport(device: "tv" | "mobil"): Transport {
  if (!shared) {
    let local = false;
    try {
      local = localStorage.getItem(STORAGE) === "lokal";
    } catch {
      // Uten lagring brukes Supabase.
    }
    shared = local ? localTransport : new SupabaseTransport(device === "mobil" ? { delays: PHONE_DELAYS } : {});
  }
  return shared;
}
