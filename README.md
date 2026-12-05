# Lemon Language

语言学习网站源码。线上地址：[https://lemonlanguage.pages.dev/](https://lemonlanguage.pages.dev/)

这是静态站点，并带有仅站长可登录的管理页，用来添加文章和视频链接。视频请先上传到 YouTube 或 B 站，再在管理页粘贴链接。

## 本地预览

解压或克隆后，用浏览器打开 `index.html` 即可查看前台。管理页和内容接口需要部署到 Cloudflare Pages 后才能使用。

## 部署

用 Cloudflare Pages 部署本仓库。需要绑定免费的 D1 数据库（本项目中绑定名为 `DB`），并先执行 `schema.sql`。不要把管理密码或 setup 链接提交到仓库。
