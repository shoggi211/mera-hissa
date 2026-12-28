# Mera Hissa needs about 300 MB of memory, and more for a moment while it reads a company's list for someone.
FROM node:22-slim
# Python reads the lists. Node itself needs no packages.
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-pip && pip install --break-system-packages --no-cache-dir pymupdf==1.28.2 openpyxl && apt-get purge -y python3-pip && apt-get autoremove -y && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080
COPY package.json server.js ./
COPY lib lib
COPY public public
# The name lists are not in the public code: put them in data/ before building (see README).
COPY data data
USER node
EXPOSE 8080
# Without these limits Node keeps start-up leftovers around and uses twice the memory.
CMD ["node", "--max-semi-space-size=4", "--max-old-space-size=200", "server.js"]
