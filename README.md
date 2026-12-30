# 田的插件源（jinsb）

给 [jinsb](https://github.com/34306/jinsb) 用的插件源，作用于 SpringBoard（iOS 27.0–27.2.1）。
第一个插件：**DoubleTapLock 双击锁屏** —— 双击主屏幕空白处锁屏；点图标、小组件、Dock、页面小圆点，或处于编辑（抖动）模式时不会触发，也不拦截图标点击、翻页滚动和长按。

## 目录结构

这个文件夹的根目录就是可直接静态托管的发布版源：

```
repo.json                                  源索引（App 添加源时读取）
icon.png                                   源图标
packages/com.tian.doubletaplock-1.0.0.json 插件包（内含 tweak.js 脚本和设置项）
icons/com.tian.doubletaplock.png           插件图标
source/                                    源码版（改插件时改这里，改完需重新生成发布版并更新 sha256）
  source.json
  tweaks/DoubleTapLock/package.json
  tweaks/DoubleTapLock/tweak.js
```

jinsb 的源插件是 JavaScript（`tweak.js`），不是 dylib，所以没有架构（arm64/arm64e）和签名问题，App 下载脚本后在 SpringBoard 里执行。

## 怎么用

1. 把这个文件夹放到一个能用 https（或 http）访问的静态托管上（例如 GitHub Pages），拿到文件夹地址，
   形如 `https://example.com/jinsb-source/`。也可以直接用 `repo.json` 的完整地址。
2. 打开 jinsb →「源」→ 右上角「+」→ 输入上面的地址 →「添加」。
   App 会自动读取该地址下的 `repo.json`。
3. 在源里找到「DoubleTapLock 双击锁屏」，安装/启用它（按 App 内的开关操作）。
4. 回到主屏幕，在空白处快速双击，应该立即锁屏。
   插件设置里有「调试日志」开关，打开后可在 App 日志里看触发和锁屏走的是哪条路径。

更新插件时：改 `source/tweaks/DoubleTapLock/tweak.js`，把 `package.json` 的 `version` 升一版，
重新生成 `packages/` 里的包文件和 `repo.json` 里的 `sha256`（App 会校验下载包的 sha256，
对不上会拒绝安装）。

## 风险和说明

- **只添加你信任的源。** 源里的插件和内置插件一样作用于 SpringBoard，能改主屏幕行为；
  来路不明的源不要加。
- 插件用了 SpringBoard 私有 API（锁屏模拟等），全部在运行时解析并做了守卫：
  类或方法不存在时只写日志、不做动作，尽量避免崩 SpringBoard。但私有 API 在不同
  iOS build 上可能变化，**本插件未在真机实测**，第一次启用后请留意是否 respring、
  双击是否误触发（点图标也锁屏）或完全没反应，并把 App 日志发回来调整。
- 如果 SpringBoard 异常，先在 jinsb 里关掉这个插件的开关（关掉后手势立即停用），
  还不行就移除这个源；必要时重启手机。
- 双击手势不拦截触摸（`cancelsTouchesInView = false`），正常点图标、翻页、长按编辑
  不受影响。锁屏调用有 1.5 秒防抖，避免重复触发把屏幕又点亮。
- 适用范围：主屏幕图标页的空白处。Dock、文件夹内、锁屏界面双击不会锁屏（按设计）。
