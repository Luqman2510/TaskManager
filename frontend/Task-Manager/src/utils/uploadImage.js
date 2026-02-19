import FileUploadService from '../services/fileUploadService';

const uploadImage = async (imageFile) => {
  try {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(imageFile.type)) {
      throw new Error('Only JPEG, JPG, PNG, and WebP images are allowed');
    }

    // Validate file size (5MB limit for profile pictures)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (imageFile.size > maxSize) {
      throw new Error('Image size must be less than 5MB');
    }

    // Upload to Firebase Storage in 'profile-pictures' folder
    const uploadResult = await FileUploadService.uploadFile(imageFile, 'profile-pictures');

    // Return in the expected format for backward compatibility
    return {
      imageUrl: uploadResult.url,
      fileName: uploadResult.fileName,
      size: uploadResult.size,
      type: uploadResult.type
    };
  } catch (error) {
    console.error('Error uploading profile image:', error);
    throw error; // Rethrow error for handling
  }
};

export default uploadImage;
