# GitHub → CNB 同步配置

目标：GitHub `FCL-Team/FCL-Team.github.io` 的 `main` 分支有新 commit 时，
触发 CNB 流水线，把 GitHub `main` 同步到 CNB 仓库 `leemwood/FCLWebsite` 的 `main`。

## 工作原理

```
GitHub push (main)
  → GitHub Actions (.github/workflows/sync-cnb.yml，保存 CNB_TOKEN)
  → CNB OpenAPI StartBuild (event=api_trigger_sync_from_github)
  → .cnb.yml 中的 api_trigger_sync_from_github 流水线
  → tencentcom/git-sync (sync_mode: pull, branch: main)
```

GitHub 仓库是公开仓库，`git-sync` 直接匿名拉取即可，不需要 GitHub 密钥仓库。
`.cnb.yml` 与本文件直接存放在 GitHub 仓库中，CNB 仓库 `main` 与 GitHub `main` 保持一致，
同步时不会产生额外的 CNB 专用提交。

## 已完成配置

1. GitHub 仓库 `.cnb.yml` 已配置 `api_trigger_sync_from_github` 流水线，拉取 GitHub `main` 并同步到 CNB `main`。
2. GitHub 仓库 `FCL-Team/FCL-Team.github.io` 已配置 Actions Secret `CNB_TOKEN`（CNB 个人访问令牌，需要 `repo-cnb-trigger:rw` 权限）。
3. GitHub 仓库已添加 `.github/workflows/sync-cnb.yml`：每次 `main` 有 push 时调用 CNB OpenAPI 触发上述流水线。

`sync-data.yml` 每天自动提交 release data 时也会经此链路同步到 CNB。

CNB `main` 收到同步后的 push 时，会通过 `cnbcool/webhook` 插件调用 EdgeOne Makers 的固定 Webhook 地址，触发 `fcl.miawa.cn` 的构建部署。

每周一 09:00（Asia/Shanghai）CNB 定时任务 `crontab: 0 9 * * 1` 会运行 `npc:go` 文档同步助手：检查 FCL 源码更新、运行 `npm run sync:data`、更新中英文文档并构建，然后推送到 GitHub main；推送后经 GitHub Actions → CNB 同步 → EdgeOne 自动部署。

## 手动触发

```bash
cnb build start-build --repo leemwood/FCLWebsite --branch main \
  --event api_trigger_sync_from_github
```

或调用 [CNB OpenAPI StartBuild](https://api.cnb.cool/#/operations/StartBuild)。

也可以直接调用 HTTP 接口：

```bash
curl -fsS -X POST \
  -H "Authorization: Bearer $CNB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"event":"api_trigger_sync_from_github","branch":"main"}' \
  "https://api.cnb.cool/leemwood/FCLWebsite/-/build/start"
```
