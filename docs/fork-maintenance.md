# Deerlu93 maintenance fork / 个人维护分支

This fork preserves upstream v0.33.0 (0f4b87c49dc6ae4aef7371be0a78f9d277a7b4e0). It does not track latest upstream automatically.

本分支基于当前安装版 v0.33.0，仅修复超限 HTML 预览；不是上游新功能升级。修复提交保留在 fix/large-html-preview，不向上游提 PR，也不发布到上游 npm 包名。

## Patch / 补丁

- src/client/TextEditor.tsx: default saved-file HTML preview even for line/size refusals; paged read-only source on demand; no CodeMirror state or host for over-limit input.
- tests/editor-large-file.spec.tsx: 567,000 bytes, 567 KiB, size refusal, host toolbar and ordinary editable HTML.
- tests/e2e/large-html.e2e.ts: packed plugin on a separate real DSH instance + Chromium.
- Sandbox and thresholds remain unchanged. Existing explicit unsafe-preview preferences are not altered.

## Repository-local layout / 所有相关内容均在本仓库内

All development, validation and generated output belongs under this repository root, never in sibling directories:

- `src/`, `tests/`, `scripts/`: maintained source and regression tests.
- `.validation/`: isolated DSH homes, clean test CLI, browser binaries, logs and downloaded verification assets.
- `artifacts/`: built tgz, checksums, screenshots and verification report.
- `patches/`: exported portable patches.
- `.pnpm-store/`, `node_modules/`: local dependency store and development dependencies.

Generated outputs and caches are gitignored; only source, tests and maintenance documentation are committed. Historical validation logs retain their original absolute paths as evidence, but new runs must use the repository-local directories above. Retired scratch profiles should be recreated rather than reused after relocation.

When running commands from the repository root, use `$PWD/.validation`, `$PWD/.pnpm-store`, `--pack-destination ./artifacts` and `DSH_HOME_BASE=$PWD/.validation`. Do not use parent-directory output paths.

## Local maintenance / 本地维护

Keep origin pointing to Deerlu93/DSH-better-sidebar and upstream pointing to omdsh-dev/DSH-better-sidebar. Do not force-push or merge latest upstream into this pinned patch without reviewing the diff. For further maintenance, branch from this patch line, run the gates, then advance the patch suffix and all three version fields together.

Install dependencies only in this checkout. Run typecheck, lint, tests, build, and check:consumer-types. On read-only-home environments, set HOME, XDG_DATA_HOME, XDG_CACHE_HOME and PNPM_HOME to dedicated writable validation directories for tests (not to production DSH settings). For pnpm 11, set pnpm_config_verify_deps_before_run=false when reusing the already installed checkout with a different validation store. Use a canonical absolute HOME (realpath, no .. components) and a fresh directory for home-path tests; run failing filesystem fixtures serially before diagnosing unrelated code. The packed manifest is normalized by pnpm pack; do not distribute a raw Git source install that relies on prepare.

For real-host validation, use scripts/e2e-mount.sh with DSH_HOME_BASE pointing to a dedicated validation directory, KEEP_HOME=1, PORT=0, the exact TARBALL, and a verified clean DSH_CMD. Its scratch DSH_HOME does not read the user's home overrides, sessions, credentials or models. The script uses --no-open and stops its server on exit. PLAYWRIGHT_BROWSERS_PATH may point to an isolated browser cache.

GitHub Releases carry a built tgz and SHA256SUMS. This personal fork is distributed via GitHub release assets only; do not enable inherited npm publication workflows. Installing to the user's active profile is a separate, explicitly approved action. The current GUI must not be refreshed/restarted during this task.
