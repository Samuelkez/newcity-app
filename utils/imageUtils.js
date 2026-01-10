import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

/**
 * Solicita permissões de câmera e galeria
 */
export const requestMediaPermissions = async () => {
  try {
    const galleryStatus = await ImagePicker.requestMediaLibraryPermissionsAsync();
    const cameraStatus = await ImagePicker.requestCameraPermissionsAsync();

    if (galleryStatus.status !== 'granted' || cameraStatus.status !== 'granted') {
      alert('Precisamos de permissão para acessar a câmera e galeria!');
      return false;
    }

    return true;
  } catch (error) {
    console.error('Erro ao solicitar permissões:', error);
    return false;
  }
};

/**
 * Seleciona uma imagem da galeria
 */
export const pickImageFromGallery = async () => {
  try {
    const hasPermission = await requestMediaPermissions();
    if (!hasPermission) return null;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      return result.assets[0].uri;
    }
    return null;
  } catch (error) {
    console.error('Erro ao selecionar imagem:', error);
    alert('Erro ao selecionar imagem. Tente novamente.');
    return null;
  }
};

/**
 * Tira uma foto com a câmera
 */
export const takePhoto = async () => {
  try {
    const hasPermission = await requestMediaPermissions();
    if (!hasPermission) return null;

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      return result.assets[0].uri;
    }
    return null;
  } catch (error) {
    console.error('Erro ao tirar foto:', error);
    alert('Erro ao tirar foto. Tente novamente.');
    return null;
  }
};

/**
 * Comprime e converte imagem para Base64
 * @param {string} uri - URI da imagem
 * @param {number} maxWidth - Largura máxima (padrão: 800px)
 * @param {number} quality - Qualidade (0-1, padrão: 0.7)
 */
export const compressAndConvertToBase64 = async (uri, maxWidth = 800, quality = 0.7) => {
  try {
    // Comprimir imagem
    const manipulatedImage = await manipulateAsync(
      uri,
      [{ resize: { width: maxWidth } }],
      { compress: quality, format: SaveFormat.JPEG, base64: true }
    );

    // Retornar como data URI
    return `data:image/jpeg;base64,${manipulatedImage.base64}`;
  } catch (error) {
    console.error('Erro ao comprimir imagem:', error);
    throw error;
  }
};

/**
 * Calcula o tamanho de uma string Base64 em bytes
 */
export const getBase64Size = (base64String) => {
  const stringLength = base64String.length;
  const sizeInBytes = 4 * Math.ceil(stringLength / 3) * 0.5624896334383812;
  return sizeInBytes;
};

/**
 * Formata bytes para formato legível
 */
export const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};