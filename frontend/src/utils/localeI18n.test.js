import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_LOCALE,
  resolveWithFallback,
  validateTranslationTemplates,
} from './localeI18n.js';

test('builtin translation templates pass validation', () => {
  const result = validateTranslationTemplates();
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
});

test('validateTranslationTemplates catches missing placeholders and malformed braces', () => {
  const badResources = {
    'en-IN': {
      greeting: 'Alert for {scam_type}: call {helpline}',
    },
    'hi-IN': {
      greeting: 'Alert for {scam_type}',
    },
  };
  const missingResult = validateTranslationTemplates(badResources, 'en-IN');
  assert.equal(missingResult.valid, false);
  assert.ok(missingResult.errors.some((e) => e.error.includes('helpline')));

  const malformedResources = {
    'en-IN': {
      greeting: 'Alert {broken',
    },
    'hi-IN': {
      greeting: 'ok',
    },
  };
  const malformedResult = validateTranslationTemplates(malformedResources, 'en-IN');
  assert.equal(malformedResult.valid, false);
  assert.ok(malformedResult.errors.some((e) => e.error.includes('Malformed')));
});

test('resolveWithFallback returns deterministic fallback metadata for unsupported locale', () => {
  const supported = resolveWithFallback('common.loading', 'hi-IN');
  assert.equal(supported.locale, 'hi-IN');
  assert.equal(supported.fallbackUsed, false);

  const unsupported = resolveWithFallback('common.loading', 'fr-FR');
  assert.equal(unsupported.locale, DEFAULT_LOCALE);
  assert.equal(unsupported.requestedLocale, 'fr-FR');
  assert.equal(unsupported.fallbackUsed, true);
  assert.equal(unsupported.value, 'Loading...');
});

test('resolveWithFallback handles missing keys gracefully without throwing', () => {
  const missing = resolveWithFallback('nonexistent.key', 'hi-IN');
  assert.equal(missing.value, 'nonexistent.key');
  assert.equal(missing.fallbackUsed, true);
  assert.equal(missing.locale, DEFAULT_LOCALE);
});
