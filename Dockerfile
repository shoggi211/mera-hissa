# Mera Hissa needs about 300 MB of memory, so a 512 MB host is enough. No packages to install.
FROM node:22-slim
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
