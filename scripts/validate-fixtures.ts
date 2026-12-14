import fs from 'node:fs';
import path from 'node:path';
import { AssignedWorkItemsResponseSchema, WorkItemContextSchema } from '../src/shared/schemas';

const ROOT = process.cwd();

const RESPONSE_FIXTURES = [
  'fixtures/mock/assigned-work.json',
  'fixtures/mock/permission-denied.json',
  'fixtures/mock/temporary-graph-failure.json',
  'fixtures/recorded/sample-replay-stub.json',
];

const CONTEXT_FIXTURES = [
  'fixtures/mock/work-context-full.json',
  'fixtures/mock/empty-dependencies.json',
  'fixtures/mock/missing-artifacts.json',
];

function assertSanitized(rawText: string, relPath: string) {
  const disallowedEmail = /[a-z0-9._%+-]+@(?!example\.com)[a-z0-9.-]+\.[a-z]{2,}/i;
  if (disallowedEmail.test(rawText)) {
    throw new Error(`Fixture ${relPath} appears to contain a non-synthetic email address.`);
  }
  const realTenantUrl = /https:\/\/(?!example\.atlassian\.net)[a-z0-9-]+\.atlassian\.net/i;
  if (realTenantUrl.test(rawText)) {
    throw new Error(`Fixture ${relPath} appears to reference a non-example atlassian.net domain.`);
  }
}

function main() {
  let count = 0;

  for (const relPath of RESPONSE_FIXTURES) {
    const fullPath = path.join(ROOT, relPath);
    const raw = fs.readFileSync(fullPath, 'utf8');
    assertSanitized(raw, relPath);
    const parsed = AssignedWorkItemsResponseSchema.parse(JSON.parse(raw));
    for (const item of parsed.items) {
      if (item.synthetic !== true) {
        throw new Error(`Fixture ${relPath} item ${item.key ?? item.id} must set synthetic: true.`);
      }
    }
    count += 1;
  }

  for (const relPath of CONTEXT_FIXTURES) {
    const fullPath = path.join(ROOT, relPath);
    const raw = fs.readFileSync(fullPath, 'utf8');
    assertSanitized(raw, relPath);
    const parsed = WorkItemContextSchema.parse(JSON.parse(raw));
    if (parsed.synthetic !== true) {
      throw new Error(`Fixture ${relPath} must set top-level synthetic: true.`);
    }
    count += 1;
  }

  console.log(`Validated ${count} synthetic/recorded Stage 0 fixture files cleanly.`);
}

main();
