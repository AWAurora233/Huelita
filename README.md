# Huelita

> [!CAUTION]
> 本项目代码由AI生成

> [!WARNING]
> 本项目未完成

Huelita的灵感来源于[Hazelita](https://github.com/ProjectHazelita/Hazelita)，基于 Vue 3 构建
>关于Hazelita的大饼可以看[此处](https://forum.smart-teach.cn/d/154)

## 功能

[x] 带步骤的直线与圆锥曲线联立求解

[x] 输入函数表达式并绘制函数图像

## 许可证

[MIT License](./LICENSE)

## 目录结构

~~~
src/
 ├── App.vue                  # 主入口 (只负责全局状态和路由切换)
 ├── components/
 │    ├── AddScreen.vue       # 添加界面
 │    └── SolveScreen.vue     # 求解界面
 └── utils/
      ├── mathEngine.js       # 核心数学推导引擎
      └── drawPlot.js         # 独立 Canvas 绘图引擎
~~~

## Vite Vue Starter

This is a project template using [Vite](https://vitejs.dev/). It requires [Node.js](https://nodejs.org) version 20.19+ or 22.12+.

To start:

```sh
npm install
npm run dev

# if using yarn:
yarn
yarn dev

# if using pnpm:
pnpm install
pnpm run dev
```
