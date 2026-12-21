import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SNOWLUMA_MANIFEST } from '../manifest.js';
import { decodeUtf8TextFile, qqFileKind } from '../files.js';
import { faceCaption, faceIds } from '../faces.js';

test('app.json matches SNOWLUMA_MANIFEST metadata', () => {
  const manifest = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'));
  assert.equal(manifest.id, 'snowluma');
  assert.equal(manifest.apiVersion, 3);
  assert.equal(manifest.traits.account.platform, 'qq');
  assert.equal(manifest.id, SNOWLUMA_MANIFEST.id);
});

test('file and face helpers work purely via qiuyue-app-sdk', () => {
  assert.equal(qqFileKind('notes.md')?.kind, 'text');
  assert.equal(qqFileKind('archive.zip'), undefined);
  assert.equal(decodeUtf8TextFile(Buffer.from('hello world', 'utf8'), 'notes.txt'), 'hello world');
  assert.equal(faceCaption('424', { '424': '续标识' }), 'QQ system face 424 续标识, as it looks:');
  assert.deepEqual(faceIds({
    kind: 'message',
    payload: { message: [{ type: 'face', data: { id: '424' } }] },
  }), ['424']);
});
