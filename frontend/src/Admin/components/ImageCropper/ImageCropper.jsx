import { useEffect, useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import "./ImageCropper.css";

const ImageCropper = ({ image, onCropComplete, onCancel }) => {
  const [crop, setCrop] = useState({
    x: 0,
    y: 0,
  });

  const [zoom, setZoom] = useState(1);

  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const [aspect, setAspect] = useState(3 / 4);

  // Get the original image size
  useEffect(() => {
    if (!image) return;

    const img = new Image();

    img.onload = () => {
      if (img.naturalWidth && img.naturalHeight) {
        setAspect(img.naturalWidth / img.naturalHeight);
      }
    };

    img.src = image;
  }, [image]);

  const handleCropComplete = useCallback((area, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleSave = () => {
    if (croppedAreaPixels) {
      onCropComplete(croppedAreaPixels);
    }
  };

  return (
    <div className="cropper-overlay">
      <div className="cropper-modal">
        <h2>Crop Image</h2>

        <div className="cropper-container">
          <Cropper
            image={image}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            objectFit="contain"
            minZoom={1}
            maxZoom={3}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={handleCropComplete}
          />
        </div>

        <div className="cropper-controls">
          <label>Zoom</label>

          <input
            type="range"
            min="1"
            max="3"
            step="0.1"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
          />
        </div>

        <div className="cropper-buttons">
          <button type="button" className="crop-cancel" onClick={onCancel}>
            Cancel
          </button>

          <button type="button" className="crop-save" onClick={handleSave}>
            Crop Image
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageCropper;
