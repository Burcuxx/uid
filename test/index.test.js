import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createId, uid } from 'uid-lite';

test('generates 21 URL-safe characters by default', () => {
  for (let i = 0; i < 1000; i++) assert.match(uid(), /^[A-Za-z0-9_-]{21}$/);
});

test('supports length, prefix, suffix and alphabet', () => {
  assert.match(uid({ length: 10 }), /^[A-Za-z0-9_-]{10}$/);
  assert.match(uid({ prefix: 'user' }), /^user[A-Za-z0-9_-]{21}$/);
  assert.match(uid({ suffix: '.tmp' }), /^[A-Za-z0-9_-]{21}\.tmp$/);
  assert.match(uid({ alphabet: '0123456789', length: 8 }), /^\d{8}$/);
  assert.equal(uid({ length: 5000 }).length, 5000);
});

test('treats non-BMP characters as single characters', () => {
  assert.match(uid({ alphabet: '🍎🍋', length: 6 }), /^[🍎🍋]{6}$/u);
});

test('createId returns a reusable generator', () => {
  const generateId = createId({ prefix: 'game', length: 12 });
  assert.match(generateId(), /^game[A-Za-z0-9_-]{12}$/);
  assert.notEqual(generateId(), generateId());
});

test('does not repeat IDs', () => {
  const count = 100_000;
  assert.equal(new Set(Array.from({ length: count }, () => uid())).size, count);
});

test('maps bytes to characters without modulo bias', (t) => {
  // Feed every byte value equally often: each character must come out equally often.
  t.mock.method(crypto, 'getRandomValues', (bytes) => {
    for (let i = 0; i < bytes.length; i++) bytes[i] = i % 256;
    return bytes;
  });
  uid({ length: 2048 }); // Use up any real random bytes still in the pool.

  for (const alphabet of ['0123456789', 'abc', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ']) {
    const perCharacter = Math.floor(256 / alphabet.length) * 8;
    const counts = {};
    for (const char of uid({ alphabet, length: perCharacter * alphabet.length })) {
      counts[char] = (counts[char] ?? 0) + 1;
    }
    for (const char of alphabet) assert.equal(counts[char], perCharacter);
  }
});

test('rejects invalid options', () => {
  const tooLong = String.fromCharCode(...Array.from({ length: 257 }, (_, i) => i + 256));
  const invalid = [
    ...[0, -1, 1.5, NaN, Infinity, '10'].map((length) => ({ length })),
    ...['', 'a', 'aab', tooLong].map((alphabet) => ({ alphabet })),
  ];
  for (const options of invalid) assert.throws(() => createId(options), TypeError);
});

test('rejects non-object options instead of using their length', () => {
  assert.throws(() => ['a', 'b'].map(uid), TypeError);
  assert.throws(() => [[1, 2, 3]].map(uid), TypeError);
  assert.throws(() => uid(10), TypeError);
  assert.throws(() => uid(''), TypeError);
});
