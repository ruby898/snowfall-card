# Snowfall Card · 雪团和栗子的圣诞夜

🎄 **在线体验（GitHub Pages）**：https://ruby898.github.io/snowfall-card/

一个基于 **纯 WebGL2 程序化 3D 高斯泼溅（3D Gaussian Splatting）** 打造的可交互圣诞节电子贺卡。  
零外部运行时依赖、零第三方 3D 引擎、零外部音频文件——所有 3D 场景几何、光影特效、圣诞音乐与交互音效全部由原生 JavaScript + WebGL2 + Web Audio API 实时生成，并可一键打包为单个独立的 `index.html` 直接分享或托管。

<p align="center">
  <a href="https://ruby898.github.io/snowfall-card/">
    <img src="./preview.jpg" width="760" alt="雪团和栗子的圣诞夜 3D 贺卡预览" />
  </a>
</p>

---

## 核心特性

### 1. 纯 WebGL2 3D 高斯泼溅渲染
* **程序化 3D 场景生成**（`geometry.js`、`scene.js`）：使用各向异性 3D 高斯椭球（协方差矩阵 `s²I + aaᵀ`）程序化构建完整圣诞微缩水晶球：
  * 红木鎏金双环底座与带暖光漫反射的雪地
  * 分层松针圣诞树、丝绒红丝带、香槟金珠链、金属圣诞球、拐杖糖、雪花挂件与发光树顶星
  * 两只毛绒小动物——小兔子 **「雪团」** 与戴绿毛线帽的小狐狸 **「栗子」**
  * 圣诞树下的多款丝带礼物盒
* **透视投影与实时深度排序**（`renderer.js`）：采用透视投影 EWA 泼溅着色器 + CPU 计数排序（Counting Sort）后到前混合，搭配柔和高光压缩，在低配设备上支持自动降采样（Lightweight Mode）与 WebGL 不可用时的静态降级图（`poster.webp`）。

### 2. 统一星尘凝聚开场 & 角色律动舞蹈
* **星云粒子凝聚开场**（`intro.js`、`renderer.js`）：打开页面时，全场景数十万个 3D 高斯点汇聚成一整团闪烁的金蓝星尘星云，在约 3.9 秒内整体旋聚演化为圣诞树、小动物、礼物盒与雪地底座，最后点亮树顶星雨并浮现标题与祝福语。开场期间随时支持拖动与缩放。
* **小动物欢快伴舞**：凝聚完成后，雪团与栗子会在雪地上错拍摇摆、蹦跳、扭肩，兔耳朵会一颤一颤、狐狸大尾巴会跟着节拍左右摆动。

### 3. 全场景多维度交互（桌面端 & 移动端）
* **自由视角控制**：
  * 鼠标拖动 / 单指滑动：360° 水平旋转 + 上下俯仰（Pitch），带惯性滑动与空闲自动缓转
  * 鼠标滚轮 / 移动端双指捏合：平滑缩放
  * 键盘支持：方向键旋转/俯仰、`+`/`-` 缩放、`Home` 复位视角、`Space`/`Enter` 触发星尘动画
* **全元素点击彩蛋**（鼠标悬停自动提示可点击区域）：
  * **点击树顶星**：触发金色星雨爆发
  * **点击圣诞树**：整棵树化作金色星尘螺旋散开再重新聚拢
  * **点击雪团（兔子）**：开心高高跳起并冒出暖色爱心
  * **点击栗子（狐狸）**：俏皮弹跳并迸发暖光星火
  * **点击礼物盒**：礼物盒兴奋弹跳并喷出彩色礼花彩带
  * **点击夜空**：在点击位置划过一道许愿流星
  * **点击祝福语**：随机轮换多句趣味圣诞祝福（默认「祝你平安喜乐，顺便一夜暴富」）
* **实时氛围联动**：指针移动带出金色星尘拖尾并轻拂雪花方向；右上角支持一键**重新点亮开场**、**切换漫天大雪**、**切换圣诞曲目**与**音乐开关**。

### 4. 纯 Web Audio 合成欢快圣诞音乐
* **零外部音频文件**（`music.js`）：在 Web Worker 后台线程离线合成双声道无缝循环音频，内置两首经典欢快圣诞曲目（约 140 BPM，钢片琴主旋律 + 沙沙雪橇铃铛 + 弹性拨弦低音 + 轻快和弦）：
  1. **《铃儿响叮当》（Jingle Bells）**
  2. **《圣诞快乐歌》（We Wish You a Merry Christmas）**
* 为树顶星、圣诞树、小动物、礼物盒与夜空分别定制了清脆的交互音效。

---

## 项目结构

```text
snowfall-card/
├── card.html          # 页面模板与响应式样式（适配桌面宽屏、竖窗与手机端）
├── geometry.js        # 3D 高斯基础图元（椭球、线条、路径、五角星与暖光着色）
├── scene.js           # 圣诞树、雪团、栗子、礼物盒与红木雪地底座场景构建
├── intro.js           # 开场凝聚时长与缓动函数配置
├── renderer.js        # WebGL2 高斯泼溅着色器、透视投影、星云凝聚与角色舞蹈
├── music.js           # Web Audio 离线音乐合成器（Worker）与交互音效
├── card.js            # 2D 星空/雪花/散景/粒子特效层、自适应排版与交互逻辑
├── build.mjs          # 单文件构建脚本：内联所有脚本、字体与兜底图生成 index.html
├── great-vibes.woff2  # 标题花体字体（Great Vibes，SIL OFL 1.1）
├── poster.webp        # WebGL 不可用时的静态降级图
├── index.html         # 构建产出的独立单文件贺卡（可直接打开或部署）
└── OFL.txt            # Great Vibes 字体开源许可证
```

---

## 快速使用与构建

### 直接浏览
无需安装任何依赖，直接用现代浏览器打开 [index.html](./index.html) 即可体验，或将其部署到 GitHub Pages / Vercel / Cloudflare Pages 等任意静态托管平台。

### 修改并重新构建
需要 Node.js（v18+）：

```bash
# 修改源码（scene.js / renderer.js / music.js / card.js / card.html 等）后执行：
node build.mjs
```

命令会将全部源码、字体与降级图重新内联打包为单文件 `index.html`。

---

## 关于作者

由 **Ruby（Ruby的AI实录）** 开发维护，记录真实用 AI 推进产品、独立开发与自媒体工作流的实践过程。

* **个人主站**：[ruby.ertingbuxu.com](https://ruby.ertingbuxu.com)（完整文章归档与作品集）
* **使用交流**：定制贺卡、二开或遇到问题，欢迎扫码加微信备注「圣诞贺卡」交流

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./assets/qr-gongzhonghao.png" width="200" alt="公众号：Ruby的AI实录" /><br />
      <sub><b>公众号：Ruby的AI实录</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="./assets/qr-wechat.png" width="200" alt="个人微信" /><br />
      <sub><b>个人微信</b></sub>
    </td>
  </tr>
</table>

---

## 致谢与许可

* 标题字体 **Great Vibes** 遵循 [SIL Open Font License 1.1](./OFL.txt)。
