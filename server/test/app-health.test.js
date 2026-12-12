import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';

/**
 * Boot the real Express app on a random port and check the health route.
 * This catches a broken import (undefined variable at load time) that unit
 * tests on single files would miss.
 */
test('the API answers /api/health without a database', async () => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.success, true);
    assert.equal(body.data.status, 'ok');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
