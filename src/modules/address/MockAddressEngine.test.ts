import { describe, expect, it } from "vitest";
import { MockAddressEngine } from "./MockAddressEngine";

const DHAKA = { lat: 23.8103, lng: 90.4125 };

describe("MockAddressEngine", () => {
  it("returns the same demo address for the same coordinates", async () => {
    const engine = new MockAddressEngine();
    const first = await engine.encode(DHAKA);
    const second = await engine.encode(DHAKA);
    expect(second).toEqual(first);
  });

  it("flags output as demo with three joined words", async () => {
    const engine = new MockAddressEngine();
    const result = await engine.encode(DHAKA);
    expect(result.isDemo).toBe(true);
    expect(result.words).toHaveLength(3);
    expect(result.formatted).toBe(result.words.join("."));
  });

  it("usually differs between distant points", async () => {
    const engine = new MockAddressEngine();
    const a = await engine.encode(DHAKA);
    const b = await engine.encode({ lat: 22.3569, lng: 91.7832 });
    expect(a.words).not.toEqual(b.words);
  });

  it("decodes addresses encoded earlier in the session", async () => {
    const engine = new MockAddressEngine();
    const encoded = await engine.encode(DHAKA);
    await expect(engine.decode(encoded.formatted)).resolves.toEqual(DHAKA);
  });

  it("refuses to decode unknown triples instead of fabricating coordinates", async () => {
    const engine = new MockAddressEngine();
    await expect(engine.decode("আলো.নদী.পাখি")).rejects.toThrow(/session/);
  });

  it("rejects invalid and out-of-range coordinates", async () => {
    const engine = new MockAddressEngine();
    await expect(engine.encode({ lat: NaN, lng: 0 })).rejects.toThrow(/Invalid/);
    await expect(engine.encode({ lat: 999, lng: 0 })).rejects.toThrow(/range/);
  });
});
