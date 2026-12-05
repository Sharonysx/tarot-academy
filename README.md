# 塔罗研习室 · Tarot Academy

[打开韦特塔罗进阶课程](https://sharonysx.github.io/tarot-academy/)

这是一个静态中文学习网站，涵盖 22 张大阿卡纳和 56 张小阿卡纳。手机底部和桌面顶部提供相同的六个学习模块。

- **牌意记忆**　观察真实牌面，点按翻卡或放大，展开三个图案线索。
- **正逆位理解**　对照正位，依次理解不足、过度、受阻和内化。
- **场景实验室**　固定牌面和正逆位，纵向阅读爱情、事业、财富、日运。按时间、事件、人物学习 11 个位置，每张牌的 4 个生活案例都能用正逆位对读。同场景可比较现状、阻碍、建议、结果。底部完整查询保留原来的现状、过去、未来、原因、阻碍、助力、自己、对方、环境、建议和结果，两个方向共 88 种组合。
- **牌意对比**　看相似牌差异，或指定第二张牌，按起点和回应连读。
- **实战考核**　单牌练习、每周考核、逐题解析和错题重练。
- **完成检查**　逐张核对步骤，查看八周课表和到期复习。

## 学习规则

首次访问的本地日期是第一周第一天。每周前五天每天安排两张，第六天周考，第七天复习。前七周共 70 张，第八周前四天学余下 8 张，第五天巩固。可以通过课表补学，日期推进不会改变任何一张牌的完成状态。

四个研习模块需在完成相应交互后按底部按钮确认。单牌考核三题全对后，进入完成检查手动确认，才会增加总进度。周考与错题重练独立计分。复习从确认完成的次日开始，每次记得后依次延长为 3、7、14、30 天，之后保持 30 天。选「再学一次」则次日再复习。

学习起点、步骤、完成时间、复习日期、周考成绩和错题仅保存在当前浏览器的 localStorage 中。清除该站点存储会丢失记录，不会跨设备同步。

## 开发与验证

无需构建或后端。在仓库根目录用 Python 3 启动静态服务，再访问 [本机预览](http://127.0.0.1:8743/)。

```sh
python3 -m http.server 8743 --bind 127.0.0.1
```

使用 Node.js 24 运行离线校验。触控测试另需 Playwright 与已安装的 Google Chrome，使用隔离的浏览器上下文。

```sh
node --test
npm install --no-save --package-lock=false playwright
node qa/mobile.mjs
node qa/mobile.mjs https://sharonysx.github.io/tarot-academy/
npx playwright install webkit
WEBKIT=1 node qa/mobile.mjs
WEBKIT=1 node qa/lab.mjs
```

GitHub Pages 从 main 分支的根目录发布。页面、脚本、样式与 78 张牌图使用相对路径。静态资源与交互均由站点自身提供。

## 图像与资料

- 牌面为 Pamela Colman Smith 绘制的 Rider–Waite–Smith 牌组，1909 年初版。采用 [mixvlad/TarotCards 的公版韦特图集](https://github.com/mixvlad/TarotCards/tree/main/tarot/rider-waite/720px)，转换为 720 × 1200 WebP。文件顺序依次为大阿卡纳、权杖、圣杯、宝剑、星币。
- 图像描述参考 A. E. Waite 的 [The Pictorial Key to the Tarot](https://en.wikisource.org/wiki/The_Pictorial_Key_to_the_Tarot)。中文场景、练习及逆位四分法为教学诠释。解读用于观察与反思，不代表对他人想法或未来事件的确定判断。
- 线性图标选自 [Lucide](https://lucide.dev/)，授权文本见 [LICENSE-lucide](LICENSE-lucide)。
