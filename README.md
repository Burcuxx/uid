# uid-lite

[![Test](https://github.com/burcuxx/uid/actions/workflows/test.yml/badge.svg)](https://github.com/burcuxx/uid/actions/workflows/test.yml)

Tiny, secure, URL-safe unique ID generator for browsers and Node.js.

- Zero runtime dependencies
- Cryptographically secure: uses `crypto.getRandomValues()` with unbiased sampling
- Custom length, prefix, suffix and alphabet
- Typed IDs: TypeScript knows the prefix, so a `game_` ID can't be passed as a `user_` ID

## Install

Copy [`src/index.ts`](src/index.ts) into your project, for example as `uid.ts`. It is a single file with no imports.

It works in any modern browser and in Node.js 20+.

## Usage

```js
import { uid, createId } from './uid';

uid();                                      // 21 URL-safe characters
uid({ length: 10 });                        // 10 characters
uid({ prefix: 'user' });                    // "user" + 21 characters
uid({ prefix: 'user_', suffix: '.tmp' });   // "user_" + 21 characters + ".tmp"
uid({ alphabet: '0123456789', length: 8 }); // 8 digits
```

Use `createId()` when generating many IDs with the same options. It is faster, because the options are checked only once:

```js
const generateId = createId({ prefix: 'game', length: 12 });

generateId(); // "game" + 12 characters
generateId();
```

## Typed IDs

The prefix and suffix are part of the ID's type, so mixing up IDs is a compile error. This adds nothing to the runtime code.

```ts
import { uid, type Id } from './uid';

function deleteUser(id: Id<'user_'>) {}

deleteUser(uid({ prefix: 'user_' })); // OK
deleteUser(uid({ prefix: 'game_' })); // Type error
deleteUser(uid());                    // Type error
```

## Options

| Option     | Default                  | Description                                       |
| ---------- | ------------------------ | ------------------------------------------------- |
| `length`   | `21`                     | Random characters, not counting prefix and suffix |
| `prefix`   | `''`                     | Added before the ID as is, without a separator    |
| `suffix`   | `''`                     | Added after the ID as is, without a separator     |
| `alphabet` | `A-Z a-z 0-9 _ -`        | 2 to 256 unique characters                        |

Invalid options throw a `TypeError`. To fill an array, use `items.map(() => uid())`, not `items.map(uid)`.

The default ID has 126 bits of randomness, slightly more than a UUID v4 (122 bits). Shorter IDs or smaller alphabets make collisions more likely. IDs stay URL-safe only if your custom prefix, suffix and alphabet are.

## Development

```sh
npm install
npm test # builds, then runs the tests
```

## License

[MIT](LICENSE) © Burcu Ozcan
