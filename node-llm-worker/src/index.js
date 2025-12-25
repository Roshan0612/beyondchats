import 'dotenv/config';
import { runPipeline } from './pipeline.js';

const INTERVAL_MS = parseInt(process.env.PIPELINE_INTERVAL_MS || '30000');

console.log('🚀 BeyondChats LLM Worker started');

runPipeline().catch(err => {
  console.error('Pipeline error:', err.message);
});

setInterval(async () => {
  await runPipeline().catch(err => {
    console.error('Pipeline error:', err.message);
  });
}, INTERVAL_MS);

process.on('SIGINT', () => {
  process.exit(0);
});
