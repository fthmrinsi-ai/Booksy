const cloudinary = require("../config/cloudinary");

const uploadToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `booksy/${folder}`,
        resource_type: "image",
        format: "webp",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result.secure_url);
      },
    );

    uploadStream.end(buffer);
  });
};

module.exports = uploadToCloudinary;
