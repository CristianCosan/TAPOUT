// The rules as this page uses them: Sir's whole game, exactly as packages/core runs it. The page draws what the run
// says and sends clicks back. It decides nothing.
import { session } from './session.ts';
import {
  BUTTONS,
  KIT_POOL,
  WEATHER,
  SHELTERS,
  CLOTHES,
  duskHour,
  dawnHour,
  hh,
  ambientTempC,
  iceCm,
  waterCap,
  fireCap,
  campLeft,
  upgradePath,
  jobPlan,
  rationsLeft,
  meatCount,
  wearing,
  seasonNow,
  iceOnLake,
  rivalsShown,
} from '@tapout/core';
import { CAST, P1, GAME_VERSION, BUILD_TASKS, UPGRADE_TEXT, BUILD_STATIONS, WEATHER_TEXT, TEST_TEXT, INVENTORY_TEXT } from '@tapout/content';

export const T = {
  session,
  BUTTONS,
  KIT_POOL,
  WEATHER,
  SHELTERS,
  CLOTHES,
  duskHour,
  dawnHour,
  hh,
  ambientTempC,
  iceCm,
  waterCap,
  fireCap,
  campLeft,
  upgradePath,
  jobPlan,
  rationsLeft,
  meatCount,
  wearing,
  seasonNow,
  iceOnLake,
  rivalsShown,
  BUILD_TASKS,
  UPGRADE_TEXT,
  BUILD_STATIONS,
  WEATHER_TEXT,
  TEST_TEXT,
  INVENTORY_TEXT,
  CAST,
  P1,
  GAME_VERSION,
};

// For scripts/look.cjs and the browser tests.
(window as unknown as { TAPOUT: unknown }).TAPOUT = T;
