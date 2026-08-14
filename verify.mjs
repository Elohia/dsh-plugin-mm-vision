// verify.mjs — dsh-plugin-mm-vision 端到端验证脚本（不依赖 Cordis 运行时）
// 1. 加载插件模块，检查 name/inject/apply 导出结构
// 2. mock ctx.tools.register，确认 defineTool 产物结构
// 3. 用本机配置的 API key 真实调用 execute() 分析示例图片
import { name, inject, apply } from './lib/index.js'

console.log('[1] plugin exports:', JSON.stringify({ name, inject }))

let captured = null
const ctx = {
  tools: {
    register(def) {
      captured = def
      return def
    },
  },
}
apply(ctx, {})
console.log('[2] registered tool:', JSON.stringify({
  toolName: captured?.name,
  params: Object.keys(captured?.parameters ?? {}),
  outputSchema: captured?.output?.schema,
  hasExecute: typeof captured?.execute === 'function',
}))

const image = 'F:/dsh/pi-mm-vision/examples/ad4ada560b059367cb047cacda5f0cc4.jpg'
console.log(`[3] executing mm_vision on ${image} ...`)
const t0 = Date.now()
const out = await captured.execute({ image, prompt: '简要描述画面内容与主体位置' }, { signal: undefined })
const ms = Date.now() - t0
console.log(`[3] result (${ms}ms):`)
console.log(out.slice(0, 1200))
console.log('[3] done')
