import React, { useEffect, useMemo, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useAlert } from '../context/AlertContext';
import { AlertCircle, CheckCircle, Info, TriangleAlert } from 'lucide-react-native';

const getAlertType = (title: string, message: string) => {
  const t = title.toLowerCase();
  const m = message.toLowerCase();

  if (t.includes('success') || t.includes('saved') || t.includes('added') || m.includes('success')) {
    return 'success';
  }
  if (t.includes('error') || t.includes('failed') || t.includes('invalid')) {
    return 'error';
  }
  if (t.includes('warning') || t.includes('exceeded') || t.includes('limit') || t.includes('⚠️')) {
    return 'warning';
  }
  return 'info';
};

const alertStyles = {
  success: {
    iconColor: '#43A047',
    accentColor: '#E8F5E9',
    titleColor: '#1B5E20',
    buttonColor: '#43A047',
  },
  error: {
    iconColor: '#D32F2F',
    accentColor: '#FFEBEE',
    titleColor: '#B71C1C',
    buttonColor: '#D32F2F',
  },
  warning: {
    iconColor: '#ED6C02',
    accentColor: '#FFF3E0',
    titleColor: '#E65100',
    buttonColor: '#EF6C00',
  },
  info: {
    iconColor: '#1976D2',
    accentColor: '#E3F2FD',
    titleColor: '#0D47A1',
    buttonColor: '#1976D2',
  },
};

export const CustomAlert = () => {
  const { alertConfig, hideAlert } = useAlert();
  const animation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!alertConfig) return;

    Animated.spring(animation, {
      toValue: 1,
      friction: 8,
      tension: 80,
      useNativeDriver: true,
    }).start();

    return () => {
      animation.setValue(0);
    };
  }, [alertConfig, animation]);

  if (!alertConfig) return null;

  const { title, message, buttons } = alertConfig;
  const type = getAlertType(title, message);
  const palette = alertStyles[type];

  const icon = useMemo(() => {
    if (type === 'success') return <CheckCircle size={40} color={palette.iconColor} />;
    if (type === 'error') return <TriangleAlert size={40} color={palette.iconColor} />;
    if (type === 'warning') return <AlertCircle size={40} color={palette.iconColor} />;
    return <Info size={40} color={palette.iconColor} />;
  }, [type, palette.iconColor]);

  const handleButtonPress = (onPress?: () => void) => {
    hideAlert();
    if (onPress) setTimeout(onPress, 120);
  };

  const defaultButtons = [{ text: 'OK', onPress: () => {} }];
  const displayButtons = buttons && buttons.length > 0 ? buttons : defaultButtons;

  const animatedStyle = {
    opacity: animation,
    transform: [
      {
        scale: animation.interpolate({
          inputRange: [0, 1],
          outputRange: [0.92, 1],
        }),
      },
    ],
  };

  return (
    <Modal visible={!!alertConfig} transparent animationType="fade">
      <View style={styles.backdrop}>
        <Animated.View style={[styles.container, animatedStyle, { borderColor: palette.accentColor }]}>          
          <View style={[styles.iconWrapper, { backgroundColor: palette.accentColor }]}> 
            {icon}
          </View>

          <Text style={[styles.title, { color: palette.titleColor }]}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.buttonContainer}>
            {displayButtons.map((btn, index) => {
              const isDestructive = btn.style === 'destructive';
              const isCancel = btn.style === 'cancel';
              const buttonStyles = [styles.button];
              const textStyles = [styles.buttonText];

              if (isDestructive) {
                buttonStyles.push(styles.buttonDestructive);
                textStyles.push(styles.buttonTextDestructive);
              } else if (isCancel) {
                buttonStyles.push(styles.buttonCancel);
                textStyles.push(styles.buttonTextCancel);
              } else {
                buttonStyles.push({ backgroundColor: palette.buttonColor });
              }

              if (displayButtons.length === 1) {
                buttonStyles.push(styles.buttonSingle);
              } else {
                buttonStyles.push(styles.buttonSplit);
              }

              return (
                <TouchableOpacity
                  key={`${btn.text}-${index}`}
                  style={buttonStyles}
                  onPress={() => handleButtonPress(btn.onPress)}
                  activeOpacity={0.8}
                >
                  <Text style={textStyles}>{btn.text}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.52)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 360,
    padding: 24,
    borderRadius: 26,
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  iconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
  },
  message: {
    fontSize: 15,
    color: '#4E4E4E',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 22,
  },
  buttonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
  },
  button: {
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  buttonSingle: {
    width: '100%',
  },
  buttonSplit: {
    flex: 1,
  },
  buttonDestructive: {
    backgroundColor: '#FDECEA',
    borderColor: '#F5C6CB',
    borderWidth: 1,
  },
  buttonCancel: {
    backgroundColor: '#F5F5F5',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  buttonTextDestructive: {
    color: '#B71C1C',
  },
  buttonTextCancel: {
    color: '#424242',
  },
});
