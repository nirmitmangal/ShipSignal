import fs from 'node:fs';
import path from 'node:path';
import { AssignedWorkItemsResponseSchema, WorkItemContextSchema } from '../src/shared/schemas';

const FIXTURES_MOCK_DIR = path.resolve(process.cwd(), 'fixtures', 'mock');
const FIXTURES_RECORDED_DIR = path.resolve(process.cwd(), 'fixtures', 'recorded');

interface SeedSummaryEntry {
  file: string;
  schema: 'AssignedWorkItemsResponse' | 'WorkItemContext';
  status: 'ok';
  detail: string;
}

function readJson(filePath: string): unknown {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function runSeed() {
  const entries: SeedSummaryEntry[] = [];

  const assignedFiles = [
    path.join(FIXTURES_MOCK_DIR, 'assigned-work.json'),
    path.join(FIXTURES_MOCK_DIR, 'permission-denied.json'),
    path.join(FIXTURES_MOCK_DIR, 'temporary-graph-failure.json'),
    path.join(FIXTURES_RECORDED_DIR, 'sample-replay-stub.json'),
  ];

  for (const file of assignedFiles) {
    const parsed = AssignedWorkItemsResponseSchema.parse(readJson(file));
    entries.push({
      file: path.relative(process.cwd(), file),
      schema: 'AssignedWorkItemsResponse',
      status: 'ok',
      detail: `mode=${parsed.mode}, items=${parsed.items.length}, outcome=${parsed.traces[0]?.outcome ?? 'none'}`,
    });
  }

  const contextFiles = [
    path.join(FIXTURES_MOCK_DIR, 'work-context-full.json'),
    path.join(FIXTURES_MOCK_DIR, 'empty-dependencies.json'),
    path.join(FIXTURES_MOCK_DIR, 'missing-artifacts.json'),
  ];

  for (const file of contextFiles) {
    const parsed = WorkItemContextSchema.parse(readJson(file));
    entries.push({
      file: path.relative(process.cwd(), file),
      schema: 'WorkItemContext',
      status: 'ok',
      detail: `key=${parsed.workItem.key ?? 'unknown'}, rels=${parsed.relationships.length}, artifacts=${parsed.artifacts.length}`,
    });
  }

  console.log('ShipSignal Stage 0 synthetic fixture seed check:');
  for (const entry of entries) {
    console.log(`  [OK] ${entry.file} (${entry.schema}) -> ${entry.detail}`);
  }
}

runSeed();
