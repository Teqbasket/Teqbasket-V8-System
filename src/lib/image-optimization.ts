/**
 * APN Image Optimization Mesh
 * 
 * Clinical client-side processing to convert assets to high-fidelity WebP 
 * while maintaining technical scale boundaries.
 */

export async function optimizeImageToWebP(
  file: File, 
  maxWidth = 1200, 
  quality = 0.8
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    // 1. Logic Node: Input Verification
    // Non-image nodes pass through the mesh without modification.
    if (!file.type.startsWith('image/')) {
      return resolve(file);
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      // TECHNICAL RESOLUTION: Use document.createElement to avoid shadowing/constructor collisions
      const img = document.createElement('img');
      img.src = e.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // 2. Technical Resizing Mesh
        // Scales long-edge to maxWidth while preserving ratio.
        if (width > maxWidth || height > maxWidth) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxWidth) / height);
            height = maxWidth;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          return reject(new Error('Canvas Context Anomaly: Failed to initialize drawing mesh.'));
        }

        ctx.drawImage(img, 0, 0, width, height);

        // 3. Propagation to WebP Blob
        // Decouples visual quality from binary footprint.
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Blob Generation Anomaly: Conversion mesh failed.'));
          },
          'image/webp',
          quality
        );
      };
      img.onerror = () => reject(new Error('Asset Load Failure: Image node corrupted.'));
    };
    reader.onerror = () => reject(new Error('Registry Access Failure: File read cycle interrupted.'));
  });
}
