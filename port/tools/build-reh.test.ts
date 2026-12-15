import { expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

// open-remote-ssh downloads the server of the app's `vscode.version` (main.rs `version_for_quality`), so build-reh
// refuses to name one of another version, before it builds anything.
test('a VERSION other than the app version is refused', () => {
	// Supply the tree version ourselves so this also runs before an upstream checkout or after an uplift.
	const target = mkdtempSync(join(tmpdir(), 'build-reh-test-'));
	try {
		writeFileSync(join(target, 'package.json'), JSON.stringify({ version: '0.0.1' }));
		const run = Bun.spawnSync([process.execPath, join(import.meta.dir, 'build-reh')], {
			env: { HOME: target, PATH: dirname(process.execPath), CARGO_TARGET_DIR: target, VSCODE_SRC: target, VERSION: '0.0.2' },
		});
		expect(run.stderr.toString()).toContain("VERSION 0.0.2 is not the app's vscode.version 0.0.1");
		expect(run.exitCode).toBe(2);
	} finally {
		rmSync(target, { recursive: true });
	}
});
