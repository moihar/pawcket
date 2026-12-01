import { File, Paths } from 'expo-file-system';

export function saveCatImage(imageUri: string, catName: string): string {
  // Get the temporary image selected by the user.
  const source = new File(imageUri);

  // Create a unique filename for the saved photograph.
  const timestamp = new Date().toLocaleString('fi-FI').replace(', ', '_');
  const filename = `${catName}_${timestamp}.jpg`;

  // Create the destination in permanent app storage.
  const destination = new File(Paths.document, filename);

  // Copy the photograph to permanent storage.
  source.copy(destination);

  // Return the saved image's URI.
  return destination.uri;
}


export function deleteCatImage(imageUri: string): void {
  try {
    const file = new File(imageUri);

    if (file.parentDirectory.uri !== Paths.document.uri) {
      console.warn('Cannot delete file outside document directory');
      return;
    }

    if (!file.name.toLowerCase().endsWith('.jpg')) {
      console.warn('Cannot delete non-JPG file');
      return;
    }

    if (file.exists) {
      file.delete();
    }
  } catch (error) {
    console.error('Error deleting image:', error);
  }
}
