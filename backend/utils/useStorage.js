const multer = require('multer')
const path = require('path')
const fs = require('fs/promises')


const multerStorage = multer.diskStorage({
    destination: (req, res, cb) => {
        cb(null,  `public/images/`)
    },
    filename: (req, file, cb) => {
        const extName = path.extname(file.originalname)
        cb(null, `${Date.now()}${extName}`)
    }
})

const multerFilter = (req, file, cb) => {
    if(file.mimetype.startsWith('image')){
        cb(null, true)
    }else{
        const error = new Error('Not an image! please upload image only.')
            error.statusCode = 400
        cb(error, false)
    }
}

 
exports.uploadFile = multer({
        storage: multerStorage,
        fileFilter: multerFilter,
})

exports.removeFile = async (fileName) => {
    try {
      await fs.unlink(`public/images/${fileName}`);
      return "File deleted successfully";
    } catch (err) {
      console.error("Error deleting file:", err);
      throw err;
    }
};

