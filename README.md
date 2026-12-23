<div align="center">

# 🖥️ IT Service & Device Management Portal

### Frontend Repository (`itsm-frontend-repo`)

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/) [![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/) [![Nginx](https://img.shields.io/badge/Nginx-Reverse%20Proxy-009639?style=for-the-badge&logo=nginx&logoColor=white)](https://nginx.org/) [![Azure](https://img.shields.io/badge/Microsoft%20Azure-3--Tier%20VM-0078D4?style=for-the-badge&logo=microsoftazure&logoColor=white)](https://azure.microsoft.com/) [![Ubuntu](https://img.shields.io/badge/Ubuntu-22.04%20LTS-E95420?style=for-the-badge&logo=ubuntu&logoColor=white)](https://ubuntu.com/)

A React (Vite) frontend with a login screen, sidebar navigation, KPI summary cards, API and database health indicators, and an Nginx reverse proxy configuration.
Built as the presentation tier of a 3-tier Microsoft Azure VM architecture.

</div>

---

## 🏗️ Architecture Overview

```text
🌐 End User (Browser)
   │  HTTP (Port 80)
   ▼
🖥️ Frontend VM (vm-frontend-dev | snet-frontend: 10.0.1.0/24)
   ├── ⚡ Nginx serves static React build (/var/www/html)
   └── 🔀 Nginx Reverse Proxy forwards /api/* ──▶ http://10.0.2.4:8000 (🐍 Backend VM)
                                                      │
                                                      ▼  TCP (Port 5432)
                                               🐘 PostgreSQL Flexible Server
                                               (snet-database: 10.0.3.0/24)
```

## ✨ Key Features

- 🔐 **Corporate Login Page** — Split-screen sign-in interface (demo: `admin@itsm.com` / `admin123`)
- 📊 **Dashboard** — Sidebar navigation, administrator profile, and sign out
- 🟢 **System Health Indicators** — API and database status from the backend health endpoint
- 📈 **KPI Summary Cards** — Total, active, in-repair, and retired device counts
- 🛠️ **Device Inventory** — Add, search, filter, and delete IT assets

## 📋 Prerequisites

| Component | Requirement |
| --- | --- |
| Local machine | Node.js 18 or newer, npm, Git, and WinSCP or the `scp` CLI |
| Azure frontend VM | Ubuntu 22.04 LTS with a public IP |
| Azure network security group | Inbound port 22 (SSH) from your IP and port 80 (HTTP) from the internet |

## 🚀 Step 1: Clone and Build Locally

```bash
git clone https://github.com/mkdellpc-design/itsm-frontend-repo.git
cd itsm-frontend-repo

npm install
npm run build
```

The production build is generated in `dist/`. For local development, run:

```bash
npm run dev
```

The frontend calls the API using relative `/api` paths. For local development, configure the API to be available on the same origin or add a Vite development proxy.

## 📤 Step 2: Transfer Files to the Azure Frontend VM

Upload the build files and Nginx configuration to a temporary directory first; the Nginx web root is typically owned by `root` or `www-data`.

### 🪟 Option A: WinSCP

1. Connect to the VM over SFTP on port `22` using its public IP, your username (for example, `azureuser`), and your SSH key or password.
2. Create `/tmp/itsm-frontend/` on the VM.
3. Upload the contents of the local `dist/` folder to `/tmp/itsm-frontend/`.
4. Upload `nginx.conf` to `/tmp/nginx.conf`.

### 💻 Option B: `scp`

```bash
ssh azureuser@<FRONTEND_PUBLIC_IP> "mkdir -p /tmp/itsm-frontend"
scp -r dist/* azureuser@<FRONTEND_PUBLIC_IP>:/tmp/itsm-frontend/
scp nginx.conf azureuser@<FRONTEND_PUBLIC_IP>:/tmp/nginx.conf
```

## ⚙️ Step 3: Install and Configure Nginx

SSH into the frontend VM:

```bash
ssh azureuser@<FRONTEND_PUBLIC_IP>
```

Install Nginx, copy the build into its web root, and enable the site configuration:

```bash
sudo apt update
sudo apt install -y nginx

sudo install -d /var/www/html
sudo cp -r /tmp/itsm-frontend/. /var/www/html/
sudo chown -R www-data:www-data /var/www/html

sudo cp /tmp/nginx.conf /etc/nginx/sites-available/itsm
sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -sf /etc/nginx/sites-available/itsm /etc/nginx/sites-enabled/itsm

sudo nginx -t
sudo systemctl enable nginx
sudo systemctl restart nginx
```

This copy procedure does not remove existing files from `/var/www/html`. If you need to remove stale assets during a later deployment, back up the current web root first and remove only the files you have confirmed are safe to replace.

## ✅ Step 4: Verify Deployment

1. Open `http://<FRONTEND_PUBLIC_IP>` in a browser.
2. Sign in with the demo credentials:
   - **Email:** `admin@itsm.com`
   - **Password:** `admin123`
3. Check the API and database status badges.

If the backend or database is not available yet, the dashboard will show `API: Disconnected` or `DB: Unhealthy`. Once the backend at `10.0.2.4:8000` is reachable and its database is healthy, the indicators should report `Connected` and `Healthy`.

## 📁 Repository Structure

```text
itsm-frontend-repo/
├── README.md          # Project and deployment documentation
├── index.html         # HTML entry point
├── package.json       # React and Vite dependencies and scripts
├── nginx.conf         # Nginx server and /api reverse proxy config
└── src/
    ├── main.jsx       # React root renderer
    ├── App.jsx        # Login screen and ITSM dashboard
    └── App.css        # Application styles and responsive layout
```

## 🔌 Backend API

The frontend expects these endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Read API and database health |
| `GET` | `/api/devices` | Retrieve device inventory |
| `POST` | `/api/devices` | Add a device |
| `DELETE` | `/api/devices/{id}` | Delete a device |

The health endpoint should return `api: "Connected"` and `database: "Healthy"` when both services are available. Device records use `name`, `asset_id`, `assigned_to`, and `status` fields. Supported statuses are `Active`, `Repair`, and `Retired`.

## 🛠️ Troubleshooting

| Issue | Fix |
| --- | --- |
| WinSCP reports permission denied for `/var/www/html` | Upload files to `/tmp/itsm-frontend/`, then copy them into the web root with `sudo`. |
| Site does not load | Confirm port 80 is allowed in the Azure network security group and check Nginx with `sudo systemctl status nginx`. |
| Nginx configuration test fails | Run `sudo nginx -t` to identify the configuration error. |
| API status is disconnected | Confirm the backend service is running at `10.0.2.4:8000` and that network rules allow port 8000 from the frontend subnet. |

## 🔐 Production Notes

- The demo login is client-side only and is not secure authentication. Replace it with server-backed authentication before production use.
- Use HTTPS and restrict backend access to the frontend VM or private subnet.
- The backend address in `nginx.conf` is deployment-specific; update it if the backend VM address or port changes.
- The current UI reads health when the dashboard loads; it does not poll continuously.

<div align="center">

### ☁️ Built for a Cloud Architecture and DevSecOps Showcase

</div>
