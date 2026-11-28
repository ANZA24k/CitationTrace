import fs from 'node:fs';import {verifyEvents} from '../web/core.js';
const file=process.argv[2]||'evidence/receipt-0.json';const data=JSON.parse(fs.readFileSync(file));
if(!verifyEvents(data.case,data.events))throw Error('Receipt/event hash chain verification failed');
console.log(`Verified case ${data.case.id}: ${data.events.length} events, ${data.case.reviews} review receipts`);
