FROM rust:1.98-slim-bookworm AS build
WORKDIR /src
COPY backend/Cargo.toml backend/Cargo.lock ./backend/
COPY backend/src ./backend/src
COPY backend/migrations ./backend/migrations
COPY public/data/catalog.json ./public/data/catalog.json
WORKDIR /src/backend
RUN cargo build --release --locked
FROM debian:bookworm-slim
RUN groupadd --gid 10001 app && useradd --uid 10001 --gid app --no-create-home app
COPY --from=build /src/backend/target/release/expedition-archive-api /usr/local/bin/api
USER 10001:10001
ENV BIND_ADDR=0.0.0.0:8080 APP_ENV=production
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/api"]

