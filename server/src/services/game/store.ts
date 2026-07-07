import prisma from "../../db.js";

/** 获取商店物品列表 */
export async function getStoreItems(forestLevel: number) {
  const items = await prisma.storeItem.findMany({
    orderBy: [{ type: "asc" }, { price: "asc" }],
  });

  return items.map((item) => ({
    ...item,
    canBuy: forestLevel >= item.forestLevel,
  }));
}

/** 开宝箱 — 消费星星获得随机奖励 */
export async function openChest(
  userId: number,
  chestKey: string,
): Promise<{
  success: boolean;
  message: string;
  reward?: { energy: number; description: string };
}> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const chest = await prisma.storeItem.findUnique({ where: { key: chestKey } });

  if (!chest || chest.type !== "chest") {
    return { success: false, message: "不是有效的宝箱" };
  }
  if (user.starEnergy < chest.price) {
    return { success: false, message: "星星能量不足！" };
  }

  // 根据宝箱等级确定随机奖励范围
  let minReward: number;
  let maxReward: number;
  let description: string;

  switch (chestKey) {
    case "chest_small":
      minReward = 5;
      maxReward = 30;
      description = "小宝箱";
      break;
    case "chest_medium":
      minReward = 20;
      maxReward = 80;
      description = "中宝箱";
      break;
    case "chest_large":
      minReward = 50;
      maxReward = 200;
      description = "大宝箱";
      break;
    default:
      return { success: false, message: "未知宝箱类型" };
  }

  // 使用确定性随机（基于时间戳 + userId）
  const seed = Date.now() * userId % 1000;
  const randomEnergy = minReward + (seed % (maxReward - minReward + 1));

  const newBalance = user.starEnergy - chest.price + randomEnergy;

  await prisma.user.update({
    where: { id: userId },
    data: { starEnergy: newBalance },
  });

  return {
    success: true,
    message: `打开${description}，获得 ${randomEnergy} ⭐！`,
    reward: { energy: randomEnergy, description },
  };
}
