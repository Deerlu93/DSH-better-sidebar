/** Real packed-plugin regression: a 567 KB single-line HTML must preview without an editor. */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test, expect } from '@playwright/test'
import { createHostApi, hostRpc, gotoPage, dismissOnboarding } from './host'

// Require the mount lane's isolated workspace, never the user's project.
const workspace = process.env.DSH_E2E_WORKSPACE
if (!workspace) throw new Error('DSH_E2E_WORKSPACE is required')

test('567 KB HTML defaults to a sandboxed preview and retains paged source', async ({ page }, testInfo) => {
  const prefix = '<!doctype html><html><body><h1>Long HTML regression</h1><!--'
  const suffix = '--></body></html>'
  mkdirSync(workspace, { recursive: true })
  writeFileSync(join(workspace, 'long.html'), prefix + 'x'.repeat(567_000 - prefix.length - suffix.length) + suffix)
  const api = await createHostApi()
  const errors: string[] = []
  page.on('pageerror', error => errors.push(String(error)))
  try {
    const ws = await hostRpc<{ workspace: { workspaceId: string } }>(api, 'workspace.create', { path: workspace })
    await hostRpc(api, 'session.create', { workspaceId: ws.value.workspace.workspaceId })
    await gotoPage(page)
    await expect(page.locator('[data-dsh-better-sidebar]')).toBeAttached({ timeout: 90_000 })
    // A cold keyless host can re-open the prompt once while hydrating the session.
    await expect(async () => { await dismissOnboarding(page) }).toPass({ timeout: 45_000 })
    await page.locator('[data-sidebar-right-expand]').first().click()
    await page.locator('[data-sidebar-right-guide-entry="files"]').click()
    const pane = page.locator('[data-sidebar-right-panel]')
    const row = pane.locator('[role="button"][title$="long.html"]:visible')
    await expect(row).toHaveCount(1, { timeout: 30_000 })
    await row.click({ position: { x: 8, y: 8 } })
    const frame = pane.locator('iframe[title$="long.html"]')
    await expect(frame).toBeVisible({ timeout: 30_000 })
    expect(await frame.getAttribute('sandbox')).toContain('allow-scripts')
    expect(await frame.getAttribute('sandbox')).not.toContain('allow-same-origin')
    await expect(frame.contentFrame().getByRole('heading', { name: 'Long HTML regression' })).toBeVisible()
    await expect(pane.locator('.cm-editor')).toHaveCount(0)
    await pane.getByRole('button', { name: /^(Edit|编辑)$/ }).click()
    await expect(pane.locator('a[download]')).toBeVisible()
    await expect(frame).toHaveCount(0)
    await expect(pane.locator('.cm-editor')).toHaveCount(0)
    await pane.getByRole('button', { name: /^(Preview|预览)$/ }).click()
    await expect(frame.contentFrame().getByRole('heading', { name: 'Long HTML regression' })).toBeVisible()
    await expect(pane.locator('.cm-editor')).toHaveCount(0)
    expect(errors).toEqual([])
    await page.screenshot({ path: testInfo.outputPath('long-html-preview.png') })
  } finally {
    await api.dispose()
  }
})
