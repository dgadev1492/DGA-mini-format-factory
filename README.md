
mini-format-factory/
│
├── server.js
├── package.json
├── .env
├── .gitignore
│
├── src/
│   ├── routes/
│   │   └── conversion.routes.js
│   ├── controllers/
│   │   └── conversion.controller.js
│   ├── services/
│   │   └── ffmpeg.service.js
│   ├── middlewares/
│   │   └── upload.middleware.js
│   └── config/
│       └── ffmpeg.config.js
│
├── storage/
│   ├── uploads/
│   └── converted/
│
└── www/
    ├── index.html
        ├── css/
            ├── js/
                └── assets/

npm init -y
npm install express multer dotenv cors nodemon

cat > .env <<'EOF'
PORT=3000
MAX_FILE_SIZE=524288000
EOF

cat > .gitignore <<'EOF'
node_modules/
.env
storage/uploads/*
storage/converted/*
!storage/uploads/.gitkeep
!storage/converted/.gitkeep
EOF

touch storage/uploads/.gitkeep storage/converted/.gitkeep

npm pkg set type="module"
npm pkg set scripts.start="node server.js"
npm pkg set scripts.dev="node --watch server.js"

npm install @capacitor/core@8 @capacitor/android@8
npm install -D @capacitor/cli@8

