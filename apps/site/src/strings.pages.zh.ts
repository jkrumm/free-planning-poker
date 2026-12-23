// About, contact and self-hosting in Simplified Chinese, in the terms of docs/v9/glossary-i18n.md. A draft until a speaker
// has read it (data/landing-languages.ts). The facts and the links are the English words' (strings.pages.ts); change them
// together. Commands, file names and settings stay as they are.
import type { PageWords } from './strings.pages.ts'

export const page: PageWords = {
  about: {
    title: '关于本项目',
    description:
      'Johannes Krumm 维护 Free Planning Poker。项目为何存在、本站页面如何撰写和注明来源，以及如何参与贡献。',
    headline: 'Free Planning Poker 的维护者',
    lead: '是谁在做 Free Planning Poker、本站页面如何撰写和核对，以及你能怎样帮忙。',
    intro:
      '我是 Johannes Krumm，负责开发和运行 Free Planning Poker。它免费、开源、非商业，我以个人身份运营。我的代码在 [github.com/jkrumm](https://github.com/jkrumm)。',
    why: {
      heading: '背后的想法',
      text: '想一起估算的团队应该只需要一个链接，而不是注册。你开一个房间、分享链接就能估算：没有账号、没有广告，轮数和房间不设上限。项目始于 2023 年 2 月。服务器费用由我自己承担，它会一直免费。',
    },
    writing: {
      heading: '撰写与核对',
      text: 'AI 编程代理编写了大部分代码，并起草了本站大部分文字。方向由我决定，这里发布的内容由我负责。',
      items: [
        '术语表条目和产品对比列出来源，并注明各来源的访问日期。',
        '每次改动都会运行自动化测试，其中一项会在本站页面之间出现坏链接时失败。',
        '如果有错误，请[通过联系表单告诉我](/contact)，我会更正。',
      ],
    },
    code: {
      heading: '代码仓库',
      text: '房间、API 和本站在同一个仓库 [jkrumm/free-planning-poker](https://github.com/jkrumm/free-planning-poker) 中，采用 [AGPLv3](/imprint#license) 许可证。你可以[自己运行它](/self-hosting)。[构建方式](/how-it-is-built)一页展示规则和模拟器的实际运行（英文）。',
    },
    contribute: {
      heading: '参与贡献',
      text: '在 [GitHub issue](https://github.com/jkrumm/free-planning-poker/issues) 中报告错误或提出建议。较大的改动先开一个 issue。[开发指南](https://github.com/jkrumm/free-planning-poker/blob/master/docs/development.md#contributing) 列出了改动要经过的步骤。',
    },
  },
  contact: {
    title: '联系方式',
    description:
      '关于 Free Planning Poker 的问题、建议或反馈：用本表单写给维护者，或在 GitHub 上开一个 issue。',
    heading: '联系我',
    intro: '有问题、建议或反馈吗？欢迎随时告诉我！',
    contribute:
      'Free Planning Poker 是开源项目，欢迎社区贡献。如果想帮忙，请联系我，或在 GitHub 上创建 issue。',
    issue: '创建 GitHub Issue',
    name: { label: '姓名', placeholder: '你的名字' },
    email: { label: '电子邮件', placeholder: '你的邮箱地址' },
    subject: { label: '主题', placeholder: '主题' },
    message: { label: '内容', placeholder: '你的留言' },
    send: '发送留言',
    status: {
      sending: '正在发送你的留言…',
      sent: '邮件已发送。感谢你的留言，我会尽快回复。',
      invalid: '邮件未发送：请检查各项内容后重试。',
      busy: '邮件未发送：短时间内消息过多。请几分钟后重试。',
      unavailable:
        '邮件未发送：出了点问题，请稍后重试。你也可以在 GitHub 上创建 issue（链接见上方）。',
    },
    privacy: '表单发送哪些内容、发给谁，见[隐私页面](/privacy#contact-form)。',
  },
  selfHosting: {
    title: '自行部署',
    description:
      '用一个 compose 文件在自己的机器上运行 Free Planning Poker：已发布的镜像加 PostgreSQL，几条命令即可启动。',
    heading: '自行部署',
    intro:
      'Free Planning Poker 是开源的（AGPLv3）。房间、API 和数据库由一个 compose 文件运行：应用的已发布镜像，加一个带数据卷的 PostgreSQL 18 容器。每晚有一个工作流在干净机器上照本页操作，所以下面的命令是实际跑得通的。',
    needs: {
      heading: '需要准备',
      items: [
        '装有 Compose v2（即 `docker compose` 命令）的 Docker，运行在 amd64 处理器的 Linux 上。',
        '下面命令所需的 `curl` 和 `openssl`；两个容器约需 1 GB 内存。',
      ],
    },
    start: {
      heading: '启动',
      intro:
        '这些命令下载 compose 文件和示例设置，把两个生成的密钥写入 `.env`，并启动两个容器。它们会等到两个容器都健康为止。',
      open: '然后打开 [http://localhost:7740/room](http://localhost:7740/room)，创建房间并分享链接。房间保存在 Docker 卷 `free-planning-poker_postgres-data` 中，所以机器重启后仍在。',
      secrets:
        '缺少这两个密钥时，`docker compose up` 会停止并指出缺的是哪一个。其他设置都有默认值；`.env.example` 逐项列出，并说明不设置时会怎样。这些文件在仓库的 [deploy 文件夹](https://github.com/jkrumm/free-planning-poker/tree/master/deploy)中。',
    },
    domain: {
      heading: '使用自己的域名',
      text: '端口只在本机发布。要让其他机器访问，请在前面放一个反向代理，或把 `FPP_BIND=0.0.0.0` 写入 `.env`。然后把 `ALLOWED_ORIGINS` 设为大家输入的地址，例如 `https://poker.example.com`：房间会拒绝来源不在列表中的浏览器。如果代理在某个请求头里写入客户端地址，请把该请求头名称填入 `CLIENT_IP_HEADER`。',
    },
    update: {
      heading: '更新',
      text: '镜像是 `ghcr.io/jkrumm/free-planning-poker`。`latest` 是主分支最新构建，`9.0.0` 这类是发布版本，`sha-` 后接提交号前七位则对应某个提交。把 `FPP_IMAGE` 写入 `.env` 即可固定在其中一个。新容器启动时会迁移数据库。',
    },
    backup: {
      heading: '备份与恢复',
      text: '备份要用数据库转储，而不是复制卷：PostgreSQL 运行时复制出来的副本可能无法读取。转储是一个压缩文件。',
      restore: '恢复时先停止应用，载入转储，再启动应用。',
    },
    more: '房间的每项功能都在[文档](/docs)中有说明。代码在 [GitHub 仓库](https://github.com/jkrumm/free-planning-poker)中。',
    notIncluded: {
      heading: '不包含的内容',
      items: [
        '**TLS 代理。** 应用使用明文 HTTP。请在前面放 Caddy、nginx、Traefik 或云厂商的负载均衡器，并保持 WebSocket 升级开启。',
        '**统计分析工具。** 镜像不向 Umami 或任何其他统计主机发送数据，也不在旁边运行一个。',
        '**遥测。** 默认关闭，直到你把 `OTEL_EXPORTER_OTLP_ENDPOINT` 指向自己运行的 OpenTelemetry collector。',
        '**联系表单的邮件。** 在 `.env` 中设置邮件网关之前，表单会提示功能不可用。',
        '**arm64 镜像。** 发布的镜像只支持 amd64。',
      ],
    },
  },
}
