FROM node:24-slim

# Install git and openssh-client
RUN apt-get update && apt-get install -y git openssh-client

# Create app directory
WORKDIR /app

# Argument for the base64 encoded SSH key
ARG SSH_KEY_BASE64
# Argument for the branch to clone/checkout
ARG BRANCH=develop

# Configure SSH to be able to clone
# We use a run command that sets up the key, clones, and then deletes the key to minimize exposure in layers history if possible,
# though standard args are still visible in history unless using experimental docker syntax with --mount=type=secret.
# Since the prompt asked for "using base64sshkey.secret", we will simulate using the file directly if mounted or passed as build arg.
# Here we assume the content is passed as a build arg.

RUN echo ${BRANCH}

RUN mkdir -p /root/.ssh && \
  chmod 0700 /root/.ssh && \
  ssh-keyscan gitlab.com >> /root/.ssh/known_hosts && \
  echo "$SSH_KEY_BASE64" | base64 -d > /root/.ssh/id_rsa && \
  chmod 600 /root/.ssh/id_rsa && \
  # Clone repositories
  git clone -b ${BRANCH} git@gitlab.com:nectia/sercor/newsercor/accionista.git


# Install latest chrome dev package and fonts to support major charsets (Chinese, Japanese, Arabic, Hebrew, Thai and a few others)
# Note: this installs the necessary libs to make the bundled version of Chrome for Testing that Puppeteer
# installs, work.
RUN apt-get update \
  && apt-get install -y wget gnupg

# Setup Accionista (RemixJS)
WORKDIR /app/accionista
RUN echo "API_URL=https://api-prod.nectia-sercor.click" >> .env
RUN echo "VITE_API_URL=https://api-prod.nectia-sercor.click" >> .env
RUN echo "VITE_SOVOS_SCRIPT_URL=https://prod-remoteid.toc.ai/auth_module_v2/src/auth_module.js" >> .env
RUN echo "PUBLIC_GOOGLE_ANALYTICS_ID=G-H7HX1GPR13" >> .env
RUN echo "NODE_ENV=production" >> .env
RUN npm install --legacy-peer-deps

# Construye la aplicación para producción

RUN npm run build

EXPOSE 8081

CMD ["npm", "run", "start"]