// The ".js" extension is required: crypto-js has no "exports" map, so Node's
// ESM resolver (used when loading dist/index.mjs) only finds the exact file.
import sha256 from "crypto-js/sha256.js";

/**
 * The sha256ToHex function takes a string or array of unknowns and returns the SHA-256 hash of that data as a hexadecimal string.
 *
 *
 * @param data: TData Specify the type of data that can be passed
 *
 * @return A hexadecimal string
 *
 */
export async function sha256ToHex<TData extends string | unknown[]>(
  data: TData
): Promise<string> {
  const dataToBeHashed = typeof data === "string" ? data : JSON.stringify(data);

  return sha256(dataToBeHashed).toString();
}
