import assert from 'node:assert/strict';
import test from 'node:test';
import { pvpSocketUrl, reconnectDelayMs } from '../lib/pvp/socket.ts';

test('builds the socket url with the ticket', () => {
  assert.equal(pvpSocketUrl('wss://h.example', 'abc'), 'wss://h.example/ws/pvp?ticket=abc');
});

test('a trailing slash on the base is removed', () => {
  assert.equal(pvpSocketUrl('wss://h.example/', 'abc'), 'wss://h.example/ws/pvp?ticket=abc');
});

test('http bases are converted to ws and https to wss', () => {
  assert.equal(pvpSocketUrl('https://h.example', 't'), 'wss://h.example/ws/pvp?ticket=t');
  assert.equal(pvpSocketUrl('http://localhost:8080', 't'), 'ws://localhost:8080/ws/pvp?ticket=t');
});

test('the ticket is url-encoded', () => {
  assert.equal(pvpSocketUrl('ws://h', 'a b&c'), 'ws://h/ws/pvp?ticket=a%20b%26c');
});

test('a missing base throws and names the env variable', () => {
  assert.throws(() => pvpSocketUrl(undefined, 'x'), /NEXT_PUBLIC_PVP_WS_URL/);
  assert.throws(() => pvpSocketUrl('', 'x'), /NEXT_PUBLIC_PVP_WS_URL/);
});

test('reconnect delays are 500, 1000, 2000 and then give up', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(reconnectDelayMs), [500, 1000, 2000, -1, -1]);
});

import { pvpBaseUrl } from '../lib/pvp/socket.ts';

test('the socket follows the page address unless a real host is configured', () => {
  const https = { protocol: 'https:', host: 'app.example.com' };
  const lan = { protocol: 'http:', host: '192.168.1.5:3000' };
  assert.equal(pvpBaseUrl(undefined, https), 'wss://app.example.com');
  assert.equal(pvpBaseUrl('', lan), 'ws://192.168.1.5:3000');
  // The old default only works on the server's own machine, so a phone must not use it.
  assert.equal(pvpBaseUrl('ws://localhost:8080', lan), 'ws://192.168.1.5:3000');
  assert.equal(pvpBaseUrl('ws://127.0.0.1:8080', https), 'wss://app.example.com');
  assert.equal(pvpBaseUrl('wss://realtime.example.com', lan), 'wss://realtime.example.com');
  assert.equal(pvpBaseUrl('not a url', lan), 'ws://192.168.1.5:3000');
});

import { pvpCandidateBases, connectDelayMs } from '../lib/pvp/socket.ts';

test('the socket tries the page address first, then the backend port on the same host', () => {
  const lan = { protocol: 'http:', host: '192.168.1.5:3000', hostname: '192.168.1.5' };
  assert.deepEqual(pvpCandidateBases(undefined, lan), ['ws://192.168.1.5:3000', 'ws://192.168.1.5:8080']);
  assert.deepEqual(pvpCandidateBases('ws://localhost:8080', lan), ['ws://192.168.1.5:3000', 'ws://192.168.1.5:8080']);
});

test('https pages only get secure candidates and a real configured host goes first', () => {
  const https = { protocol: 'https:', host: 'app.example.com', hostname: 'app.example.com' };
  assert.deepEqual(pvpCandidateBases(undefined, https), ['wss://app.example.com']);
  assert.deepEqual(pvpCandidateBases('wss://rt.example.com', https), ['wss://rt.example.com', 'wss://app.example.com']);
});

test('a first connection keeps trying for longer than a mid-game reconnect', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((n) => connectDelayMs(n, true)), [500, 1000, 2000, -1, -1, -1, -1]);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((n) => connectDelayMs(n, false)), [500, 1000, 2000, 2000, 2000, 2000, -1]);
});
