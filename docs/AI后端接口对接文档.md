# AI 助手后端接口对接文档

## 1. 目标

小程序不再直接访问 Dify，也不保存 Dify API Key、Dify 地址或工作流参数。

调用链：

```text
微信小程序 -> 业务后端 /api/ai/assistant/chat -> Dify /v1/workflows/run
```

业务后端负责：

- 保存和读取 AI 服务配置；
- 根据登录用户确定租户和用户标识；
- 调用 Dify；
- 解析 Dify 输出；
- 向小程序返回统一格式的答案；
- 隐藏 Dify API Key 等敏感信息。

## 2. 小程序依赖的必需接口

### 2.1 AI 对话

```http
POST /api/ai/assistant/chat
Authorization: Bearer <登录 Token>
Content-Type: application/json
```

请求体：

```json
{
  "query": "如何创建销售订单？"
}
```

字段说明：

| 字段 | 类型 | 必填 | 约束 | 说明 |
| --- | --- | --- | --- | --- |
| query | string | 是 | 去除首尾空格后 1～500 字符 | 用户问题 |

成功响应：

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "answer": "创建销售订单可按以下步骤操作……"
  }
}
```

小程序实际依赖的响应字段是 `data.answer`。

失败响应示例：

```json
{
  "code": 503,
  "message": "AI 服务暂不可用，请稍后重试",
  "data": null
}
```

建议错误定义：

| HTTP 状态 | code | message 建议 | 场景 |
| --- | --- | --- | --- |
| 400 | 400 | 问题内容不能为空 | query 缺失或格式错误 |
| 401 | 401 | 登录已过期，请重新登录 | Token 无效 |
| 403 | 403 | 当前用户无权使用 AI 助手 | 权限不足 |
| 503 | 503 | AI 服务未启用 | 当前租户未配置或已停用 |
| 503 | 503 | AI 服务配置错误 | 地址、密钥或输出字段错误 |
| 504 | 504 | AI 响应超时，请稍后重试 | Dify 调用超时 |
| 500 | 500 | AI 服务处理失败 | 未分类异常 |

## 3. 身份与租户处理

后端必须从登录 Token/安全上下文中读取 `userId` 和 `tenantId`，不得信任小程序传入的用户或租户字段。

调用 Dify 时建议生成稳定用户标识：

```text
wms_tenant_{tenantId}_user_{userId}
```

如果配置按租户隔离，应优先读取当前租户配置；没有租户配置时可按业务需要回退到系统默认配置。

## 4. 后端 AI 配置

建议配置字段：

| 字段 | 示例 | 说明 |
| --- | --- | --- |
| enabled | true | 是否启用 |
| provider | DIFY | AI 服务提供方 |
| baseUrl | http://127.0.0.1:8089/v1 | Dify API 基础地址 |
| apiKey | app-*** | Dify App API Key，必须加密存储或通过环境变量注入 |
| appType | WORKFLOW | 当前小程序按 Workflow 对接 |
| endpoint | /workflows/run | Dify 调用路径 |
| inputKey | query | 工作流输入变量名 |
| outputKey | answer | 工作流结束节点输出字段名 |
| timeoutMs | 120000 | 请求超时，建议 10,000～180,000 ms |
| userPrefix | wms_ | Dify user 前缀，可选 |

配置文件示例：

```yaml
ai:
  enabled: true
  provider: DIFY
  base-url: http://127.0.0.1:8089/v1
  api-key: ${DIFY_API_KEY}
  app-type: WORKFLOW
  endpoint: /workflows/run
  input-key: query
  output-key: answer
  timeout-ms: 120000
  user-prefix: wms_
```

如果配置存数据库，建议至少包含：

```text
id, tenant_id, enabled, provider, base_url, api_key_ciphertext,
app_type, endpoint, input_key, output_key, timeout_ms,
created_at, updated_at
```

API Key 查询时只能返回掩码，例如 `app-****7CIff2vN`，日志中禁止输出完整值。

## 5. 后端调用 Dify Workflow

请求：

```http
POST {baseUrl}/workflows/run
Authorization: Bearer {apiKey}
Content-Type: application/json
```

请求体：

```json
{
  "inputs": {
    "query": "如何创建销售订单？"
  },
  "response_mode": "blocking",
  "user": "wms_tenant_1_user_1001"
}
```

说明：

- 后端代理建议使用 `blocking`，由后端等待完整结果；
- 小程序接口不需要透传 Dify SSE；
- `inputs` 的字段名使用配置中的 `inputKey`；
- 调用超时使用配置中的 `timeoutMs`。

Dify Workflow 常见成功响应结构：

```json
{
  "workflow_run_id": "run-id",
  "task_id": "task-id",
  "data": {
    "status": "succeeded",
    "outputs": {
      "answer": "AI 返回内容"
    },
    "error": null
  }
}
```

后端应从以下位置按顺序取答案：

1. `data.outputs[outputKey]`；
2. `data.outputs.answer`；
3. `data.outputs.text`；
4. `data.outputs.result`；
5. `data.outputs.output`；
6. `data.outputs.response`。

未取到非空答案时返回业务错误，不要向小程序返回完整 Dify 响应。

建议移除模型推理标签：

```text
<think>...</think>
```

## 6. 后端实现建议

建议模块划分：

```text
AiAssistantController
  -> AiAssistantService
      -> AiConfigService
      -> DifyClient
```

接口伪代码：

```java
@PostMapping("/api/ai/assistant/chat")
public Result<AiChatResponse> chat(@Valid @RequestBody AiChatRequest request) {
    LoginUser user = securityContext.getCurrentUser();
    String answer = aiAssistantService.chat(
        user.getTenantId(),
        user.getUserId(),
        request.getQuery()
    );
    return Result.success(new AiChatResponse(answer));
}
```

必须配置：

- 连接超时和读取超时；
- Dify 非 2xx 响应处理；
- Dify `data.status != succeeded` 处理；
- 空输出处理；
- 日志脱敏；
- 按用户或租户限流；
- query 长度校验；
- AI 使用权限校验。

## 7. 可选的后端配置管理接口

这些接口不由当前小程序调用，可供后端管理页面或管理工具使用。

```http
GET  /api/admin/ai/config
PUT  /api/admin/ai/config
POST /api/admin/ai/config/test
```

`PUT /api/admin/ai/config` 请求示例：

```json
{
  "enabled": true,
  "provider": "DIFY",
  "baseUrl": "http://127.0.0.1:8089/v1",
  "apiKey": "app-xxxxxxxx",
  "appType": "WORKFLOW",
  "endpoint": "/workflows/run",
  "inputKey": "query",
  "outputKey": "answer",
  "timeoutMs": 120000,
  "userPrefix": "wms_"
}
```

配置测试接口应使用固定测试问题调用一次 Dify，只返回是否成功、耗时和脱敏错误，不返回 API Key。

## 8. 安全要求

- 禁止通过任何接口把完整 API Key 返回小程序；
- 禁止在前端代码、Git 仓库、普通日志中保存完整 API Key；
- 后端配置优先使用环境变量或密文存储；
- Dify 调用日志只记录请求 ID、租户、耗时、状态，不记录完整问题和密钥；
- `/api/ai/assistant/chat` 必须要求登录；
- 后端自行生成 Dify user，不接受客户端传入 user；
- 建议对单用户调用频率和并发数进行限制。

## 9. 联调验收

1. 后端未配置 AI 时，小程序显示明确的“AI 服务未启用”；
2. 配置正确时，问题能通过 `/api/ai/assistant/chat` 得到 `data.answer`；
3. 小程序代码包内搜索不到 `app-` 密钥和 Dify 地址；
4. Dify 超时后，后端返回 504，小程序结束加载状态并显示超时提示；
5. Token 失效时返回 401，并沿用小程序统一登录失效处理；
6. 不同租户使用各自配置和 Dify user；
7. 后端日志不出现完整 API Key。
