/**
 * dsh-plugin-mm-vision — DeepSeek Harness (DSH) 插件
 * ==================================================
 * 通感编码器 (Synesthesia Encoder)：给纯文本 LLM 看图能力。
 * 把图片（K线图/盘面截图/报告图表/任何图片）翻译成紧凑的结构化空间文字
 * （画布/元素/百分比坐标/形状/数值/关系），让 DSH agent 获得像素级空间认知。
 *
 * 注册一个模型工具 `mm_vision`。核心逻辑在 ./core.js（零依赖），
 * 支持任意 OpenAI 兼容视觉模型（qwen-vl / gpt-4o / glm-4v / kimi-vl / MiniMax-VL…）。
 *
 * 本插件完全自包含：不依赖 @deepseek-ai/dsh-tools，直接构造等价 ToolDefinition，
 * 因此从 npm / GitHub / 本地 link 任何方式安装都可解析（Node 内置模块 + fetch）。
 *
 * 配置（优先级从低到高）：
 *   1. 环境变量 / vision-config.json / auth.json（见 core.js loadConfig）
 *   2. cordis.patch.yml 中本行 config 的任意字段（model / baseUrl / apiKey / mode…）
 */
import { analyzeImages, loadConfig } from './core.js'

export const name = 'mm-vision'
export const inject = ['tools']

const DESCRIPTION = '视觉代理 (mm-vision 通感编码器)：分析图片（K线图/盘面截图/报告图表/UI 截图/自然照片），返回结构化通感编码（坐标化文字描述：画布/元素/百分比坐标/形状/数值/关系）。' +
  '文本模型没有视觉能力，需要看图时调用它。支持本地路径（如 F:/xxx/kline.png）、URL、dataURL 或 base64 图片数据。' +
  '可选 prompt 指定分析重点（auto 模式自动识别图表/自然图；含"像素/重建"关键词时进入像素级色块模式）。'

/** 参数 JSON Schema（与 @deepseek-ai/dsh-tools 的 parameterSchemaSpecToJsonSchema 编译产物等价） */
const PARAMETERS = {
  type: 'object',
  properties: {
    image: {
      type: 'string',
      description: '图片路径（如 F:/xxx/kline.png）、URL、dataURL 或 base64 数据',
    },
    prompt: {
      type: 'string',
      description: '分析要求（可选）。auto 模式自动识别图表/自然图；含"像素/重建/还原"关键词时输出像素级色块网格',
    },
  },
  required: ['image'],
}

export function apply(ctx, config = {}) {
  const cfg = loadConfig(config)
  ctx.tools.register({
    name: 'mm_vision',
    description: DESCRIPTION,
    parameters: PARAMETERS,
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: String(value) }],
    },
    async execute(args, exec) {
      if (typeof args?.image !== 'string' || args.image.length === 0) {
        throw new Error('mm_vision: 参数 image 必须是非空字符串（图片路径 / URL / dataURL / base64）')
      }
      const result = await analyzeImages(
        [args.image],
        { prompt: typeof args.prompt === 'string' ? args.prompt : '' },
        cfg,
        exec?.signal,
      )
      return result.text
    },
  })
}
