FROM node:24-alpine AS build
WORKDIR /src
COPY package*.json .
RUN npm ci
COPY . .
RUN npx ng build

FROM nginx:alpine AS runtime
COPY --from=build /src/dist/icd-frontend/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
