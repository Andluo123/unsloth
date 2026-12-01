# 修改声明 / NOTICE

本仓库（`Andluo123/unsloth`）是 [unslothai/unsloth](https://github.com/unslothai/unsloth) 的**修改版本**（fork）。

## 许可

| 部分 | 许可证 | 文件 |
| --- | --- | --- |
| Unsloth 核心库 | Apache License 2.0 | [`LICENSE`](LICENSE) |
| Unsloth Studio | GNU Affero General Public License v3.0 | [`studio/LICENSE.AGPL-3.0`](studio/LICENSE.AGPL-3.0) |

本仓库的修改同样以 AGPL-3.0（Studio 部分）和 Apache-2.0（核心库部分）发布。

## 已修改的声明（AGPL-3.0 §5(a)）

修改时间：2026-11-30 起，提交记录见 `git log`。

具体修改：

1. **中文本地化**：为 Studio 前端新增 `zh-CN` 完整翻译（新增约 5,100 条文案），并修正机翻错误的技术术语；其余语言包维持上游原样。
2. **界面硬编码文案接入 i18n**：将前端的硬编码英文字符串改为 `t()` / `translate()` 调用，涉及模型设置、音频、图像、局域网访问等页面。
3. **后端提示本地化**：`host_problem()`（电脑操作）与 `support_reason()`（推理引擎）在返回英文文案之外附带稳定机器码，供前端本地化，并保持原有字符串不变。
4. **修复本地化固有缺陷**：若干在模块加载时就求值的 `translate()` 常量改为按渲染求值。

不包含对上游功能的移除、破坏或额外使用限制。

## 获取对应源码

本仓库即对应源码：<https://github.com/Andluo123/unsloth>

发布构建对应的标签：`unsloth-studio-2026.4.8-zh.1`

## 商标与非官方声明

"Unsloth" 名称及标识归 Unsloth AI 团队所有，本仓库不因软件许可而获得其商标权。

本仓库产出的构建是**非官方中文构建**，与上游 Unsloth AI 团队没有隶属、赞助或背书关系，请勿将其当作官方发行版。

## 第三方组件

构建产物中还包含上游引入的第三方组件（如 llama.cpp、Python 依赖、字体与图标等），各自遵循其自身许可证，相关许可文本见 `studio/backend/vendor/`、`studio/backend/assets/docs_ui/` 与 `docker/NOTICE`。分发时保留这些文件。

## 担保

本修改版本按「现状」提供，不附带任何明示或默示担保。详见 AGPL-3.0 §15–§17 与 Apache-2.0 §7。
