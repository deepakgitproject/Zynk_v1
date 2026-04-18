import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../constants/theme';
import { CircleCheckIcon, RocketIcon, ShieldIcon } from '../../constants/Icons';

// Type configs
const TYPE_CONFIG = {
  success: {
    iconBg: '#E8F5E9',
    icon: (size) => <CircleCheckIcon size={size} color="#43A047" />,
    buttonText: 'Great!',
  },
  error: {
    iconBg: '#FFEBEE',
    icon: (size) => <ShieldIcon size={size} color="#E53935" />,
    buttonText: 'OK',
  },
  warning: {
    iconBg: '#FFF3E0',
    icon: (size) => <ShieldIcon size={size} color="#F57C00" />,
    buttonText: 'Got it',
  },
  coming: {
    iconBg: Colors.primaryLight,
    icon: (size) => <RocketIcon size={size} color={Colors.primary} />,
    buttonText: 'Got it',
  },
  info: {
    iconBg: '#E3F2FD',
    icon: (size) => <CircleCheckIcon size={size} color="#1E88E5" />,
    buttonText: 'OK',
  },
};

export default function CustomPopup({ visible, type = 'info', title, message, buttonText, cancelButtonText, onClose, onConfirm }) {
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.info;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.sheet}>

          {/* Icon */}
          <View style={[styles.iconCircle, { backgroundColor: config.iconBg }]}>
            {config.icon(32)}
          </View>

          {/* Title */}
          <Text style={styles.title}>{title}</Text>

          {/* Message */}
          <Text style={styles.message}>{message}</Text>

          {/* Buttons */}
          {onConfirm ? (
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                <Text style={styles.cancelButtonText}>{cancelButtonText || 'Cancel'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  type === 'error' && { backgroundColor: '#E53935' },
                ]}
                onPress={onConfirm}
              >
                <Text style={styles.buttonText}>{buttonText || 'Confirm'}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[
                styles.button,
                type === 'error' && { backgroundColor: '#E53935' },
                type === 'warning' && { backgroundColor: '#F57C00' },
              ]}
              onPress={onClose}
            >
              <Text style={styles.buttonText}>{buttonText || config.buttonText}</Text>
            </TouchableOpacity>
          )}

        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
    alignItems: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  message: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xxl,
    borderRadius: Radius.full,
    minWidth: '80%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
    paddingHorizontal: Spacing.md,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  cancelButtonText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
  },
});