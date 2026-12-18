import type { Coordinates } from "@/types/location";
import type { AddressEngine } from "./AddressEngine";

/**
 * Integration point for the future production Bengali address engine.
 *
 * NOT IMPLEMENTED: the real vocabulary, grid projection, and
 * encoding/decoding algorithm are still open design questions (see
 * docs/04_TECHNICAL_DECISIONS.md section 6). When they are specified,
 * implement them here behind the same {@link AddressEngine} interface and
 * swap the singleton used by the app — no map or UI changes needed.
 */
export class BengaliAddressEngine implements AddressEngine {
  async encode(_coordinates: Coordinates): Promise<never> {
    throw new Error(
      "BengaliAddressEngine is not implemented yet: vocabulary and encoding algorithm are still unspecified."
    );
  }

  async decode(_address: string): Promise<never> {
    throw new Error(
      "BengaliAddressEngine is not implemented yet: vocabulary and encoding algorithm are still unspecified."
    );
  }
}
