import * as Application from 'expo-application';
import { Platform } from 'react-native';
import { supabase } from './supabase';

/**
 * Compare two version strings like "1.0.0" and "1.2.3".
 *
 * Returns:
 *   -1  if version A is LOWER than version B (A needs update)
 *    0  if A equals B
 *    1  if A is HIGHER than B
 *
 * Handles "1.10.0" vs "1.9.0" correctly by comparing each part as numbers.
 */
const compareVersions = (a, b) => {
  const partsA = a.split('.').map(Number);
  const partsB = b.split('.').map(Number);
  const maxLen = Math.max(partsA.length, partsB.length);

  for (let i = 0; i < maxLen; i++) {
    const numA = partsA[i] ?? 0;
    const numB = partsB[i] ?? 0;
    if (numA < numB) return -1;
    if (numA > numB) return 1;
  }
  return 0;
};

/**
 * Checks the current app version against the server-defined min/latest.
 *
 * Returns one of:
 *   { status: 'up_to_date' }
 *   { status: 'optional_update', currentVersion, latestVersion, updateUrl }
 *   { status: 'mandatory_update', currentVersion, minVersion, updateUrl }
 *   { status: 'check_failed' }  -> fail-open (app continues normally)
 */
export const checkAppVersion = async () => {
  try {
    // Get the app's own version from app.json via native bridge
    const currentVersion = Application.nativeApplicationVersion;

    if (!currentVersion) {
      console.warn('[versionCheck] Could not read nativeApplicationVersion');
      return { status: 'check_failed' };
    }

    // Pull server config from Supabase
    const { data, error } = await supabase
      .from('version_control')
      .select('*')
      .eq('id', 1)
      .single();

    if (error || !data) {
      console.warn('[versionCheck] Supabase fetch failed:', error?.message);
      return { status: 'check_failed' };
    }

    // Pick the right fields based on platform
    const isIOS = Platform.OS === 'ios';
    const minVersion = isIOS ? data.min_app_version_ios : data.min_app_version_android;
    const latestVersion = isIOS ? data.latest_app_version_ios : data.latest_app_version_android;
    const updateUrl = isIOS ? data.update_url_ios : data.update_url_android;

    // Mandatory check first — below min means user CANNOT use the app
    if (compareVersions(currentVersion, minVersion) < 0) {
      return {
        status: 'mandatory_update',
        currentVersion,
        minVersion,
        updateUrl,
      };
    }

    // Optional check — below latest but >= min means a dismissible prompt
    if (compareVersions(currentVersion, latestVersion) < 0) {
      return {
        status: 'optional_update',
        currentVersion,
        latestVersion,
        updateUrl,
      };
    }

    // Current >= latest → nothing to do
    return { status: 'up_to_date' };
  } catch (e) {
    console.error('[versionCheck] Unexpected error:', e.message);
    return { status: 'check_failed' };
  }
};