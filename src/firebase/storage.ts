'use client';

import { ref, uploadBytes, getDownloadURL, type Storage } from 'firebase/storage';

/**
 * Uploads a file to Firebase Storage and returns the download URL.
 * @param storage The Firebase Storage instance.
 * @param file The file to upload.
 * @param path The path in Firebase Storage where the file should be stored (e.g., 'rooms/').
 * @returns A promise that resolves with the public download URL of the uploaded file.
 */
export async function uploadFile(storage: Storage, file: File, path: string): Promise<string> {
    if (!file) {
        throw new Error("No file provided for upload.");
    }
    if (!storage) {
        throw new Error("Firebase Storage is not initialized.");
    }
    
    // Create a unique file name to avoid collisions
    const storageRef = ref(storage, `${path}${Date.now()}-${file.name}`);
    
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    return downloadURL;
}
