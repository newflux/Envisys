/**
 * Compiles a scene's shaders in small steps, behind a preloader.
 * Chrome on Windows (ANGLE/D3D) finishes a shader only at its first draw, and one draw of the whole scene blocks the page for seconds.
 * Here the materials are drawn one at a time through a 1 px scissor, and the page gets control back whenever ~30 ms have gone by,
 * so no step freezes the page for long, the preloader keeps animating and `progress` can drive a real bar. Nothing visible is drawn.
 * opts.rt: also draw each material into this render target (the mirrored floor's pass compiles its own variant of every shader).
 * opts.rtSkip: materials the render-target pass never draws. opts.only: warm just the meshes under this object (the rest hidden).
 * opts.show(on): makes opts.only drawable during a step and hides it again before each pause. Visibility is restored before every
 * pause, so a live page (render loop running in between) never shows a frame with parts missing or hidden parts showing.
 */
export async function sliceWarm(
  r: any, scene: any, camera: any,
  draw: (s: any, c: any) => void = (s, c) => r.render(s, c),
  progress?: (done: number) => void,
  opts: { rt?: any; rtSkip?: (m: any) => boolean; only?: any; show?: (on: boolean) => void } = {},
) {
  const meshes: any[] = [], mine = new Set<any>()
  scene.traverse((o: any) => { if (o.isMesh) meshes.push(o) })
  ;(opts.only ?? scene).traverse((o: any) => { if (o.isMesh) mine.add(o) })
  const byMat = new Map<any, any[]>()
  for (const m of meshes) if (mine.has(m)) for (const x of Array.isArray(m.material) ? m.material : [m.material]) { if (x) (byMat.get(x) ?? byMat.set(x, []).get(x)!).push(m) }
  const vis = meshes.map((m) => m.visible)
  const groups = [...byMat.entries()]
  const pass = (rt: any) => { r.setRenderTarget(rt); r.setScissorTest(true); r.setScissor(0, 0, 1, 1); try { draw(scene, camera) } catch { /* warm-up only */ } r.setScissorTest(false) }
  const restore = () => { meshes.forEach((m, i) => { m.visible = vis[i] }); opts.show?.(false) }
  let t0 = performance.now()
  for (let k = 0; k < groups.length; k++) {
    const [mat, owners] = groups[k]
    opts.show?.(true)
    meshes.forEach((m) => { m.visible = false })
    owners.forEach((m) => { m.visible = true })
    pass(null)
    if (opts.rt && !opts.rtSkip?.(mat)) pass(opts.rt)
    r.setRenderTarget(null)
    progress?.((k + 1) / groups.length)
    if (performance.now() - t0 > 30) { restore(); await new Promise<void>((res) => setTimeout(res, 0)); t0 = performance.now() }
  }
  restore()
}
