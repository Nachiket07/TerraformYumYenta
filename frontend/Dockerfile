# ================================================
# Step 1: Build React App using Node (Frontend Build Phase)
# ================================================

FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package.json and lock file to install dependencies
#COPY package.json package-lock.json ./
COPY package.json ./

# Install all dependencies (for building React app)
RUN npm install

# Copy the rest of the source code
COPY . .

# Accept the backend URL as a build argument
ARG VITE_BACKEND_URL

# Optional: Print backend URL for debugging during build
RUN echo "Building React app with VITE_BACKEND_URL=$VITE_BACKEND_URL"

# Build the React app for production, Vite will embed the backend URL
RUN VITE_BACKEND_URL=$VITE_BACKEND_URL npm run build


# ================================================
# Step 2: Serve the React App with NGINX (Deployment Phase)
# ================================================

FROM nginx:alpine

# Copy the built React app from the builder stage to the Nginx public directory
COPY --from=builder /app/dist /usr/share/nginx/html

# ===========================================================
# IMPORTANT FIX: Copy custom nginx.conf into the Nginx config
#
# Why?
# -----
# React is a Single Page Application (SPA). 
# This means your frontend routing is handled entirely by React Router
# in the browser (client-side), NOT by the server (Nginx).
#
# When a user:
# - Refreshes a route like /rd?recipe_id=817
# - Shares a direct link to /rd?recipe_id=817
#
# The browser sends an HTTP request to the server for /rd.
# Nginx, by default, tries to locate a **physical file or folder** at /rd.
# Since no such file exists, it returns a **404 error**.
#
# To fix this, we need to instruct Nginx to:
# - Try to serve the file if it exists
# - If the file is missing, fallback to **index.html**.
#
# This allows React Router to handle routing even on direct URL access.
#
# Solution:
# ---------
# Copy your custom nginx.conf that includes this:
#
# location / {
#     root /usr/share/nginx/html;
#     try_files $uri $uri/ /index.html;
# }
#
# Without this line, Nginx will not fallback properly and SPA routes will break.
# ===========================================================

COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80 to the outside world
EXPOSE 80

# Run Nginx in the foreground (otherwise container will exit)
CMD ["nginx", "-g", "daemon off;"]
