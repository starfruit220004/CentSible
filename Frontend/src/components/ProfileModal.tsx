import React, { useState, useEffect } from 'react';
import {
  Modal, View, Text, TouchableOpacity, StyleSheet, Pressable, Image, TextInput, ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';

import { User, Camera } from 'lucide-react-native';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export const ProfileModal = ({ visible, onClose }: Props) => {
  const { user, logout, updateProfile } = useAuth();
  const { showAlert } = useAlert();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [editData, setEditData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    profile_picture: user?.profile_picture || null,
  });

  useEffect(() => {
    if (visible) {
      setEditData({
        username: user?.username || '',
        email: user?.email || '',
        profile_picture: user?.profile_picture || null,
      });
      setIsEditing(false);
    }
  }, [visible, user]);

  const handleLogout = async () => {
    await logout();
    onClose();
  };

  const pickImage = async () => {
    if (!isEditing) return;

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showAlert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.3, // Lower quality to keep base64 string reasonable
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setEditData(prev => ({ 
        ...prev, 
        profile_picture: `data:image/jpeg;base64,${result.assets[0].base64}` 
      }));
    }
  };

  const handleSave = async () => {
    if (!editData.username.trim()) return showAlert('Error', 'Username cannot be empty');
    
    try {
      setLoading(true);
      await updateProfile({
        username: editData.username.trim(),
        email: editData.email.trim(),
        profile_picture: editData.profile_picture,
      });
      setIsEditing(false);
      showAlert('Success', 'Profile updated successfully');
    } catch (e: any) {
      showAlert('Update Failed', e.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          
          <TouchableOpacity style={styles.closeHeaderBtn} onPress={onClose}>
            <Text style={styles.closeHeaderText}>✕</Text>
          </TouchableOpacity>

          <View style={styles.handle} />
          
          <Text style={styles.title}>{isEditing ? 'Edit Profile' : 'Your Profile'}</Text>

          {/* Profile Picture */}
          <TouchableOpacity 
            style={styles.avatarContainer} 
            onPress={pickImage}
            activeOpacity={isEditing ? 0.7 : 1}
          >
            <View style={styles.avatarFrame}>
              {editData.profile_picture ? (
                <Image source={{ uri: editData.profile_picture }} style={styles.avatarImage} />
              ) : (
                <User size={50} color="#4CAF50" />
              )}
            </View>
            {isEditing && (
              <View style={styles.editBadge}>
                <Camera size={16} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>

          {isEditing ? (
            <View style={styles.form}>
              <View style={styles.inputField}>
                <Text style={styles.inputLabel}>Username</Text>
                <TextInput
                  style={styles.textInput}
                  value={editData.username}
                  onChangeText={(val) => setEditData(p => ({ ...p, username: val }))}
                  placeholder="Username"
                />
              </View>
              <View style={styles.inputField}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.textInput}
                  value={editData.email}
                  onChangeText={(val) => setEditData(p => ({ ...p, email: val }))}
                  placeholder="Email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>
          ) : (
            <>
              <Text style={styles.username}>{user?.username || 'User'}</Text>
              <Text style={styles.email}>{user?.email || 'No email provided'}</Text>
            </>
          )}

          <View style={styles.divider} />

          {/* Actions */}
          {isEditing ? (
            <View style={styles.editActions}>
              <TouchableOpacity 
                style={[styles.actionBtn, styles.saveBtn]} 
                onPress={handleSave}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.cancelBtn} 
                onPress={() => setIsEditing(false)}
                disabled={loading}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <TouchableOpacity style={styles.actionBtn} onPress={() => setIsEditing(true)}>
                <Text style={styles.actionText}>Edit Profile</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.actionBtn, styles.logoutBtn]} 
                onPress={handleLogout}
              >
                <Text style={[styles.actionText, styles.logoutText]}>Logout</Text>
              </TouchableOpacity>
            </>
          )}

        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.52)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 26,
    alignItems: 'center',
    paddingBottom: 34,
    position: 'relative',
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: -10 },
    elevation: 14,
  },
  closeHeaderBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  closeHeaderText: {
    fontSize: 18,
    color: '#9E9E9E',
    fontWeight: '700',
  },
  handle: {
    width: 42,
    height: 5,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    marginBottom: 22,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1B5E20',
    marginBottom: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 18,
  },
  avatarFrame: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#4CAF50',
    overflow: 'hidden',
    shadowColor: '#4CAF50',
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarEmoji: {
    fontSize: 50,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#4CAF50',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  editIcon: {
    fontSize: 14,
  },
  username: {
    fontSize: 20,
    fontWeight: '800',
    color: '#212121',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 22,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#F0F0F0',
    marginBottom: 16,
  },
  form: {
    width: '100%',
    marginBottom: 16,
  },
  inputField: {
    width: '100%',
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4CAF50',
    textTransform: 'uppercase',
    marginBottom: 6,
    marginLeft: 4,
  },
  textInput: {
    width: '100%',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#212121',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  actionBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    backgroundColor: '#F3F7F2',
  },
  actionText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2E7D32',
  },
  logoutBtn: {
    backgroundColor: '#FFEBEE',
  },
  logoutText: {
    color: '#C62828',
    fontWeight: '700',
  },
  editActions: {
    width: '100%',
    alignItems: 'center',
  },
  saveBtn: {
    backgroundColor: '#4CAF50',
    shadowColor: '#4CAF50',
    shadowOpacity: 0.24,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
  },
  cancelBtn: {
    paddingVertical: 10,
  },
  cancelBtnText: {
    color: '#757575',
    fontWeight: '700',
    fontSize: 15,
  },
});