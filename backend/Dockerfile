FROM ghcr.io/graalvm/native-image-community:21 AS build
WORKDIR /build
RUN microdnf install -y tar gzip unzip findutils && microdnf clean all
COPY .mvn ./.mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw --batch-mode --no-transfer-progress --version
COPY src ./src
RUN ./mvnw --batch-mode --no-transfer-progress -Pnative -DskipTests package native:compile-no-fork

FROM oraclelinux:9-slim
WORKDIR /app
RUN microdnf install -y ca-certificates tzdata \
    && microdnf clean all \
    && test -s /etc/pki/java/cacerts
COPY --from=build --chown=10001:10001 /build/target/omoikane-api /app/omoikane-api
USER 10001:10001
ENV SPRING_PROFILES_ACTIVE=prod
EXPOSE 8080
ENTRYPOINT ["/app/omoikane-api"]
