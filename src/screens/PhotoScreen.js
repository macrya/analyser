import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  FlatList,
  Dimensions,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format } from 'date-fns';

const PhotoScreen = () => {
  const [photos, setPhotos] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    try {
      const savedPhotos = await AsyncStorage.getItem('photoHistory');
      if (savedPhotos) {
        setPhotos(JSON.parse(savedPhotos));
      }
    } catch (error) {
      console.error('Error loading photos:', error);
    }
  };

  const savePhoto = async (newPhoto) => {
    try {
      const updatedPhotos = [newPhoto, ...photos];
      await AsyncStorage.setItem('photoHistory', JSON.stringify(updatedPhotos));
      setPhotos(updatedPhotos);
    } catch (error) {
      console.error('Error saving photo:', error);
    }
  };

  const handleCameraLaunch = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      saveToPhotos: true,
      includeBase64: false,
    };

    launchCamera(options, (response) => {
      if (response.didCancel) {
        console.log('User cancelled camera');
      } else if (response.errorCode) {
        Alert.alert('Camera Error', response.errorMessage);
      } else if (response.assets && response.assets[0]) {
        const photo = {
          uri: response.assets[0].uri,
          timestamp: new Date().toISOString(),
          type: 'camera',
          fileName: response.assets[0].fileName,
          fileSize: response.assets[0].fileSize,
          width: response.assets[0].width,
          height: response.assets[0].height,
        };
        savePhoto(photo);
        Alert.alert('Success', 'Photo captured and saved!');
      }
    });
  };

  const handleGalleryLaunch = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      selectionLimit: 1,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        Alert.alert('Gallery Error', response.errorMessage);
      } else if (response.assets && response.assets[0]) {
        const photo = {
          uri: response.assets[0].uri,
          timestamp: new Date().toISOString(),
          type: 'gallery',
          fileName: response.assets[0].fileName,
          fileSize: response.assets[0].fileSize,
          width: response.assets[0].width,
          height: response.assets[0].height,
        };
        savePhoto(photo);
        Alert.alert('Success', 'Photo imported!');
      }
    });
  };

  const deletePhoto = async (index) => {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to delete this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedPhotos = photos.filter((_, i) => i !== index);
            setPhotos(updatedPhotos);
            await AsyncStorage.setItem('photoHistory', JSON.stringify(updatedPhotos));
            setSelectedPhoto(null);
          },
        },
      ]
    );
  };

  const renderPhotoItem = ({ item, index }) => (
    <TouchableOpacity
      style={styles.photoThumbnail}
      onPress={() => setSelectedPhoto({ photo: item, index })}
    >
      <Image source={{ uri: item.uri }} style={styles.thumbnailImage} />
      <View style={styles.thumbnailOverlay}>
        <Text style={styles.thumbnailDate}>
          {format(new Date(item.timestamp), 'MMM d')}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const screenWidth = Dimensions.get('window').width;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Photo Journal</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.cameraButton]}
          onPress={handleCameraLaunch}
        >
          <Text style={styles.buttonEmoji}>📷</Text>
          <Text style={styles.buttonText}>Take Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.galleryButton]}
          onPress={handleGalleryLaunch}
        >
          <Text style={styles.buttonEmoji}>🖼️</Text>
          <Text style={styles.buttonText}>From Gallery</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsCard}>
        <Text style={styles.statsText}>
          Total Photos: <Text style={styles.statsValue}>{photos.length}</Text>
        </Text>
        <Text style={styles.statsText}>
          Today:{' '}
          <Text style={styles.statsValue}>
            {
              photos.filter(
                (p) =>
                  format(new Date(p.timestamp), 'yyyy-MM-dd') ===
                  format(new Date(), 'yyyy-MM-dd')
              ).length
            }
          </Text>
        </Text>
      </View>

      {selectedPhoto ? (
        <ScrollView style={styles.photoDetailContainer}>
          <View style={styles.photoDetailCard}>
            <Image
              source={{ uri: selectedPhoto.photo.uri }}
              style={styles.fullImage}
              resizeMode="contain"
            />
            <View style={styles.photoInfo}>
              <Text style={styles.photoInfoTitle}>Photo Details</Text>
              <Text style={styles.photoInfoText}>
                Date: {format(new Date(selectedPhoto.photo.timestamp), 'PPpp')}
              </Text>
              <Text style={styles.photoInfoText}>
                Source: {selectedPhoto.photo.type === 'camera' ? 'Camera' : 'Gallery'}
              </Text>
              <Text style={styles.photoInfoText}>
                Size: {(selectedPhoto.photo.fileSize / 1024).toFixed(2)} KB
              </Text>
              <Text style={styles.photoInfoText}>
                Dimensions: {selectedPhoto.photo.width} x {selectedPhoto.photo.height}
              </Text>
            </View>
            <View style={styles.photoActions}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setSelectedPhoto(null)}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deletePhoto(selectedPhoto.index)}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      ) : (
        <View style={styles.galleryContainer}>
          <Text style={styles.sectionTitle}>Photo Gallery</Text>
          {photos.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>📸</Text>
              <Text style={styles.emptyText}>No photos yet</Text>
              <Text style={styles.emptySubtext}>
                Start capturing moments to track your daily life
              </Text>
            </View>
          ) : (
            <FlatList
              data={photos}
              renderItem={renderPhotoItem}
              keyExtractor={(item, index) => index.toString()}
              numColumns={3}
              contentContainerStyle={styles.photoGrid}
            />
          )}
        </View>
      )}

      <View style={styles.insightsContainer}>
        <Text style={styles.insightsTitle}>Why Track Photos?</Text>
        <View style={styles.insightItem}>
          <Text style={styles.insightEmoji}>🧠</Text>
          <Text style={styles.insightText}>
            Visual memory aids help track daily activities and mood
          </Text>
        </View>
        <View style={styles.insightItem}>
          <Text style={styles.insightEmoji}>📊</Text>
          <Text style={styles.insightText}>
            Photos provide context for productivity patterns
          </Text>
        </View>
        <View style={styles.insightItem}>
          <Text style={styles.insightEmoji}>⏰</Text>
          <Text style={styles.insightText}>
            Timestamped images create a visual timeline of your day
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#007AFF',
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cameraButton: {
    backgroundColor: '#34C759',
  },
  galleryButton: {
    backgroundColor: '#FF9500',
  },
  buttonEmoji: {
    fontSize: 32,
    marginBottom: 5,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  statsCard: {
    backgroundColor: '#ffffff',
    margin: 15,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-around',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsText: {
    fontSize: 14,
    color: '#666',
  },
  statsValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  galleryContainer: {
    flex: 1,
    padding: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  photoGrid: {
    paddingBottom: 20,
  },
  photoThumbnail: {
    width: '31%',
    aspectRatio: 1,
    margin: '1%',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#e0e0e0',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 5,
  },
  thumbnailDate: {
    color: '#ffffff',
    fontSize: 10,
    textAlign: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  photoDetailContainer: {
    flex: 1,
  },
  photoDetailCard: {
    backgroundColor: '#ffffff',
    margin: 15,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  fullImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#000',
  },
  photoInfo: {
    padding: 15,
  },
  photoInfoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  photoInfoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  photoActions: {
    flexDirection: 'row',
    padding: 15,
    justifyContent: 'space-between',
  },
  closeButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FF3B30',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  insightsContainer: {
    backgroundColor: '#ffffff',
    margin: 15,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  insightsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  insightEmoji: {
    fontSize: 20,
    marginRight: 10,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default PhotoScreen;
