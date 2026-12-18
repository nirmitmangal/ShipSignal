import { SharedReplayAdapter } from '../../src/shared/twg/replay-bundle';

async function run() {
  const adapter = new SharedReplayAdapter();
  const list = await adapter.getAssignedWorkItems();
  const kan4 = list.items.find((i) => i.key === 'KAN-4');
  const kan5 = list.items.find((i) => i.key === 'KAN-5');
  const kan6 = list.items.find((i) => i.key === 'KAN-6');
  console.log('KAN-4:', kan4?.key, kan4?.summary, kan4?.status, kan4?.priority, kan4?.assigneeName);
  console.log('KAN-5:', kan5?.key, kan5?.summary, kan5?.status, kan5?.priority, kan5?.assigneeName);
  console.log('KAN-6:', kan6?.key, kan6?.summary, kan6?.status, kan6?.priority, kan6?.assigneeName);
  const ctx5 = await adapter.getWorkItemContext('KAN-5');
  const ctx4 = await adapter.getWorkItemContext('KAN-4');
  console.log('KAN-5 edges:', ctx5.relationships.map((r) => `${r.fromKey}-[${r.kind}]->${r.toKey}`));
  console.log('KAN-4 edges:', ctx4.relationships.map((r) => `${r.fromKey}-[${r.kind}]->${r.toKey}`));
}

run();
