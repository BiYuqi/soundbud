# G3: 大陆地图(探索)

> 依赖:G1(渲染底座)、G2(数据) | 里程碑:M1
> 关联:[game-design.md §3.1 探索](../game-design.md)
> 取代现有 `learning-map` 页,路由 `/learn`

## 目标

关卡节点式的可探索大陆:区域揭雾 + 神庙节点。给孩子「塞尔达式发现感」,同时有引导。

## 子任务

### G3.1 地图数据与结构
- [x] 大陆分区域(按音标分类),每区域一块 tile 地块 + 若干神庙节点(=音标)
- [x] 节点路径连线;区域间解锁规则(攻克前置数解锁下一区域)
- [x] 从 `GET /api/forest` + 音标列表 + 攻克状态 组装地图状态
      (`GET /api/forest` 新增 `regions: [{key,order,unlockAtConquered,unlocked}]`;
      `GET /api/phonemes` 补充暴露已有的 `region` 字段给前端类型)

### G3.2 渲染(复用 G1 TileGrid/Sprite)
- [x] tile 地图场景(用 Kenney Tiny Dungeon 拼:地牢地板/砖墙边框 + 沙漠区真实沙地 tile + 火山区熔岩拱门点缀;
      该素材包为**地牢内景**而非户外地貌,故其余区域靠区域主题色 + emoji 区分,不重画像素图 —— 见 `pixel/tiles.ts` 注释)
- [x] 神庙节点三态:未解锁(迷雾灰暗+守卫浮雕+锁标)/ 可进入(高亮脉冲描边)/ 已攻克(插旗+晶石标记)
- [x] 已攻克显示掌握度(节点底部进度条);未解锁显示锁 + tab 上锁标 + "还需攻克 N 个"提示

### G3.3 交互
- [x] 点击可进入的神庙 → 跳 `/learn/phoneme/:id`(现阶段仍是旧详情页内容,G4 再做冒险皮肤化)
- [x] 揭雾动画(复用 G1 `FogReveal`):区域解锁前地图整体罩雾,解锁后淡出散开
- [x] 移动端/桌面自适应(区域画布 `overflow-auto` 横向滚动);节点触控区 48px(达 44px 儿童友好基线)

## 产出
- [x] 大陆地图页(替换 learning-map,路由仍是 `/learn`,已从 `PageContainer` 中摘出全屏铺满)
- [x] 神庙节点组件(三态)—— `components/game/ShrineNode.tsx`
- [x] 揭雾/解锁动画 —— `components/game/ContinentRegionMap.tsx`
- [x] loading/error/empty 状态
- [x] typecheck + build 通过;浏览器实测(Playwright 截图,登录 + 区域切换 + 锁定态 + 点击进入神庙跳转)均正常,无 console 报错

## 备注
- MVP 不做可平移开放大地图 / 角色行走小人。(未做,符合)
- 区域内神庙可自由选择先打哪个(有限自由)。(未做节点间前置依赖,符合)
- 遗留:`learning-map.tsx` 及其专属组件(`CategoryTabs`/`PhonemeGrid`/`CategoryProgress`/`PhonemeCard`)已删除;
  `pixel/tiles.ts` 按 /pixel-preview 图集回填真实索引。
