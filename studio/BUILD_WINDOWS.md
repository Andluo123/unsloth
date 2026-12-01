# 构建 Windows 安装包（免签名）

本仓库的 Windows 安装包构建方式。当前发布版以「未签名」方式打包，因此需要两个**未被 git 跟踪**的本地配置文件。

## 为什么需要这两个文件

| 文件 | 解决的问题 |
| --- | --- |
| `studio/src-tauri/tauri.unsigned.conf.json` | 上游 `tauri.windows.conf.json` 配置了 `signCommand`，调用 `windows/sign-with-trusted-signing.ps1`，需要本机装有 `trusted-signing-cli`。没有该工具时构建失败（`The term 'trusted-signing-cli' is not recognized`）。本文件把 `signCommand` 置空。 |
| `studio/src-tauri/windows/installer.unsigned.nsi` | 上游 `installer.nsi` 缺少 `!include "Win\RestartManager.nsh"`，但模板正文使用了 `RestartManager_*` 宏，打包时报 `macro named "RestartManager_StartSession" not found`。本文件是补了该行的副本（与上游仅差 1 行）。 |

两者都刻意保留在版本库之外：它们只服务于「本机无签名证书」这一场景，换到有证书的环境应直接使用上游配置。

## 重建这两个文件

重新 clone 或换机器后需要自己生成。

### 1. 补丁 NSIS 模板

复制 `studio/src-tauri/windows/installer.nsi` 为 `installer.unsigned.nsi`，在 `!include "FileAssociation.nsh"` 之后插入一行：

```nsis
!include "Win\RestartManager.nsh"
```

### 2. 免签名配置

新建 `studio/src-tauri/tauri.unsigned.conf.json`：

```json
{
  "bundle": {
    "windows": {
      "signCommand": null,
      "nsis": {
        "template": "./windows/installer.unsigned.nsi"
      }
    }
  }
}
```

## 构建

前置：Node、pnpm 或 npm、Rust 工具链、WebView2（安装包已内置引导程序，构建机不需要）。

```powershell
cd studio
npx --yes @tauri-apps/cli@2 build --bundles nsis --config src-tauri/tauri.unsigned.conf.json
```

国内网络若拉取 crates 或 npm 缓慢，可临时加：

```powershell
$env:npm_config_registry="https://registry.npmmirror.com"
```

crates 镜像配置在 `%USERPROFILE%\.cargo\config.toml`，不在仓库内。

## 产物

```
studio/src-tauri/target/release/bundle/nsis/Unsloth Studio Unofficial_<version>_x64-setup.exe
```

文件名由 `studio/src-tauri/tauri.conf.json` 的 `productName` 决定（当前为 `Unsloth Studio Unofficial`，以区别于上游官方构建）。

构建耗时参考：增量编译约 7 分钟，全量约 40 分钟。

## 常见失败

| 报错 | 原因 | 处理 |
| --- | --- | --- |
| `The term 'trusted-signing-cli' is not recognized` | 未使用 `--config src-tauri/tauri.unsigned.conf.json` | 加上该参数 |
| `macro named "RestartManager_StartSession" not found` | 用了上游 `installer.nsi` | 检查免签名配置里的 `template` 指向 |
| `Additional properties are not allowed ('template' was unexpected)` | `template` 必须放在 `bundle.windows.nsis` 下 | 见上文 JSON |

## 安装包说明

构建产物未做代码签名，Windows SmartScreen 会警告，需「更多信息 → 仍要运行」。安装包内置 WebView2 引导程序，目标机无需预装运行时。

自动更新功能在此构建下不可用（缺少 `TAURI_SIGNING_PRIVATE_KEY`）。