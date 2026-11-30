import { readFileSync, writeFileSync } from 'node:fs';
const C = JSON.parse(readFileSync('content/m2l3.json', 'utf8'));
const { cardsPdf } = await import('../../templates/cardsPdf.js');
const store = { ownPain: 'Month-end close takes 14 days', ownProcess: 'Month-end close', ownPainOwner: 'Henrik, finance analyst', ownSponsor: 'Sarah Chen, CFO', ownRoot: 'Ownership of the close was never set', ownOpportunity: 'One close checklist with owners and automatic hand-offs', ownCategory: 'Workflow Automation', ownTools: 'n8n, Airtable', ownSensitivity: 'Confidential', ownEffort: 'M', ownValue: 'High — €340k “est.”' };
const blob = cardsPdf({ content: C, store: { get: (k) => store[k] } });
writeFileSync('planning/prototypes/r5/test-cards.pdf', Buffer.from(await blob.arrayBuffer()));
console.log('bytes', blob.size);
