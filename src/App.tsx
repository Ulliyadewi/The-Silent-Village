import { useCallback, useEffect, useRef, useState } from 'react';
import { AdventureSelect } from './components/AdventureSelect';
import { BisindoDictionary } from './components/BisindoDictionary';
import { GameplayHud } from './components/GameplayHud';
import { HowToPlay } from './components/HowToPlay';
import { MainMenu } from './components/MainMenu';
import { SettingsScreen } from './components/SettingsScreen';
import { TitleScreen } from './components/TitleScreen';
import { WardrobeShop } from './components/WardrobeShop';
import { LEVELS, XP_REWARDS } from './game/data';
import { soundEngine } from './game/sound';
import {
  loadProgress,
  resetProgressStorage,
  saveProgress,
} from './game/storage';
import {
  EquippedLoadout,
  GameSettings,
  PlayerProgress,
  ScreenRoute,
  WardrobeItem,
  XpGainEvent,
} from './game/types';
import { ProximityTarget, VillageSceneController } from './game/VillageScene';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [route, setRoute] = useState<ScreenRoute>('title');
  const [activeLevelId, setActiveLevelId] = useState<number>(1);
  const [recentGains, setRecentGains] = useState<XpGainEvent[]>([]);
  const [previewLoadout, setPreviewLoadout] = useState<EquippedLoadout>(
    () => loadProgress().equipped,
  );
  const [proximity, setProximity] = useState<ProximityTarget | null>(null);
  const [activeDialogueLevelId, setActiveDialogueLevelId] = useState<number | null>(
    null,
  );
  const [activeNpcName, setActiveNpcName] = useState<string | null>(null);
  const [pausedForPreview, setPausedForPreview] = useState(false);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<VillageSceneController | null>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  // Persist progress whenever it changes
  useEffect(() => {
    saveProgress(progress);
    soundEngine.setVolumes(
      progress.settings.musicVolume,
      progress.settings.sfxVolume,
    );
    sceneRef.current?.applySettings(
      progress.settings.graphicsQuality,
      progress.settings.cameraSensitivity,
      progress.settings.controlScheme,
    );
    sceneRef.current?.setFoundCollectibles(progress.foundCollectibles);
    sceneRef.current?.setUnlockedLevels(progress.unlockedLevels);
  }, [progress]);

  // Award XP helper with animated floating delta
  const awardXp = useCallback((amount: number, reason: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setRecentGains((prev) => [...prev.slice(-2), { id, amount, reason }]);
    window.setTimeout(() => {
      setRecentGains((prev) => prev.filter((g) => g.id !== id));
    }, 1550);

    setProgress((prev) => ({
      ...prev,
      xp: prev.xp + amount,
    }));
  }, []);

  const handleInteract = useCallback(
    (target: ProximityTarget) => {
      if (target.type === 'npc') {
        soundEngine.playClick();
        sceneRef.current?.triggerSignGesture(target.levelId);
        setActiveDialogueLevelId(target.levelId);
        setActiveNpcName(target.npcName || null);
      } else if (target.type === 'collectible') {
        const current = progressRef.current;
        if (!current.foundCollectibles.includes(target.id)) {
          soundEngine.playXpGain();
          setProgress((prev) => ({
            ...prev,
            foundCollectibles: Array.from(
              new Set([...prev.foundCollectibles, target.id]),
            ),
          }));
          awardXp(XP_REWARDS.HIDDEN_OBJECT, 'Benda Ditemukan');
        }
      }
    },
    [awardXp],
  );

  // Mount isolated Three.js WebGL canvas once
  useEffect(() => {
    if (!canvasMountRef.current) return;
    let controller: VillageSceneController | null = null;
    try {
      controller = new VillageSceneController(canvasMountRef.current, {
        onProximityChange: (target) => setProximity(target),
        onInteract: handleInteract,
      });
      sceneRef.current = controller;

      controller.updateAlexLoadout(progressRef.current.equipped);
      controller.setFoundCollectibles(progressRef.current.foundCollectibles);
      controller.applySettings(
        progressRef.current.settings.graphicsQuality,
        progressRef.current.settings.cameraSensitivity,
        progressRef.current.settings.controlScheme,
      );
    } catch (err) {
      console.warn('WebGL diorama unavailable, falling back to 2D backdrop:', err);
    }

    return () => {
      controller?.dispose();
      sceneRef.current = null;
    };
  }, [handleInteract]);

  // Sync SceneMode with active route
  useEffect(() => {
    const ctrl = sceneRef.current;
    if (!ctrl) return;
    if (route === 'wardrobe' || (route === 'gameplay' && pausedForPreview)) {
      ctrl.setMode('preview');
      ctrl.updateAlexLoadout(previewLoadout);
    } else if (route === 'gameplay') {
      ctrl.setMode('gameplay', activeLevelId);
      ctrl.updateAlexLoadout(progress.equipped);
    } else {
      ctrl.setMode('panorama');
      ctrl.updateAlexLoadout(progress.equipped);
    }
  }, [route, activeLevelId, pausedForPreview, previewLoadout, progress.equipped]);

  const handleStartLevel = (levelId: number) => {
    setProgress((prev) => ({
      ...prev,
      hasStarted: true,
    }));
    setActiveLevelId(levelId);
    setActiveDialogueLevelId(null);
    setPausedForPreview(false);
    setRoute('gameplay');
  };

  const handleEquipItem = (item: WardrobeItem) => {
    setProgress((prev) => {
      const next = { ...prev.equipped };
      if (item.category === 'Set Pakaian Adat') {
        next.fullSet = next.fullSet === item.id ? null : item.id;
      } else if (item.category === 'Atasan') {
        next.fullSet = null;
        next.top = item.id;
      } else if (item.category === 'Bawahan') {
        next.fullSet = null;
        next.bottom = item.id;
      } else if (item.category === 'Penutup Kepala') {
        next.fullSet = null;
        next.headgear = next.headgear === item.id ? null : item.id;
      } else if (item.category === 'Aksesori') {
        next.fullSet = null;
        next.accessory = next.accessory === item.id ? null : item.id;
      } else if (item.category === 'Item Khusus') {
        next.fullSet = null;
        if (item.id === 'spc-mahkota-cempaka') {
          next.headgear = next.headgear === item.id ? null : item.id;
        } else {
          next.accessory = next.accessory === item.id ? null : item.id;
        }
      }
      setPreviewLoadout(next);
      return {
        ...prev,
        equipped: next,
      };
    });
  };

  const handlePurchaseItem = (item: WardrobeItem): boolean => {
    if (progress.xp < item.price || progress.ownedItemIds.includes(item.id)) {
      return false;
    }
    setProgress((prev) => ({
      ...prev,
      xp: prev.xp - item.price,
      ownedItemIds: [...prev.ownedItemIds, item.id],
    }));
    return true;
  };

  const handleMarkLearned = (signId: string) => {
    setProgress((prev) => {
      if (prev.learnedSigns.includes(signId)) return prev;
      return {
        ...prev,
        learnedSigns: [...prev.learnedSigns, signId],
      };
    });
  };

  const handleCompleteLevel = (lvlId: number) => {
    const lvl = LEVELS.find((l) => l.id === lvlId);
    if (!lvl) return;

    const alreadyCompleted = progressRef.current.completedLevels.includes(lvlId);
    if (!alreadyCompleted) {
      awardXp(
        XP_REWARDS.MISSION_COMPLETE + XP_REWARDS.LEVEL_COMPLETE,
        `Level ${lvlId} Selesai`,
      );
      soundEngine.playXpGain();
    }

    setProgress((prev) => {
      const nextUnlocked = [...prev.unlockedLevels];
      if (lvlId + 1 <= LEVELS.length && !nextUnlocked.includes(lvlId + 1)) {
        nextUnlocked.push(lvlId + 1);
      }
      const nextOwned = prev.ownedItemIds.includes(lvl.rewardItemId)
        ? prev.ownedItemIds
        : [...prev.ownedItemIds, lvl.rewardItemId];

      return {
        ...prev,
        unlockedLevels: nextUnlocked,
        completedLevels: Array.from(new Set([...prev.completedLevels, lvlId])),
        completedMissions: Array.from(
          new Set([...prev.completedMissions, lvl.missionTitle]),
        ),
        ownedItemIds: nextOwned,
      };
    });
  };

  const handleUpdateSettings = (next: GameSettings) => {
    setProgress((prev) => ({
      ...prev,
      settings: next,
    }));
  };

  const handleResetProgress = () => {
    const fresh = resetProgressStorage();
    setProgress(fresh);
    setPreviewLoadout(fresh.equipped);
    setActiveLevelId(1);
    setActiveDialogueLevelId(null);
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-gradient-to-b from-[#1e3142] via-[#263b4d] to-[#1a2820]">
      {/* Isolated Full-Bleed Three.js 3D Diorama Canvas */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      />

      {/* Screen Router Overlay */}
      {route === 'title' && (
        <TitleScreen onEnterMenu={() => setRoute('menu')} />
      )}

      {route === 'menu' && (
        <MainMenu
          progress={progress}
          recentGains={recentGains}
          onNavigate={(next) => {
            if (next === 'wardrobe') {
              setPreviewLoadout(progress.equipped);
            }
            setRoute(next);
          }}
        />
      )}

      {route === 'adventure' && (
        <AdventureSelect
          progress={progress}
          recentGains={recentGains}
          onStartLevel={handleStartLevel}
          onBack={() => setRoute('menu')}
        />
      )}

      {route === 'how-to-play' && (
        <HowToPlay onBack={() => setRoute('menu')} />
      )}

      {route === 'wardrobe' && (
        <WardrobeShop
          progress={progress}
          recentGains={recentGains}
          previewLoadout={previewLoadout}
          onPreviewChange={setPreviewLoadout}
          onEquipItem={handleEquipItem}
          onPurchaseItem={handlePurchaseItem}
          onRotatePreview={(delta) => sceneRef.current?.rotatePreview(delta)}
          onBack={() => setRoute('menu')}
        />
      )}

      {route === 'dictionary' && (
        <BisindoDictionary
          learnedSigns={progress.learnedSigns}
          onMarkLearned={handleMarkLearned}
          onBack={() => setRoute('menu')}
        />
      )}

      {route === 'settings' && (
        <SettingsScreen
          settings={progress.settings}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onBack={() => setRoute('menu')}
        />
      )}

      {route === 'gameplay' && (
        <GameplayHud
          levelId={activeLevelId}
          progress={progress}
          recentGains={recentGains}
          proximity={proximity}
          activeDialogueLevelId={activeDialogueLevelId}
          activeNpcName={activeNpcName}
          previewLoadout={previewLoadout}
          onCloseDialogue={() => { setActiveDialogueLevelId(null); setActiveNpcName(null); }}
          onTriggerInteract={() => sceneRef.current?.triggerInteract()}
          onTriggerJump={() => sceneRef.current?.triggerJump()}
          onTouchMove={(x, y) => sceneRef.current?.setTouchMove(x, y)}
          onLearnSign={handleMarkLearned}
          onAwardXp={awardXp}
          onCompleteLevel={handleCompleteLevel}
          onPauseModeChange={(p) => {
            if (p) setPreviewLoadout(progress.equipped);
            setPausedForPreview(p);
          }}
          onPreviewChange={setPreviewLoadout}
          onEquipItem={handleEquipItem}
          onPurchaseItem={handlePurchaseItem}
          onRotatePreview={(delta) => sceneRef.current?.rotatePreview(delta)}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onMarkLearned={handleMarkLearned}
          onExitToAdventure={() => {
            setPausedForPreview(false);
            setRoute('adventure');
          }}
          onExitToMenu={() => {
            setPausedForPreview(false);
            setRoute('menu');
          }}
        />
      )}
    </main>
  );
}
