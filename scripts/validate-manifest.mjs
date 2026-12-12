import { validate } from '@forge/manifest';

const result = await validate(false, 'manifest.yml');
if (!result.success) {
  console.error(JSON.stringify(result.errors, null, 2));
  process.exit(1);
}
console.log('manifest.yml validated cleanly via @forge/manifest.');
