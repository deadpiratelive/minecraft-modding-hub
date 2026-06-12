'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Settings, ArrowRight, CheckCircle, Code, Award } from 'lucide-react';
import CodeBlock from '../components/CodeBlock';

export default function WorkflowPage() {
  // Log workflow progress
  useEffect(() => {
    const logProgress = async () => {
      const uuid = localStorage.getItem('mc_modding_user_uuid');
      if (uuid) {
        try {
          const res = await fetch('/api/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'log_progress',
              userUuid: uuid,
              stepId: 'workflow',
            }),
          });
          if (res.ok) {
            window.dispatchEvent(new Event('progressUpdated'));
          }
        } catch (err) {
          console.error('Failed to log workflow progress:', err);
        }
      }
    };

    logProgress();
  }, []);

  const gradleCode = `plugins {
    id 'multiloader-common'
    id 'fabric-loom' version '1.7-SNAPSHOT' apply false
    id 'net.neoforged.moddev' version '1.0.1' apply false
}

subprojects {
    apply plugin: 'java'
    
    java.toolchain.languageVersion = JavaLanguageVersion.of(21)
    
    repositories {
        mavenCentral()
        maven { url = 'https://maven.fabricmc.net/' }
        maven { url = 'https://maven.neoforged.net/releases/' }
    }
}`;

  const fabricJson = `{
  "schemaVersion": 1,
  "id": "tutorialmod",
  "version": "1.0.0",
  "name": "Tutorial Mod",
  "description": "An educational mod block example",
  "entrypoints": {
    "main": [
      "net.tutorial.mod.TutorialMod"
    ]
  },
  "depends": {
    "fabricloader": ">=0.15.0",
    "minecraft": ">=1.21.0"
  }
}`;

  const neoforgeToml = `modLoader="java"
loaderVersion="[21,)"
license="MIT"

[[mods]]
modId="tutorialmod"
version="1.0.0"
displayName="Tutorial Mod"
description="An educational mod block example"

[[dependencies.tutorialmod]]
modId="neoforge"
mandatory=true
versionRange="[21.0.0,)"
ordering="NONE"
side="BOTH"`;

  const fabricBlockCode = `package net.tutorial.mod;

import net.fabricmc.api.ModInitializer;
import net.minecraft.block.AbstractBlock;
import net.minecraft.block.Block;
import net.minecraft.item.BlockItem;
import net.minecraft.item.Item;
import net.minecraft.registry.Registries;
import net.minecraft.registry.Registry;
import net.minecraft.util.Identifier;

public class TutorialMod implements ModInitializer {
    public static final String MOD_ID = "tutorialmod";

    // Instantiate custom block using block settings
    public static final Block AMETHYST_ORE = new Block(
        AbstractBlock.Settings.create().strength(3.0f, 3.0f).requiresTool()
    );

    @Override
    public void onInitialize() {
        // Register Block to Minecraft Block Registry
        Registry.register(
            Registries.BLOCK, 
            Identifier.of(MOD_ID, "amethyst_ore"), 
            AMETHYST_ORE
        );

        // Register associated BlockItem so it can be held in inventory
        Registry.register(
            Registries.ITEM, 
            Identifier.of(MOD_ID, "amethyst_ore"), 
            new BlockItem(AMETHYST_ORE, new Item.Settings())
        );
    }
}`;

  const neoforgeBlockCode = `package net.tutorial.mod;

import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.common.Mod;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockBehaviour;
import net.neoforged.neoforge.registries.DeferredRegister;
import net.neoforged.neoforge.registries.DeferredHolder;

@Mod(TutorialMod.MOD_ID)
public class TutorialMod {
    public static final String MOD_ID = "tutorialmod";

    // Setup DeferredRegisters for blocks and items
    public static final DeferredRegister<Block> BLOCKS = DeferredRegister.createBlocks(MOD_ID);
    public static final DeferredRegister<Item> ITEMS = DeferredRegister.createItems(MOD_ID);

    // Instantiate and register block using deferred holder
    public static final DeferredHolder<Block, Block> AMETHYST_ORE = BLOCKS.register(
        "amethyst_ore",
        () -> new Block(BlockBehaviour.Properties.of().destroyTime(3.0f).requiresCorrectToolForDrops())
    );

    // Register associated item
    public static final DeferredHolder<Item, BlockItem> AMETHYST_ORE_ITEM = ITEMS.register(
        "amethyst_ore",
        () -> new BlockItem(AMETHYST_ORE.get(), new Item.Properties())
    );

    public TutorialMod(IEventBus modEventBus) {
        // Bind deferred registers to FML Event Bus
        BLOCKS.register(modEventBus);
        ITEMS.register(modEventBus);
    }
}`;

  return (
    <div className="flex flex-col gap-8 py-4 md:py-6 animate-fadeIn">
      {/* Title Header */}
      <div className="border-b border-white/5 pb-4">
        <span className="text-[9px] font-mono font-bold tracking-widest text-purple-400 uppercase">
          Module 3
        </span>
        <h1 className="font-syne font-extrabold text-xl sm:text-2xl md:text-3xl text-white mt-0.5">
          Developer Workflow
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 mt-1.5 leading-relaxed max-w-3xl">
          Learn how to set up your environment, write metadata config files, register a new block dynamically in both Fabric and NeoForge ecosystems, and run client tests.
        </p>
      </div>

      {/* Steps List */}
      <div className="flex flex-col gap-8">
        
        {/* Step 1 */}
        <section className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center font-mono font-bold text-sm">
              01
            </div>
            <h3 className="font-syne font-bold text-xl text-white">Prerequisites: JDK & IDE</h3>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            Since Minecraft 1.20.5+, the game requires **Java 21** to run. Install a reliable OpenJDK distribution (e.g. **Temurin by Eclipse** or **Microsoft OpenJDK 21**). For writing code, download **IntelliJ IDEA Community Edition**, which contains native compiler tooling and excellent Gradle integrations.
          </p>
        </section>

        {/* Step 2 */}
        <section className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center font-mono font-bold text-sm">
              02
            </div>
            <h3 className="font-syne font-bold text-xl text-white">Project Setup & Gradle Config</h3>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            Minecraft mods use **Gradle** to resolve obfuscated dependencies, download mapping dictionaries, and compile assets. The root build script defines repositories and toolchains.
          </p>
          <CodeBlock code={gradleCode} language="groovy" filename="build.gradle" />
        </section>

        {/* Step 3 */}
        <section className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center font-mono font-bold text-sm">
              03
            </div>
            <h3 className="font-syne font-bold text-xl text-white">Mod Metadata Configuration</h3>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            Loaders read your mod&apos;s manifest file at boot to check dependencies, load entrypoint classes, and register details. Fabric uses a custom JSON file; NeoForge uses a TOML file.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div>
              <span className="text-[10px] font-mono tracking-widest text-primary uppercase font-bold">Fabric Configuration</span>
              <CodeBlock code={fabricJson} language="json" filename="src/main/resources/fabric.mod.json" />
            </div>
            <div>
              <span className="text-[10px] font-mono tracking-widest text-secondary uppercase font-bold">NeoForge Configuration</span>
              <CodeBlock code={neoforgeToml} language="toml" filename="src/main/resources/META-INF/neoforge.mods.toml" />
            </div>
          </div>
        </section>

        {/* Step 4 */}
        <section className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center font-mono font-bold text-sm">
              04
            </div>
            <h3 className="font-syne font-bold text-xl text-white">Coding: Registering a Block</h3>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            To add items or blocks to Minecraft, you instantiate them and bind them to the game&apos;s registry system.
            *   **Fabric** registers objects immediately inside the initialization entrypoint.
            *   **NeoForge** utilizes a thread-safe `DeferredRegister` queue bound to the mod constructor event bus.
          </p>
          
          <div className="flex flex-col gap-6 mt-4">
            <div>
              <span className="text-[10px] font-mono tracking-widest text-primary uppercase font-bold">Fabric Block Registration (Java)</span>
              <CodeBlock code={fabricBlockCode} language="java" filename="TutorialMod.java (Fabric)" />
            </div>
            <div>
              <span className="text-[10px] font-mono tracking-widest text-secondary uppercase font-bold">NeoForge Block Registration (Java)</span>
              <CodeBlock code={neoforgeBlockCode} language="java" filename="TutorialMod.java (NeoForge)" />
            </div>
          </div>
        </section>

        {/* Step 5 */}
        <section className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center font-mono font-bold text-sm">
              05
            </div>
            <h3 className="font-syne font-bold text-xl text-white">Testing & Compiling</h3>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            Run your code by invoking the Gradle wrapper. The loader will download game assets, map classes in memory, and launch a test client.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            <div className="p-4 rounded-xl bg-black/40 border border-white/5 font-mono text-xs">
              <div className="text-gray-500 mb-1"># Start Minecraft Client Test</div>
              <div className="text-white font-semibold">./gradlew runClient</div>
            </div>
            <div className="p-4 rounded-xl bg-black/40 border border-white/5 font-mono text-xs">
              <div className="text-gray-500 mb-1"># Compile and Package JAR</div>
              <div className="text-white font-semibold">./gradlew build</div>
            </div>
          </div>
        </section>

      </div>

      {/* Learning Path Navigation */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 p-6 rounded-2xl bg-white/3 border border-white/5">
        <div>
          <h4 className="font-syne font-bold text-white text-base">Finished all guides?</h4>
          <p className="text-xs text-gray-400 mt-1">Review the details and test your knowledge in the Quiz checkpoint.</p>
        </div>
        <Link
          href="/quiz"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-dark-bg font-syne font-extrabold text-xs transition-all shadow-[0_0_15px_rgba(52,211,153,0.3)] hover:scale-105 cursor-pointer font-semibold"
        >
          Open Quiz Checkpoint <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
