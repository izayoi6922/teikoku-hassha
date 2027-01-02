// Thin, crash-proof TapTap H5 Platform Services bridge (Cloud Save + Leaderboards + Achievements)
// Verified real IDs exported by `taptap-cli game-service +export-constants` (dev_id=623848, app_id=1262184).
// Gracefully degrades to no-op / localStorage when running in standard browsers outside TapTap.

export const TAPTAP_IDS = Object.freeze({
  LEADERBOARDS: Object.freeze({
    BILL: 'btdv1jpoagh9877n8v', // 天价复旧费榜
    COMBO: '1yvbypajcrb7ol5ft4', // 最高连击榜
    DOORS: 'os2gaxttow9h17nmis', // 单局塞门榜
  }),
  ACHIEVEMENTS: Object.freeze({
    FIRST_CLEAR: 'first_clear',
    ALL_DOOR: 'all_door',
    NO_HIT: 'no_hit',
    SHINJUKU_CLEAR: 'shinjuku_clear',
    HAKONE_CLEAR: 'hakone_clear',
    BOSS_RUSH_CLEAR: 'boss_rush_clear',
    GOD_EX_CLEAR: 'god_ex_clear',
    PARRY_MASTER: 'parry_master',
  }),
});

export function createTapTapBridge() {
  const tap = typeof globalThis !== 'undefined' ? globalThis.tap : null;

  const canCloudSave =
    typeof tap?.getCloudSaveManager === 'function' &&
    typeof tap?.getFileSystemManager === 'function' &&
    Boolean(tap?.env?.USER_DATA_PATH);

  const cloud = canCloudSave ? tap.getCloudSaveManager() : null;
  const fs = canCloudSave ? tap.getFileSystemManager() : null;
  const saveFilePath = canCloudSave ? `${tap.env.USER_DATA_PATH}/teikoku_save.json` : null;

  const lb = typeof tap?.getLeaderboardManager === 'function' ? tap.getLeaderboardManager() : null;
  const ach =
    typeof tap?.createAchievementManager === 'function'
      ? tap.createAchievementManager({ toastEnable: true })
      : null;

  if (ach && typeof ach.registerListener === 'function') {
    try {
      ach.registerListener({
        onAchievementSuccess: () => {},
        onAchievementFailure: () => {},
      });
    } catch {
      // ignore listener errors on older runtimes
    }
  }

  let cloudUUID = null;
  let cloudInFlight = false;
  let lastCloudUploadMs = 0;
  let pendingUploadPayload = null;
  let playSecondsBase = 0;
  const sessionStartMs = Date.now();

  function loadCloudSave(onMerge) {
    if (!cloud || !fs || !saveFilePath || cloudInFlight) return;
    cloudInFlight = true;
    try {
      cloud.getArchiveList({
        success: (res) => {
          const saves = (res && Array.isArray(res.saves) ? res.saves : []) || [];
          const hit = saves.find((s) => s && s.name === 'main_save') || saves[0];
          if (!hit || !hit.uuid || !hit.fileId) {
            cloudInFlight = false;
            return;
          }
          cloudUUID = hit.uuid;
          playSecondsBase = Number(hit.playtime) || 0;
          cloud.getArchiveData({
            archiveUUID: hit.uuid,
            archiveFileId: hit.fileId,
            targetFilePath: saveFilePath,
            success: (dRes) => {
              const targetPath = (dRes && dRes.filePath) || saveFilePath;
              fs.readFile({
                filePath: targetPath,
                encoding: 'utf8',
                success: (f) => {
                  cloudInFlight = false;
                  try {
                    const parsed = JSON.parse(f && f.data ? f.data : '');
                    if (parsed && typeof parsed === 'object' && onMerge) {
                      onMerge(parsed);
                    }
                  } catch {
                    // Never overwrite local progress on corrupt cloud JSON!
                  }
                },
                fail: () => {
                  cloudInFlight = false;
                },
              });
            },
            fail: () => {
              cloudInFlight = false;
            },
          });
        },
        fail: () => {
          cloudInFlight = false;
        },
      });
    } catch {
      cloudInFlight = false;
    }
  }

  function uploadCloudSave(payloadObj) {
    if (!cloud || !fs || !saveFilePath || !payloadObj) return;
    const now = Date.now();
    // Enforce TapTap 60s cloud save throttle & single in-flight request!
    if (cloudInFlight || now - lastCloudUploadMs < 62000) {
      pendingUploadPayload = payloadObj;
      return;
    }
    cloudInFlight = true;
    pendingUploadPayload = null;
    const playtime = Math.max(0, Math.floor(playSecondsBase + (now - sessionStartMs) / 1000));
    try {
      fs.writeFile({
        filePath: saveFilePath,
        data: JSON.stringify(payloadObj),
        encoding: 'utf8',
        success: () => {
          const opts = {
            archiveMetaData: {
              name: 'main_save',
              summary: '准点发车：终电狂推 主进度存档',
              playtime,
            },
            archiveFilePath: saveFilePath,
            success: (res) => {
              if (res && res.uuid) cloudUUID = res.uuid;
              lastCloudUploadMs = Date.now();
              cloudInFlight = false;
            },
            fail: () => {
              cloudInFlight = false;
            },
          };
          if (cloudUUID) {
            cloud.updateArchive({ archiveUUID: cloudUUID, ...opts });
          } else {
            cloud.createArchive(opts);
          }
        },
        fail: () => {
          cloudInFlight = false;
        },
      });
    } catch {
      cloudInFlight = false;
    }
  }

  function flushPendingCloudSave() {
    if (pendingUploadPayload && !cloudInFlight && Date.now() - lastCloudUploadMs >= 62000) {
      uploadCloudSave(pendingUploadPayload);
    }
  }

  function submitRunScores(billYen, maxCombo, doorKoCount) {
    if (!lb) return;
    const scores = [];
    if (billYen > 0) scores.push({ leaderboardId: TAPTAP_IDS.LEADERBOARDS.BILL, score: Math.trunc(billYen) });
    if (maxCombo > 0) scores.push({ leaderboardId: TAPTAP_IDS.LEADERBOARDS.COMBO, score: Math.trunc(maxCombo) });
    if (doorKoCount > 0) scores.push({ leaderboardId: TAPTAP_IDS.LEADERBOARDS.DOORS, score: Math.trunc(doorKoCount) });
    if (scores.length === 0) return;
    try {
      lb.submitScores({
        scores,
        callback: { onSuccess: () => {}, onFailure: () => {} },
      });
    } catch {
      // ignore
    }
  }

  function openLeaderboard(key = 'BILL') {
    if (!lb) return;
    const leaderboardId = TAPTAP_IDS.LEADERBOARDS[key] || TAPTAP_IDS.LEADERBOARDS.BILL;
    try {
      lb.openLeaderboard({
        leaderboardId,
        collection: 'public',
        callback: { onSuccess: () => {}, onFailure: () => {} },
      });
    } catch {
      // ignore
    }
  }

  function unlockAchievement(displayId) {
    if (!ach || !displayId) return;
    try {
      ach.unlockAchievement({ achievementId: displayId });
    } catch {
      // ignore
    }
  }

  function showAchievements() {
    if (!ach) return;
    try {
      ach.showAchievements();
    } catch {
      // ignore
    }
  }

  return {
    hasCloudSave: canCloudSave,
    hasLeaderboard: Boolean(lb),
    hasAchievement: Boolean(ach),
    loadCloudSave,
    uploadCloudSave,
    flushPendingCloudSave,
    submitRunScores,
    openLeaderboard,
    unlockAchievement,
    showAchievements,
  };
}
