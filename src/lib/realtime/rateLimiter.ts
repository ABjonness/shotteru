/** Høyst `limit` hendelser per nøkkel i løpet av `windowMs`. Husker høyst `maxKeys` nøkler. */
export class RateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly maxKeys = 200,
  ) {}

  /** Sant når hendelsen er innenfor grensen. Bare godtatte hendelser telles. */
  allow(key: string, now: number): boolean {
    // Tider fram i tid kommer av at klokken er stilt bakover, og skal ikke låse noen ute.
    const recent = (this.hits.get(key) ?? []).filter((t) => t <= now && now - t < this.windowMs);
    const ok = recent.length < this.limit;
    if (ok) recent.push(now);
    this.hits.delete(key);
    this.hits.set(key, recent);
    if (this.hits.size > this.maxKeys) this.hits.delete(this.hits.keys().next().value!);
    return ok;
  }

  get size() {
    return this.hits.size;
  }
}
