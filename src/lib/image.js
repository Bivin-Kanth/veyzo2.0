/* Pictures are redrawn small, so they fit in browser storage. Rejects if the file is not a readable image. */
function redraw(file, draw, quality) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      draw(img, canvas);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('not an image'));
    };
    img.src = url;
  });
}

/* Profile picture: the middle of the photo, as a 256 pixel square */
export const cropSquare = (file) =>
  redraw(
    file,
    (img, canvas) => {
      const size = Math.min(img.width, img.height);
      canvas.width = canvas.height = 256;
      canvas
        .getContext('2d')
        .drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, 256, 256);
    },
    0.85,
  );

/* Chat photo: at most 900 pixels on its longer side */
export const shrinkPhoto = (file) =>
  redraw(
    file,
    (img, canvas) => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));
      canvas.width = Math.max(1, img.width * scale);
      canvas.height = Math.max(1, img.height * scale);
      const pen = canvas.getContext('2d');
      pen.fillStyle = '#fff';
      pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(img, 0, 0, canvas.width, canvas.height);
    },
    0.75,
  );
