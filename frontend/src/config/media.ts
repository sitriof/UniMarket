export const mediaConfig = {
  images: {
    maxSizeMB: 100,
    maxSizeBytes: 100 * 1024 * 1024,
    maxFiles: 5,
    maxInputPixels: 25000000,

    allowedExtensions: ['jpg', 'jpeg', 'png', 'webp'],

    accept: 'image/jpeg,image/png,image/webp',

    output: {
      width: 1600,
      height: 1600,
      quality: 85,
      format: 'webp',
    },
  },

  digital: {
    maxSizeMB: 100,
    maxSizeBytes: 100 * 1024 * 1024,
    maxFiles: 1,

    allowedFormats: ['PDF', 'ZIP', 'DOCX', 'XLSX', 'PPTX'],
  },
} as const;
