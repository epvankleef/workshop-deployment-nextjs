import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valideerScore } from './validatie.js';

function assertFout(uitkomst) {
  assert.equal(uitkomst.ok, false);
  assert.equal(typeof uitkomst.fout, 'string');
  assert.ok(uitkomst.fout.length > 0);
}

test('geldige score: naam wordt getrimd', () => {
  assert.deepEqual(valideerScore({ naam: '  Sanne ', ms: 187 }), { ok: true, naam: 'Sanne', ms: 187 });
});

test('ms op de grenzen 100 en 2000 is geldig', () => {
  assert.equal(valideerScore({ naam: 'Mo', ms: 100 }).ok, true);
  assert.equal(valideerScore({ naam: 'Mo', ms: 2000 }).ok, true);
});

test('ms buiten 100–2000 is ongeldig', () => {
  assertFout(valideerScore({ naam: 'Mo', ms: 99 }));
  assertFout(valideerScore({ naam: 'Mo', ms: 2001 }));
});

test('ms moet een geheel getal zijn (geen komma, geen string)', () => {
  assertFout(valideerScore({ naam: 'Mo', ms: 187.5 }));
  assertFout(valideerScore({ naam: 'Mo', ms: '187' }));
});

test('naam van alleen spaties is ongeldig', () => {
  assertFout(valideerScore({ naam: '   ', ms: 187 }));
});

test('naam mag maximaal 12 tekens zijn', () => {
  assert.equal(valideerScore({ naam: 'abcdefghijkl', ms: 187 }).ok, true);
  assertFout(valideerScore({ naam: 'abcdefghijklm', ms: 187 }));
});

test('emoji tellen als één teken', () => {
  assert.equal(valideerScore({ naam: '🚀'.repeat(12), ms: 187 }).ok, true);
  assertFout(valideerScore({ naam: '🚀'.repeat(13), ms: 187 }));
});

test('geen object of ontbrekende naam is ongeldig', () => {
  assertFout(valideerScore(null));
  assertFout(valideerScore({ ms: 187 }));
});
