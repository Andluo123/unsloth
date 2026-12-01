# 第三方组件与许可

本仓库在构建产物中直接**随包携带**以下第三方源码或资源。其余依赖（Python 包、npm 包、推理引擎二进制）由各自的发行渠道安装，遵循其自身许可证。

## 随仓库携带（vendored）

| 组件 | 版本 | 许可证 | 许可文件 |
| --- | --- | --- | --- |
| [truststore](https://github.com/sethmlarson/truststore) | 0.10.4 | MIT | `studio/backend/vendor/LICENSE` |
| [diffusers](https://github.com/huggingface/diffusers)（MiniMax-H3 图像管线补丁） | 见 manifest | Apache-2.0 | `studio/backend/vendor/LICENSE.diffusers` |
| Laya | 见 manifest | 见许可文件 | `studio/backend/vendor/LICENSE.laya` |
| [Swagger UI](https://github.com/swagger-api/swagger-ui) | 见 `docs_ui_manifest.json` | Apache-2.0 | `studio/backend/assets/docs_ui/LICENSE.swagger-ui` |
| [Redoc](https://github.com/Redocly/redoc) | 见 `docs_ui_manifest.json` | MIT | `studio/backend/assets/docs_ui/LICENSE.redoc` |

各组件对应的来源、版本与校验值记录在同目录的 `*_manifest.json` 与 `README.md` 中。

## 运行期依赖

以下依赖不由本仓库再分发，而是在安装/运行时由官方渠道获取，各自遵循其许可证：

- **Python 包**：见 `studio/backend/requirements/` 与 `pyproject.toml`
- **Node 包**：见 `studio/frontend/package.json` 与 `pnpm-lock.yaml`
- **推理引擎**：llama.cpp、vLLM、SGLang、audio.cpp、whisper.cpp 等由各自的安装流程获取（`studio/backend/requirements/engines/`）

## 资源文件

图标、字体与图片资源随仓库分发，其来源与许可见 `studio/src-tauri/icons/` 与 `studio/frontend/public/` 中的说明文件。

## 上游说明

本清单覆盖本 fork 直接携带的第三方内容。完整的依赖树以仓库锁文件为准；如用于合规审计，建议对实际安装环境执行 `pip-licenses` 与 `license-checker` 生成 SBOM。
