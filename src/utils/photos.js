import { Directory, File, Paths } from 'expo-file-system';

/**
 * Camera/library images are delivered in the app cache, which the OS is free to
 * clear. Copying them into the document directory makes trip photos survive
 * app restarts, so the "persistence" demo is honest.
 *
 * The directory object is created lazily because expo-file-system's web shim
 * has no document directory and would throw at import time.
 */
function photoDirectory() {
  const directory = new Directory(Paths.document, 'wanderly-photos');
  if (!directory.exists) {
    directory.create({ intermediates: true, idempotent: true });
  }
  return directory;
}

export function persistPhoto(sourceUri, id) {
  try {
    const destination = new File(photoDirectory(), `${id}.jpg`);
    new File(sourceUri).copy(destination);
    return destination.uri;
  } catch (error) {
    console.warn('Could not copy photo, keeping the original URI', error);
    return sourceUri;
  }
}

export function removePersistedPhoto(uri) {
  try {
    if (uri && uri.startsWith('file://')) {
      const file = new File(uri);
      if (file.exists) file.delete();
    }
  } catch (error) {
    console.warn('Could not delete photo file', error);
  }
}