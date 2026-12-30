#!/usr/bin/env node
// serve.mjs - serve a built folder locally with gzip, for the check scripts and for looking at it.
//
// Usage:
//   node serve.mjs <dir> [--port 4173]
//
// Listens on 127.0.0.1 only and runs until you stop it. qa.mjs and record.mjs do not need it:
// give them the folder and they serve it themselves.
import { fatal, parse } from './lib/common.mjs';
import { serve } from './lib/serve.mjs';
const { pos, opts } = parse(import.meta.url, { values: ['--port'], min: 1 });
try { console.log('Serving ' + pos[0] + ' at ' + (await serve(pos[0], +(opts.port || 4173))).url); } catch (e) { fatal(e.message); }
