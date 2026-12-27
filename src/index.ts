export interface UidOptions<Prefix extends string = string, Suffix extends string = string> {
  /** Number of random characters, excluding prefix and suffix. Default: 21. */
  length?: number;
  /** Text placed before the random part, exactly as given. */
  prefix?: Prefix;
  /** Text placed after the random part, exactly as given. */
  suffix?: Suffix;
  /** 2 to 256 unique characters to pick from. Default: A-Z, a-z, 0-9, "_" and "-". */
  alphabet?: string;
}

/** A string type that keeps the prefix and suffix, such as `user_${string}`. */
export type Id<Prefix extends string = '', Suffix extends string = ''> =
  `${Prefix}${string}${Suffix}`;

const URL_SAFE = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-'];

// Random bytes are fetched in batches, because each getRandomValues() call is costly.
const pool = new Uint8Array(2048);
let position = pool.length;

/** Creates a reusable ID generator. */
export function createId<Prefix extends string = '', Suffix extends string = ''>(
  options: UidOptions<Prefix, Suffix> = {},
): () => Id<Prefix, Suffix> {
  const { length = 21, prefix = '', suffix = '', alphabet } = options;
  const chars = alphabet === undefined ? URL_SAFE : [...alphabet];
  const size = chars.length;

  if (
    // Strings and arrays have a `length`, so `items.map(uid)` would make very short IDs.
    typeof options !== 'object' ||
    Array.isArray(options) ||
    !Number.isInteger(length) ||
    length < 1 ||
    size < 2 ||
    size > 256 ||
    (chars !== URL_SAFE && new Set(chars).size !== size)
  ) {
    throw new TypeError('Invalid uid options');
  }

  // Bytes at or above the largest multiple of `size` are skipped to avoid modulo bias.
  const limit = 256 - (256 % size);

  return () => {
    let id: string = prefix;
    for (let remaining = length; remaining > 0; ) {
      if (position === pool.length) {
        crypto.getRandomValues(pool);
        position = 0;
      }
      const byte = pool[position++]!;
      if (byte < limit) {
        id += chars[byte % size];
        remaining--;
      }
    }
    return (id + suffix) as Id<Prefix, Suffix>;
  };
}

const defaultId = createId();

/** Generates a single ID. */
export const uid = <Prefix extends string = '', Suffix extends string = ''>(
  options?: UidOptions<Prefix, Suffix>,
): Id<Prefix, Suffix> =>
  options === undefined ? (defaultId() as Id<Prefix, Suffix>) : createId(options)();
