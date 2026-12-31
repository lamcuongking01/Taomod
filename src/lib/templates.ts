import {ModTemplate} from '../types/mod';

export const MOD_TEMPLATES: ModTemplate[] = [
  {
    id: 'bedrock-addon-flame-sword',
    title: 'Kiếm Lửa Addon',
    subtitle: 'Item + công thức chế tạo + Script API gây cháy khi đánh quái',
    format: 'mcaddon',
    bedrockType: 'addon',
    mcVersion: '1.21.0',
    configOverrides: {
      name: 'Kiếm Lửa Addon',
      modId: 'flame_sword_addon',
      format: 'mcaddon',
      bedrockType: 'addon',
      iconMotif: 'sword',
      iconColor: '#F97316',
    },
    code: `// file: items/flame_sword.json
{
  "format_version": "1.21.10",
  "minecraft:item": {
    "description": {
      "identifier": "bf:flame_sword",
      "menu_category": {
        "category": "equipment",
        "group": "itemGroup.name.sword"
      }
    },
    "components": {
      "minecraft:icon": {
        "texture": "flame_sword"
      },
      "minecraft:display_name": {
        "value": "Kiếm Hỏa Diệm"
      },
      "minecraft:max_stack_size": 1,
      "minecraft:damage": 12,
      "minecraft:hand_equipped": true,
      "minecraft:durability": {
        "max_durability": 1200
      }
    }
  }
}

// file: recipes/flame_sword_recipe.json
{
  "format_version": "1.20.10",
  "minecraft:recipe_shaped": {
    "description": {
      "identifier": "bf:flame_sword_recipe"
    },
    "tags": ["crafting_table"],
    "pattern": [
      " B ",
      " B ",
      " S "
    ],
    "key": {
      "B": { "item": "minecraft:blaze_rod" },
      "S": { "item": "minecraft:diamond_sword" }
    },
    "result": {
      "item": "bf:flame_sword"
    }
  }
}

// file: scripts/main.js
import { world, EntityEquippableComponent, EquipmentSlot } from "@minecraft/server";

world.afterEvents.entityHitEntity.subscribe((ev) => {
  const attacker = ev.damagingEntity;
  const target = ev.hitEntity;
  if (!attacker || !target) return;

  const equip = attacker.getComponent(EntityEquippableComponent.componentId);
  const held = equip?.getEquipment(EquipmentSlot.Mainhand);
  if (held?.typeId === "bf:flame_sword") {
    target.setOnFire(6, true);
    target.dimension.spawnParticle("minecraft:basic_flame_particle", target.location);
  }
});`,
  },
  {
    id: 'bedrock-script-welcome',
    title: 'Script API Buff & Chào Mừng',
    subtitle: 'Tự động tặng tốc độ, thông báo chào người chơi vào thế giới',
    format: 'mcpack',
    bedrockType: 'behavior',
    mcVersion: '1.21.0',
    configOverrides: {
      name: 'Welcome Boost Script',
      modId: 'welcome_boost_script',
      format: 'mcpack',
      bedrockType: 'behavior',
      iconMotif: 'bolt',
      iconColor: '#10B981',
    },
    code: `import { world, system } from "@minecraft/server";

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (!initialSpawn) return;
  player.sendMessage("§aChào mừng " + player.name + " đã tham gia thế giới!");
  player.addEffect("speed", 600, { amplifier: 1, showParticles: false });
  player.addEffect("regeneration", 200, { amplifier: 0, showParticles: false });
});

system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    const loc = player.location;
    player.onScreenDisplay.setActionBar(
      \`§eX: \${Math.floor(loc.x)}  §aY: \${Math.floor(loc.y)}  §bZ: \${Math.floor(loc.z)}\`
    );
  }
}, 20);`,
  },
  {
    id: 'bedrock-block-crystal',
    title: 'Khối Pha Lê Phát Sáng',
    subtitle: 'Custom Block phát ánh sáng cấp 15 kèm texture 16×16 tự tạo',
    format: 'mcaddon',
    bedrockType: 'addon',
    mcVersion: '1.21.0',
    configOverrides: {
      name: 'Pha Lê Ánh Sáng',
      modId: 'glow_crystal_block',
      format: 'mcaddon',
      bedrockType: 'addon',
      iconMotif: 'crystal',
      iconColor: '#38BDF8',
    },
    code: `// file: blocks/glow_crystal.json
{
  "format_version": "1.21.10",
  "minecraft:block": {
    "description": {
      "identifier": "bf:glow_crystal",
      "menu_category": {
        "category": "construction"
      }
    },
    "components": {
      "minecraft:display_name": "Khối Pha Lê Sáng",
      "minecraft:light_emission": 15,
      "minecraft:destructible_by_mining": {
        "seconds_to_destroy": 2.0
      },
      "minecraft:destructible_by_explosion": {
        "explosion_resistance": 6.0
      },
      "minecraft:friction": 0.4,
      "minecraft:material_instances": {
        "*": {
          "texture": "glow_crystal",
          "render_method": "opaque"
        }
      }
    }
  }
}`,
  },
  {
    id: 'bedrock-mcfunction-powers',
    title: 'Lệnh Siêu Năng Lực (.mcfunction)',
    subtitle: 'Gói command chạy vòng lặp tặng hiệu ứng ban đêm',
    format: 'mcpack',
    bedrockType: 'behavior',
    mcVersion: '1.21.0',
    configOverrides: {
      name: 'Siêu Năng Lực PE',
      modId: 'super_power_fn',
      format: 'mcpack',
      bedrockType: 'behavior',
      iconMotif: 'shield',
      iconColor: '#A78BFA',
      enableFunctionTick: true,
    },
    code: `# Hiệu ứng chạy mỗi tick cho tất cả người chơi
effect @a night_vision 15 0 true
effect @a jump_boost 2 1 true
execute as @a at @s if block ~ ~-1 ~ minecraft:diamond_block run effect @s speed 3 2 true
execute as @a at @s if block ~ ~-1 ~ minecraft:emerald_block run effect @s regeneration 3 1 true`,
  },
  {
    id: 'bedrock-resource-lang',
    title: 'Resource Pack Việt Hóa Gọn',
    subtitle: 'Đổi tên vật phẩm và thông báo giao diện trong Minecraft PE',
    format: 'mcpack',
    bedrockType: 'resource',
    mcVersion: '1.21.0',
    configOverrides: {
      name: 'Gói Việt Hóa Gọn',
      modId: 'vn_compact_rp',
      format: 'mcpack',
      bedrockType: 'resource',
      iconMotif: 'block',
      iconColor: '#F59E0B',
    },
    code: `item.diamond_sword.name=Thanh Kiếm Kim Cương
item.netherite_sword.name=Đại Kiếm Hắc Ngục
item.golden_apple.name=Táo Vàng Thánh
item.enchanted_golden_apple.name=Táo Vàng Phép Thuật
tile.diamond_block.name=Khối Kim Cương Tinh Khiết
tile.emerald_block.name=Khối Ngọc Lục Bảo`,
  },
  {
    id: 'java-fabric-ruby',
    title: 'Java Fabric — Ruby Mod',
    subtitle: 'Mod Fabric 1.21.1 đăng ký vật phẩm Ruby & khởi tạo Logger',
    format: 'jar',
    javaLoader: 'fabric',
    mcVersion: '1.21.1',
    configOverrides: {
      name: 'Ruby Mod Fabric',
      modId: 'ruby_mod',
      format: 'jar',
      javaLoader: 'fabric',
      mcVersionJava: '1.21.1',
      iconMotif: 'crystal',
      iconColor: '#EF4444',
    },
    code: `package com.blockforge.rubymod;

import net.fabricmc.api.ModInitializer;
import net.minecraft.item.Item;
import net.minecraft.registry.Registries;
import net.minecraft.registry.Registry;
import net.minecraft.util.Identifier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class RubyMod implements ModInitializer {
    public static final String MOD_ID = "ruby_mod";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);

    public static final Item RUBY_GEM = Registry.register(
        Registries.ITEM,
        Identifier.of(MOD_ID, "ruby_gem"),
        new Item(new Item.Settings().maxCount(64))
    );

    @Override
    public void onInitialize() {
        LOGGER.info("Đã tải Ruby Mod thành công!");
    }
}`,
  },
  {
    id: 'java-forge-emerald',
    title: 'Java Forge — Emerald Tools',
    subtitle: 'Mod Forge 1.20.4 dùng DeferredRegister tạo vật phẩm mới',
    format: 'jar',
    javaLoader: 'forge',
    mcVersion: '1.20.4',
    configOverrides: {
      name: 'Emerald Tools Forge',
      modId: 'emerald_tools',
      format: 'jar',
      javaLoader: 'forge',
      mcVersionJava: '1.20.4',
      iconMotif: 'pickaxe',
      iconColor: '#10B981',
    },
    code: `package com.blockforge.emeraldtools;

import net.minecraft.world.item.Item;
import net.minecraftforge.eventbus.api.IEventBus;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.fml.javafmlmod.FMLJavaModLoadingContext;
import net.minecraftforge.registries.DeferredRegister;
import net.minecraftforge.registries.ForgeRegistries;
import net.minecraftforge.registries.RegistryObject;

@Mod(EmeraldToolsMod.MOD_ID)
public class EmeraldToolsMod {
    public static final String MOD_ID = "emerald_tools";

    public static final DeferredRegister<Item> ITEMS =
        DeferredRegister.create(ForgeRegistries.ITEMS, MOD_ID);

    public static final RegistryObject<Item> EMERALD_CORE =
        ITEMS.register("emerald_core", () -> new Item(new Item.Settings().stacksTo(16)));

    public EmeraldToolsMod() {
        IEventBus bus = FMLJavaModLoadingContext.get().getModEventBus();
        ITEMS.register(bus);
    }
}`,
  },
  {
    id: 'java-neoforge-crystal',
    title: 'Java NeoForge — Crystal Mod',
    subtitle: 'Mod NeoForge 1.21.1 đăng ký Item qua DeferredRegister.Items',
    format: 'jar',
    javaLoader: 'neoforge',
    mcVersion: '1.21.1',
    configOverrides: {
      name: 'Crystal Core NeoForge',
      modId: 'crystal_core',
      format: 'jar',
      javaLoader: 'neoforge',
      mcVersionJava: '1.21.1',
      iconMotif: 'crystal',
      iconColor: '#38BDF8',
    },
    code: `package com.blockforge.crystalcore;

import net.minecraft.world.item.Item;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.registries.DeferredItem;
import net.neoforged.neoforge.registries.DeferredRegister;

@Mod(CrystalCoreMod.MOD_ID)
public class CrystalCoreMod {
    public static final String MOD_ID = "crystal_core";

    public static final DeferredRegister.Items ITEMS = DeferredRegister.createItems(MOD_ID);
    public static final DeferredItem<Item> STAR_CRYSTAL =
        ITEMS.register("star_crystal", () -> new Item(new Item.Properties().stacksTo(32)));

    public CrystalCoreMod(IEventBus modEventBus) {
        ITEMS.register(modEventBus);
    }
}`,
  },
];
