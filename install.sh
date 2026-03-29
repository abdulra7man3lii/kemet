#!/bin/bash
# Kemet Full App Installer
# This script installs Node.js, PM2, PostgreSQL, and Nginx. It restores the DB and sets up the live apps.

if [ "$EUID" -ne 0 ]; then
  echo "Please run as root (use sudo)"
  exit 1
fi

echo "--- Installing System Dependencies ---"
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get update
sudo apt-get install -y nodejs postgresql postgresql-contrib nginx git

echo "--- Setting up PostgreSQL Database ---"
sudo systemctl start postgresql
sudo systemctl enable postgresql
sudo -u postgres psql -c "CREATE USER kemet_sys WITH PASSWORD '90255@Rahman';"
sudo -u postgres psql -c "CREATE DATABASE kemet_sys OWNER kemet_sys;"
sudo -u postgres psql kemet_sys < database/kemet_sys_dump.sql

echo "--- Installing Global Tools ---"
sudo npm install -g pm2 yarn

echo "--- Building and Setting Up Frontend ---"
cd frontend
npm install --legacy-peer-deps
npm run build
pm2 start "npm start" --name kemet-frontend
cd ..

echo "--- Setting Up Backend Services ---"
cd backend/kemet-core-api
npm install --legacy-peer-deps
npx prisma generate
pm2 start index.js --name kemet-core-api-v2
cd ../..

cd backend/kemet-marketing-engine
npm install --legacy-peer-deps
pm2 start index.js --name kemet-marketing-engine
cd ../..

cd backend/kemet-data-laundry
npm install --legacy-peer-deps
pm2 start index.js --name kemet-data-laundry
cd ../..

cd backend/kemet-health-system
npm install --legacy-peer-deps
pm2 start index.js --name kemet-health-system
cd ../..

pm2 save
pm2 startup | grep -v "Done." | bash

echo "--- Configuring Nginx Proxy ---"
cat > /etc/nginx/sites-available/api.mazboot.digital << 'EOF'
server {
    listen 80;
    server_name api.mazboot.digital;

    location /api/whatsapp {
        proxy_pass http://localhost:4001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
    location /api/laundry {
        proxy_pass http://localhost:4002;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
    location /api/health {
        proxy_pass http://localhost:4003;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
EOF

cat > /etc/nginx/sites-available/mazboot.digital << 'EOF'
server {
    listen 80;
    server_name mazboot.digital;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

ln -s /etc/nginx/sites-available/api.mazboot.digital /etc/nginx/sites-enabled/
ln -s /etc/nginx/sites-available/mazboot.digital /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default
systemctl restart nginx

echo "========================================="
echo "Installation Complete! Ensure DNS records"
echo "for api.mazboot.digital and mazboot.digital"
echo "point to this server's IP address."
echo "Certbot should be run manually for HTTPS support."
echo "========================================="
