// @ts-check

/**
 * Stable `key` values are used by the i18n system, so sidebar labels can be
 * translated without breaking when a doc title changes.
 *
 * @type {import('@docusaurus/plugin-content-docs').SidebarsConfig}
 */
const sidebars = {
  docs: [
    {type: 'doc', id: 'intro', key: 'intro'},
    {
      type: 'category',
      key: 'guide',
      label: '使用指南',
      collapsed: false,
      items: [
        {
          type: 'category',
          key: 'guide-start',
          label: '开始使用',
          collapsed: false,
          items: [
            {type: 'doc', id: 'installation', key: 'installation'},
            {type: 'doc', id: 'download-game', key: 'download-game'},
          ],
        },
        {
          type: 'category',
          key: 'guide-content',
          label: '版本与内容',
          collapsed: false,
          items: [
            {type: 'doc', id: 'version-settings', key: 'version-settings'},
            {type: 'doc', id: 'mods', key: 'mods'},
            {type: 'doc', id: 'modpacks', key: 'modpacks'},
            {type: 'doc', id: 'resource-packs', key: 'resource-packs'},
          ],
        },
        {
          type: 'category',
          key: 'guide-controls',
          label: '操控',
          collapsed: false,
          items: [
            {type: 'doc', id: 'controls', key: 'controls'},
            {type: 'doc', id: 'input', key: 'input'},
          ],
        },
        {
          type: 'category',
          key: 'guide-graphics-online',
          label: '画面与联机',
          collapsed: false,
          items: [
            {type: 'doc', id: 'renderers', key: 'renderers'},
            {type: 'doc', id: 'multiplayer', key: 'multiplayer'},
          ],
        },
        {
          type: 'category',
          key: 'guide-settings',
          label: '设置与排错',
          collapsed: false,
          items: [
            {type: 'doc', id: 'launcher-settings', key: 'launcher-settings'},
            {type: 'doc', id: 'troubleshooting', key: 'troubleshooting'},
          ],
        },
      ],
    },
    {
      type: 'category',
      key: 'account',
      label: '账户',
      collapsed: false,
      items: [{type: 'doc', id: 'account', key: 'account'}],
    },
    {
      type: 'category',
      key: 'customization',
      label: '自定义',
      collapsed: false,
      items: [{type: 'doc', id: 'controller-upload', key: 'controller-upload'}],
    },
    {
      type: 'category',
      key: 'development',
      label: '开发',
      collapsed: false,
      items: [
        {type: 'doc', id: 'building', key: 'building'},
        {type: 'doc', id: 'contributing', key: 'contributing'},
      ],
    },
    {
      type: 'category',
      key: 'developer-docs',
      label: '开发者文档',
      collapsed: true,
      items: [
        {type: 'doc', id: 'dev/overview', key: 'dev-overview'},
        {type: 'doc', id: 'dev/quick-start', key: 'dev-quick-start'},
        {type: 'doc', id: 'dev/tech-stack', key: 'dev-tech-stack'},
        {type: 'doc', id: 'dev/architecture', key: 'dev-architecture'},
        {type: 'doc', id: 'dev/project-structure', key: 'dev-project-structure'},
        {
          type: 'category',
          key: 'dev-core-modules',
          label: '核心模块技术设计',
          items: [
            {type: 'doc', id: 'dev/core-modules/index', key: 'dev-core-modules-index'},
            {type: 'doc', id: 'dev/core-modules/task-event', key: 'dev-task-event'},
            {type: 'doc', id: 'dev/core-modules/launch-jvm-lifecycle', key: 'dev-launch-jvm-lifecycle'},
            {type: 'doc', id: 'dev/core-modules/launch-orchestration', key: 'dev-launch-orchestration'},
            {type: 'doc', id: 'dev/core-modules/game-version', key: 'dev-game-version'},
            {type: 'doc', id: 'dev/core-modules/mod-modpack', key: 'dev-mod-modpack'},
            {type: 'doc', id: 'dev/core-modules/auth-download', key: 'dev-auth-download'},
            {type: 'doc', id: 'dev/core-modules/fclibrary', key: 'dev-fclibrary'},
            {type: 'doc', id: 'dev/core-modules/ui-layer', key: 'dev-ui-layer'},
            {type: 'doc', id: 'dev/core-modules/control-interaction', key: 'dev-control-interaction'},
            {type: 'doc', id: 'dev/core-modules/activity-settings', key: 'dev-activity-settings'},
            {type: 'doc', id: 'dev/core-modules/com-mio', key: 'dev-com-mio'},
          ],
        },
        {
          type: 'category',
          key: 'dev-data-integration',
          label: '数据存储与外部系统集成',
          items: [
            {type: 'doc', id: 'dev/data-integration/index', key: 'dev-data-integration-index'},
            {type: 'doc', id: 'dev/data-integration/data-storage', key: 'dev-data-storage'},
            {type: 'doc', id: 'dev/data-integration/external-systems', key: 'dev-external-systems'},
            {type: 'doc', id: 'dev/data-integration/jni-native-plugins', key: 'dev-jni-native-plugins'},
          ],
        },
        {
          type: 'category',
          key: 'dev-build-release',
          label: '构建、测试与发布',
          items: [
            {type: 'doc', id: 'dev/build-release/index', key: 'dev-build-release-index'},
            {type: 'doc', id: 'dev/build-release/build-system', key: 'dev-build-system'},
            {type: 'doc', id: 'dev/build-release/testing', key: 'dev-testing'},
            {type: 'doc', id: 'dev/build-release/release-debug', key: 'dev-release-debug'},
          ],
        },
        {type: 'doc', id: 'dev/plugins-and-contributing', key: 'dev-plugins-and-contributing'},
      ],
    },
  ],
};

export default sidebars;
