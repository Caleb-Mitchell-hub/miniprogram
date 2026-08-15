/**
 * 环境配置（单一来源）
 *
 * 设计要点：
 * - 后端地址、内网/公网地址、调试开关全部集中在这里。
 * - app.ts / request.ts / api.ts / ai.ts 等模块统一从本文件读取。
 * - 不再在不同文件里重复硬编码 IP/PORT，避免 07-03 端口修正那种
 *   "修了一个文件漏了五个" 的问题复发。
 */

export interface EnvConfig {
  /** 是否为内网调试模式（true → 用 INTERNAL_URL；false → 用 EXTERNAL_URL） */
  DEBUG: boolean;
  /** 内网地址：模拟器 / 同局域网真机调试时使用 */
  INTERNAL_URL: string;
  /** 公网地址：真机调试 / 正式版时使用（需内网穿透或公网部署） */
  EXTERNAL_URL: string;
  /** 当前生效的 baseUrl，根据 DEBUG 自动选择（只读） */
  readonly baseUrl: string;
}

export const ENV_CONFIG: EnvConfig = {
  DEBUG: true,
  INTERNAL_URL: 'http://172.177.3.43:8093',
  EXTERNAL_URL: 'http://112.74.98.147:8093',
  get baseUrl(): string {
    return this.DEBUG ? this.INTERNAL_URL : this.EXTERNAL_URL;
  },
};

/** 便捷导出，避免到处写 ENV_CONFIG.baseUrl */
export const BASE_URL = ENV_CONFIG.baseUrl;
