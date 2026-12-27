// Turns an SVG drawing into a 1,400-point picture with a clear background, and downloads it
const SIZE = 1400;

async function toPng(svg) {
  const address = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = address;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    canvas.getContext('2d').drawImage(image, 0, 0, SIZE, SIZE);
    return await new Promise((done, failed) =>
      canvas.toBlob(blob => (blob ? done(blob) : failed(Error('no picture'))), 'image/png')
    );
  } finally {
    URL.revokeObjectURL(address);
  }
}

export async function savePicture(svg, filename) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(await toPng(svg));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 9000);
}
