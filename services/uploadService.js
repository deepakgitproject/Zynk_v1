import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { supabase } from './supabase';

const decode = (base64) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let bufferLength = base64.length * 0.75;
  if (base64[base64.length - 1] === '=') bufferLength--;
  if (base64[base64.length - 2] === '=') bufferLength--;
  const arraybuffer = new ArrayBuffer(bufferLength);
  const bytes = new Uint8Array(arraybuffer);
  let p = 0;
  for (let i = 0; i < base64.length; i += 4) {
    const e1 = chars.indexOf(base64[i]);
    const e2 = chars.indexOf(base64[i + 1]);
    const e3 = chars.indexOf(base64[i + 2]);
    const e4 = chars.indexOf(base64[i + 3]);
    bytes[p++] = (e1 << 2) | (e2 >> 4);
    // Only write next bytes if within buffer bounds (handles base64 padding)
    if (p < bufferLength) bytes[p++] = ((e2 & 15) << 4) | (e3 >> 2);
    if (p < bufferLength) bytes[p++] = ((e3 & 3) << 6) | (e4 & 63);
  }
  return bytes;
};

const uploadAvatar = async (userId, base64, mimeType) => {
  try {
    const fileName = `${userId}/avatar.jpg`;
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, decode(base64), {
        upsert: true,
        contentType: mimeType || 'image/jpeg',
      });

    if (uploadError) return { success: false, error: uploadError.message };

    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName);

    await supabase
      .from('users')
      .update({ avatar_url: data.publicUrl })
      .eq('id', userId);

    return { success: true, url: data.publicUrl };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const pickAndUploadAvatar = async (userId) => {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return { success: false, error: 'Permission denied' };

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (result.canceled) return { success: false, error: 'Cancelled' };
    const asset = result.assets[0];

    // Resize to 300x300 — perfect for avatars, keeps file under 50KB
    const resized = await ImageManipulator.manipulateAsync(
      asset.uri,
      [{ resize: { width: 300, height: 300 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    );

    return await uploadAvatar(userId, resized.base64, 'image/jpeg');
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const takeAndUploadAvatar = async (userId) => {
  try {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return { success: false, error: 'Camera permission denied' };

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (result.canceled) return { success: false, error: 'Cancelled' };
    const asset = result.assets[0];

    const resized = await ImageManipulator.manipulateAsync(
      asset.uri,
      [{ resize: { width: 300, height: 300 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    );

    return await uploadAvatar(userId, resized.base64, 'image/jpeg');
  } catch (error) {
    return { success: false, error: error.message };
  }
};