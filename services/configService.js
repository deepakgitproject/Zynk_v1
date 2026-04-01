import { supabase } from './supabase';

export const getConfig = async (key) => {
  const { data, error } = await supabase
    .from('app_config')
    .select('value')
    .eq('key', key)
    .single();

  if (error) return null;
  return data.value;
};