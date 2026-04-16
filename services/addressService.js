import { supabase } from './supabase';

export const fetchAddresses = async (userId) => {
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: error.message };
  return { success: true, data };
};

export const saveAddress = async (userId, address) => {
  const { data, error } = await supabase
    .from('addresses')
    .insert({
      user_id: userId,
      label: address.label,
      full_address: address.full_address,
      lat: address.lat,
      lng: address.lng,
      is_default: address.is_default || false,
      pincode: address.pincode || null,
      mobile: address.mobile || null,
    })
    .select()
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, data };
};

export const deleteAddress = async (userId, addressId) => {
  const { error } = await supabase
    .from('addresses')
    .delete()
    .eq('id', addressId)
    .eq('user_id', userId);

  if (error) return { success: false, error: error.message };
  return { success: true };
};

export const setDefaultAddress = async (userId, addressId) => {
  await supabase
    .from('addresses')
    .update({ is_default: false })
    .eq('user_id', userId);

  const { error } = await supabase
    .from('addresses')
    .update({ is_default: true })
    .eq('id', addressId)
    .eq('user_id', userId);

  if (error) return { success: false, error: error.message };
  return { success: true };
};